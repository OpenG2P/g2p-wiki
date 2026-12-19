/**
 * Contradiction-detection pass.
 *
 * Implements the "flag contradictions during synthesis" pattern from
 * Karpathy's LLM-Wiki idea file:
 *
 *   "A single source might... Contradicts our wiki claim that dense models
 *    are always more efficient below 10B params. Flagged for review."
 *
 * Runs as a follow-up step inside `synthesise:cross` (after the cross-page
 * generation succeeds). Inputs are the same as cross — full entity bodies
 * plus one-line source summaries — so adding this is one extra LLM call per
 * cross run, not a separate pipeline.
 *
 * Output: `wiki/contradictions.md` — a meta page (type: log) regenerated each
 * run. The `## Open` section is replaced; the `## Resolved` section is
 * preserved verbatim across runs so the reviewer's curation isn't lost.
 *
 * Limitations of this first pass (worth being honest about):
 *  - Sees only entity bodies + source SUMMARIES (one line each), not full
 *    source bodies. Will catch contradictions visible at the summary level
 *    and miss subtler ones buried deeper in source pages. A future pass that
 *    clusters related sources and reads full bodies would be more thorough.
 */

import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { WIKI_DIR } from "../config.js";
import { writeFileEnsured } from "../util/files.js";
import { info, logEvent, warn } from "../util/log.js";
import { generate, stripFences } from "../util/llm.js";
import { buildSystemPrompt } from "../util/claudeMd.js";
import type { EntitySummary, SourceSummary } from "./cross.js";

const CONTRADICTIONS_PATH = resolve(WIKI_DIR, "contradictions.md");

const PASS_DIRECTIVE = `You are running the CONTRADICTION-DETECTION pass for the OpenG2P wiki.

Your job: read across the provided entity pages (full bodies) and source-page summaries (one line each), and identify pairs of pages whose claims appear to disagree. Be precise: a contradiction is a substantive disagreement on a factual claim about the SAME thing. The following are NOT contradictions:
  - Different abstraction levels (one page says "OpenG2P has 4 modules"; another describes "Registry has 7 sub-components" — both true).
  - Different scopes (page describes Registry v3, another describes Registry v4 — that's evolution, not contradiction, unless one claims to describe the current version while contradicting the other).
  - One page says X exists; another doesn't mention X (silence isn't disagreement).

Output ONLY a JSON array of contradiction objects — nothing else, no preamble, no markdown fences. JSON (not YAML) because claims often contain colons, which break YAML. Each object MUST have these string fields:

  {
    "id":       kebab-case identifier — derive from topic (e.g. "registry-event-bus-rabbitmq-vs-kafka"),
    "topic":    one-sentence description of what the disagreement is about,
    "page_a":   slug of the first page (e.g. "entity-openg2p-registry-gen2-core"),
    "claim_a":  the specific claim from page_a, in one short sentence,
    "page_b":   slug of the second page,
    "claim_b":  the specific claim from page_b, in one short sentence,
    "severity": "high" | "medium" | "low",
    "notes":    one sentence on why this matters or what the resolution might look like
  }

If you find no contradictions, output exactly the literal string:
NO_CONTRADICTIONS_FOUND

Strict rules:
  - All slugs you reference MUST exactly match a slug present in the input. Do not invent slugs.
  - Do not flag stylistic or wording differences — only substantive factual disagreements.
  - Quality over quantity. Three solid contradictions beat ten weak ones.
  - Severity rubric: HIGH = an implementer following one page would do something the other says not to. MEDIUM = factual disagreement without immediate operational risk. LOW = minor inconsistency or stale-looking claim worth a reviewer glance.
`;

interface ContradictionEntry {
  id: string;
  topic: string;
  page_a: string;
  claim_a: string;
  page_b: string;
  claim_b: string;
  severity: "high" | "medium" | "low" | string;
  notes: string;
}

/**
 * Parse the LLM's YAML-list output into structured entries. Tolerant of small
 * formatting variations (extra blank lines, indentation drift). Returns []
 * if the output was the NO_CONTRADICTIONS_FOUND sentinel or unparseable.
 */
async function parseContradictionsYaml(text: string): Promise<ContradictionEntry[] | null> {
  // Returns null when the output could not be parsed at all (caller must NOT
  // overwrite the existing file then), [] for a genuine "nothing found".
  const trimmed = text.trim();
  if (trimmed === "NO_CONTRADICTIONS_FOUND" || trimmed.length === 0) return [];
  let parsed: unknown;
  const start = trimmed.indexOf("[");
  const end = trimmed.lastIndexOf("]");
  try {
    if (start < 0 || end <= start) throw new Error("no JSON array found");
    parsed = JSON.parse(trimmed.slice(start, end + 1));
  } catch (jsonErr) {
    // Fallback: older prompt asked for YAML; accept it if the model still emits it.
    const yaml = (await import("js-yaml")).default;
    try {
      parsed = yaml.load(trimmed);
    } catch (e) {
      warn(
        `Contradictions: output parsed as neither JSON (${(jsonErr as Error).message}) nor YAML ` +
          `(${(e as Error).message.split("\n")[0]}).`,
      );
      return null;
    }
  }
  if (!Array.isArray(parsed)) {
    warn("Contradictions: LLM output was not a list.");
    return null;
  }
  const out: ContradictionEntry[] = [];
  for (const raw of parsed) {
    if (!raw || typeof raw !== "object") continue;
    const e = raw as Record<string, unknown>;
    const id = String(e.id ?? "").trim();
    const page_a = String(e.page_a ?? "").trim();
    const page_b = String(e.page_b ?? "").trim();
    if (!id || !page_a || !page_b) continue;
    out.push({
      id,
      topic: String(e.topic ?? "").trim(),
      page_a,
      claim_a: String(e.claim_a ?? "").trim(),
      page_b,
      claim_b: String(e.claim_b ?? "").trim(),
      severity: String(e.severity ?? "medium").trim().toLowerCase(),
      notes: String(e.notes ?? "").trim(),
    });
  }
  return out;
}

/**
 * Read existing contradictions.md and extract the `## Resolved` block verbatim
 * (everything from `## Resolved` to end-of-file). The reviewer maintains this
 * section by hand — it must survive regeneration.
 */
async function extractResolvedSection(): Promise<string> {
  let existing: string;
  try {
    existing = await readFile(CONTRADICTIONS_PATH, "utf8");
  } catch {
    return "";
  }
  // Match only a real `## Resolved` heading line, and take the LAST one. A
  // plain indexOf matched the phrase inside the intro paragraph's backticks,
  // so every run nested the previous Open list into "Resolved".
  const headings = [...existing.matchAll(/^## Resolved[ \t]*$/gm)];
  if (headings.length === 0) return "";
  return existing.slice(headings[headings.length - 1].index!).trimEnd();
}

function buildContradictionsMarkdown(open: ContradictionEntry[], resolvedBlock: string): string {
  const today = new Date().toISOString().slice(0, 10);
  const fm = [
    "---",
    "title: Wiki Contradictions",
    "type: contradictions",
    "slug: contradictions",
    "sources: []",
    "related: []",
    "tags: [meta]",
    `created: ${today}`,
    `updated: ${today}`,
    "confidence: high",
    "---",
    "",
  ].join("\n");
  const intro = [
    "# Wiki Contradictions",
    "",
    "LLM-detected disagreements across wiki pages, regenerated by `synthesise:cross`",
    "(implements the contradiction-flagging pattern from Karpathy's LLM-Wiki idea file).",
    "",
    "**The `## Open` section below is auto-generated each run — do not edit by hand,",
    "your edits will be overwritten.** When you've reviewed an item and either",
    "resolved it (canonised one side, marked the other deprecated) or accepted it,",
    "MOVE the entry under `## Resolved` and add a `Resolved:` line with date + notes.",
    "Items in `## Resolved` are preserved verbatim across regenerations.",
    "",
  ].join("\n");
  let openBlock = "## Open\n\n";
  if (open.length === 0) {
    openBlock += "_No contradictions detected on the last run._\n";
  } else {
    const groups: Record<string, ContradictionEntry[]> = { high: [], medium: [], low: [] };
    for (const e of open) {
      const sev = e.severity in groups ? e.severity : "medium";
      groups[sev].push(e);
    }
    for (const sev of ["high", "medium", "low"]) {
      if (groups[sev].length === 0) continue;
      openBlock += `### Severity: ${sev}\n\n`;
      for (const e of groups[sev]) {
        openBlock += `#### ${e.id}\n\n`;
        if (e.topic) openBlock += `- **Topic:** ${e.topic}\n`;
        openBlock += `- **Page A:** [[${e.page_a}]] — ${e.claim_a}\n`;
        openBlock += `- **Page B:** [[${e.page_b}]] — ${e.claim_b}\n`;
        if (e.notes) openBlock += `- **Notes:** ${e.notes}\n`;
        openBlock += "\n";
      }
    }
  }
  const resolved = resolvedBlock || "## Resolved\n\n_(none yet — move entries here from `## Open` after reviewing.)_\n";
  return [fm, intro, openBlock.trimEnd(), "", resolved.trimEnd(), ""].join("\n");
}

/**
 * Run the contradiction-detection LLM pass and write `wiki/contradictions.md`.
 * Inputs are the same as `synthesise:cross` so callers can reuse loaded data.
 */
export async function detectContradictions(args: {
  entities: EntitySummary[];
  sources: SourceSummary[];
}): Promise<{ openCount: number; ok: boolean }> {
  const { entities, sources } = args;
  if (entities.length === 0 && sources.length === 0) {
    info("Contradictions: nothing to scan (no entities or sources).");
    return { openCount: 0, ok: true };
  }
  info(`Contradictions: scanning ${entities.length} entities + ${sources.length} sources.`);

  const entityCorpus = entities
    .map(
      (e) =>
        `--- ENTITY slug=${e.slug} title="${e.title}" ---\n${e.body.slice(0, 6000)}${e.body.length > 6000 ? "\n... [truncated]" : ""}\n`,
    )
    .join("\n");

  const sourceLines = sources
    .map((s) => `- ${s.slug} | ${s.title} | ${s.oneLine}`)
    .join("\n");

  const system = await buildSystemPrompt(PASS_DIRECTIVE);
  const userPrompt = [
    "Scan the inputs below for contradictions per the rules in the system prompt.",
    "",
    "================ ENTITY PAGES (full body) ================",
    entityCorpus,
    "",
    "================ SOURCE-PAGE SUMMARIES (slug | title | one-line summary) ================",
    sourceLines,
  ].join("\n");

  let raw: string;
  try {
    raw = stripFences(await generate({ system, user: userPrompt, maxTokens: 8000, label: "contradictions" }));
  } catch (e) {
    warn(`Contradictions: LLM call failed: ${(e as Error).message}. Skipping.`);
    return { openCount: 0, ok: false };
  }

  const open = await parseContradictionsYaml(raw);
  if (open === null) {
    // Keep the existing file: overwriting it with an empty Open list on a parse
    // failure silently erased the previous findings (2026-12-19).
    warn("Contradictions: keeping the existing wiki/contradictions.md unchanged; will retry next cross run.");
    return { openCount: 0, ok: false };
  }
  const resolved = await extractResolvedSection();
  const out = buildContradictionsMarkdown(open, resolved);
  await writeFileEnsured(CONTRADICTIONS_PATH, out);

  await logEvent(
    "synthesise",
    `contradictions → ${open.length} open ${open.length === 1 ? "entry" : "entries"} written to wiki/contradictions.md`,
  );
  info(`Contradictions: ${open.length} open entries written.`);
  return { openCount: open.length, ok: true };
}

/** Persist a single fixed-output marker for unit-test dry-runs. Not used in production. */
export const __INTERNAL_FOR_TESTING = { CONTRADICTIONS_PATH, PASS_DIRECTIVE };
