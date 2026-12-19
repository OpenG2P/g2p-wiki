/**
 * `wiki elicit synthesise <intake-file> [--dry-run]`
 *
 * Turns a FILLED interview guide (expert answers + artifact notes) into a
 * `lessons/proposed/` page — the intake half of the elicitation loop.
 *
 * Uses the same `claude` CLI path the wiki's `synthesise` passes use (no API
 * key; subscription auth). The output lands in lessons/proposed/ (the admin
 * review queue), NOT in wiki/ — promotion to lessons/ stays the existing
 * human-reviewed step. The synthesis prompt enforces PII/secret redaction and
 * emits a redaction note for the reviewer.
 *
 * --dry-run assembles + prints the prompt and target path without calling the
 * model or writing anything (verifies wiring; needs no claude CLI).
 */

import { readFile } from "node:fs/promises";
import { basename, isAbsolute, resolve } from "node:path";
import matter from "gray-matter";
import { LESSONS_DIR, WIKI_ROOT } from "../config.js";
import { rel, writeFileEnsured } from "../util/files.js";
import { info, warn, logEvent } from "../util/log.js";
import { generate, stripFences } from "../util/llm.js";
import { buildSystemPrompt } from "../util/claudeMd.js";
import { ELICIT_DIR, GAP_LEDGER_JSON, INTERVIEWS_DIR } from "./taxonomy.js";

const LESSON_DIRECTIVE = `You are an editor for the OpenG2P wiki running the LESSON synthesis pass.

You are given a FILLED expert-interview guide about one aspect of deploying the OpenG2P Registry. Your job is to distil the expert's answers into a single wiki page of \`type: lesson\` that captures the EXPERIENTIAL knowledge the codified docs cannot carry: rationale, concrete thresholds, decision rules, failure modes, and how things vary site-to-site.

WHAT TO CAPTURE (and what not to):
- Capture only what the EXPERT provided in the answers. Do NOT invent, and do NOT restate what the guide's "What the wiki already knows" section already covers — that's the codified layer; you are adding the tacit layer on top.
- Prefer specifics: numbers, thresholds, named failure modes, ordered steps, "if X then Y" rules.
- If an answer is empty or thin, say so explicitly and lower confidence; list what's still missing under Open questions. Never paper over gaps with plausible-sounding filler.

REDACTION (CRITICAL — this is government / beneficiary-adjacent data):
- Redact personal names → a role (e.g. "a senior DevOps engineer"). Redact emails, phone numbers, and any individual identifiers.
- Redact non-public hostnames, IP addresses, URLs, credentials, tokens, keys, and connection strings. NEVER reproduce a secret or a raw config/values file verbatim — summarise its shape and the load-bearing settings instead.
- Redact client- / country-site-identifying specifics UNLESS they are already public OpenG2P facts. Generalise "Country X's social registry" rather than naming a live program, unless the interviewee marked it shareable.
- Record what you redacted (by class, not the secret itself) in the Provenance & redaction section so a human reviewer can verify.

CONFIDENCE:
- high  — the expert gave specific, unambiguous, first-hand guidance.
- medium — useful but partial, or composed across answers with minor inference.
- low / needs-review — sparse, second-hand, or speculative.

OUTPUT — a complete markdown file: YAML frontmatter then the body. Frontmatter fields:
  title:       a precise, human title for the lesson
  type:        lesson
  slug:        <use the exact slug given in the user message>
  cell:        <use the exact cell id given in the user message>
  sources:     a list of short descriptions of the artifacts the expert referenced (NOT raw contents); [] if none
  related:     wiki slugs this lesson relates to (from the guide's "what we know"); [] if none
  tags:        domain tags
  created:     <use the date given>
  updated:     <use the date given>
  confidence:  high | medium | low | needs-review
  derived_from: <use the path given>
Body sections (use these H2 headings, in order):
  ## Context           — when/where this applies (the axes of variation).
  ## Guidance          — the experiential knowledge: rules, thresholds, steps, rationale.
  ## Failure modes     — what breaks, the symptom, and the fix/avoidance.
  ## Variations        — how the guidance changes across the axes (cloud/on-prem, scale, country, …).
  ## Artifacts         — referenced real artifacts (described + sanitised), if any.
  ## Open questions    — what's still unresolved or needs a follow-up interview.
  ## Provenance & redaction — derived-from cell + guide; redaction classes applied; confidence rationale.

CRITICAL OUTPUT RULES:
- Begin output with the literal characters \`---\` (the frontmatter marker) on the first line.
- No preamble, no commentary, no \`\`\` fences.
- Use the exact slug, cell, created, updated, and derived_from values provided in the user message.`;

interface LedgerEntry {
  id: string;
  areaTitle: string;
  why: string;
  axes: string[];
}

function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

function lessonSlug(cellId: string): string {
  return (
    "lesson-" +
    cellId
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
  );
}

function extractCellId(guide: string, fallbackName: string): string {
  const m = guide.match(/<!--\s*meta:\s*cell=([a-z0-9._-]+)/i);
  if (m) return m[1];
  return fallbackName.replace(/\.md$/i, "");
}

async function loadLedgerEntry(cellId: string): Promise<LedgerEntry | null> {
  try {
    const raw = await readFile(GAP_LEDGER_JSON, "utf8");
    const led = JSON.parse(raw) as { entries: LedgerEntry[] };
    return led.entries.find((e) => e.id === cellId) ?? null;
  } catch {
    return null;
  }
}

async function resolveIntake(arg: string): Promise<{ path: string; text: string } | null> {
  const candidates = [
    isAbsolute(arg) ? arg : resolve(process.cwd(), arg),
    resolve(INTERVIEWS_DIR, arg),
    resolve(ELICIT_DIR, "intake", arg),
  ];
  for (const c of candidates) {
    try {
      const text = await readFile(c, "utf8");
      return { path: c, text };
    } catch {
      // try next
    }
  }
  return null;
}

function stampFrontmatter(
  rawOutput: string,
  fixed: { slug: string; cell: string; created: string; updated: string; derivedFrom: string },
): string {
  const parsed = matter(rawOutput);
  const fm = parsed.data as Record<string, unknown>;
  fm.slug = fixed.slug;
  fm.type = "lesson";
  fm.cell = fixed.cell;
  fm.created = typeof fm.created === "string" ? fm.created : fixed.created;
  fm.updated = fixed.updated;
  fm.derived_from = fixed.derivedFrom;
  if (typeof fm.confidence !== "string") fm.confidence = "needs-review";
  if (!Array.isArray(fm.tags)) fm.tags = [];
  if (!Array.isArray(fm.related)) fm.related = [];
  if (!Array.isArray(fm.sources)) fm.sources = [];
  if (typeof fm.title !== "string" || !fm.title.trim()) fm.title = `Lesson: ${fixed.cell}`;
  return matter.stringify(parsed.content.trimStart(), fm);
}

function parseArgs(): { intake?: string; dryRun: boolean } {
  const rest = process.argv.slice(4); // after: tsx cli.ts elicit synthesise
  let intake: string | undefined;
  let dryRun = false;
  for (const a of rest) {
    if (a === "--dry-run") dryRun = true;
    else if (!a.startsWith("--") && intake === undefined) intake = a;
  }
  return { intake, dryRun };
}

export async function elicitSynthesise(): Promise<void> {
  const { intake, dryRun } = parseArgs();
  if (!intake) {
    warn("usage: wiki elicit synthesise <intake-file> [--dry-run]");
    process.exitCode = 1;
    return;
  }

  const found = await resolveIntake(intake);
  if (!found) {
    warn(`intake file not found: ${intake} (looked in cwd, elicitation/interviews/, elicitation/intake/)`);
    process.exitCode = 1;
    return;
  }

  const cellId = extractCellId(found.text, basename(found.path));
  const ledger = await loadLedgerEntry(cellId);
  const slug = lessonSlug(cellId);
  const today = todayISO();
  const derivedFrom = rel(WIKI_ROOT, found.path);
  const targetPath = resolve(LESSONS_DIR, "proposed", `${slug}.md`);

  const userPrompt = [
    `Taxonomy cell: ${cellId}`,
    ledger ? `Area: ${ledger.areaTitle}` : "",
    ledger ? `Why it matters: ${ledger.why}` : "",
    ledger && ledger.axes.length ? `Varies by: ${ledger.axes.join(", ")}` : "",
    "",
    "Required frontmatter values (use exactly):",
    `  slug: ${slug}`,
    `  cell: ${cellId}`,
    `  created: ${today}`,
    `  updated: ${today}`,
    `  derived_from: ${derivedFrom}`,
    "",
    "The FILLED interview guide (questions + the expert's answers + artifact notes) follows below the line. Synthesise the lesson from the EXPERT'S ANSWERS. Redact per the system rules.",
    "----",
    found.text,
  ]
    .filter((l) => l !== "")
    .join("\n");

  const system = await buildSystemPrompt(LESSON_DIRECTIVE);

  if (dryRun) {
    info(`[dry-run] cell:        ${cellId}`);
    info(`[dry-run] intake:      ${derivedFrom}`);
    info(`[dry-run] ledger hit:  ${ledger ? "yes" : "no"}`);
    info(`[dry-run] would write: ${rel(WIKI_ROOT, targetPath)}`);
    info(`[dry-run] system prompt (${system.length} chars), first 600:`);
    console.log(system.slice(0, 600) + (system.length > 600 ? "\n…[truncated]" : ""));
    info(`[dry-run] user prompt (${userPrompt.length} chars), first 1200:`);
    console.log(userPrompt.slice(0, 1200) + (userPrompt.length > 1200 ? "\n…[truncated]" : ""));
    info(`[dry-run] no model call, nothing written.`);
    return;
  }

  info(`elicit synthesise: generating lesson for cell '${cellId}' via claude CLI…`);
  let output: string;
  try {
    output = stripFences(await generate({ system, user: userPrompt, label: "elicit:synthesise" }));
  } catch (e) {
    warn(`generation failed: ${(e as Error).message}`);
    process.exitCode = 1;
    return;
  }
  if (!output.trim().startsWith("---")) {
    warn(`model output did not start with frontmatter; refusing to write. First 200 chars: ${output.slice(0, 200)}`);
    process.exitCode = 1;
    return;
  }

  const stamped = stampFrontmatter(output, { slug, cell: cellId, created: today, updated: today, derivedFrom });
  const final = stamped.endsWith("\n") ? stamped : `${stamped}\n`;
  await writeFileEnsured(targetPath, final);

  info(`elicit synthesise: wrote ${rel(WIKI_ROOT, targetPath)} (confidence per the page; review before promoting).`);
  info(`  → review it, then move it from lessons/proposed/ to lessons/ to promote. Re-run \`elicit scan\` to see the cell flip to covered.`);
  await logEvent("synthesise", `lesson proposed → lessons/proposed/${slug}.md (cell ${cellId})`);
}
