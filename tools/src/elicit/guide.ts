/**
 * `wiki elicit guide` — turn top gaps into grounded expert interview guides.
 *
 * Reads the gap ledger (run `elicit scan` first), selects the highest-priority
 * open cells, and writes one interview guide per cell under
 * elicitation/interviews/. Each guide leads with "what the wiki already knows"
 * (so the expert doesn't re-explain the README) and asks only the hole.
 *
 * Usage:
 *   wiki elicit guide                 # top 8 open cells
 *   wiki elicit guide --top 15        # top 15
 *   wiki elicit guide --area data-layer
 *   wiki elicit guide data-layer.postgres-ha-tuning   # one specific cell
 *   wiki elicit guide --sharpen       # LLM-refine the questions (needs the claude CLI)
 *
 * Without --sharpen the questions come verbatim from the taxonomy (deterministic,
 * no LLM). With --sharpen, an LLM pass rewrites them sharper against the gap
 * context.
 */

import { readFile } from "node:fs/promises";
import { relative, resolve } from "node:path";
import matter from "gray-matter";
import { WIKI_DIR } from "../config.js";
import { walk, writeFileEnsured } from "../util/files.js";
import { info, warn } from "../util/log.js";
import { generate } from "../util/llm.js";
import { GAP_LEDGER_JSON, INTERVIEWS_DIR } from "./taxonomy.js";

interface LedgerEntry {
  id: string;
  area: string;
  areaTitle: string;
  title: string;
  status: "covered" | "partial" | "gap";
  priority: number;
  weight: number;
  tacit_likely: boolean;
  why: string;
  axes: string[];
  candidate_pages: { slug: string; confidence: string; strength: number; via: string[] }[];
  evidence: { source: string; snippet: string }[];
  elicit: string[];
  artifacts: string[];
}

interface PageBody {
  title: string;
  confidence: string;
  body: string;
}

async function loadPagesBySlug(): Promise<Map<string, PageBody>> {
  const map = new Map<string, PageBody>();
  for await (const f of walk(WIKI_DIR)) {
    if (!f.endsWith(".md")) continue;
    const text = await readFile(f, "utf8");
    const parsed = matter(text);
    const fm = parsed.data as Record<string, unknown>;
    const slug = typeof fm.slug === "string" ? fm.slug : relative(WIKI_DIR, f);
    map.set(slug, {
      title: typeof fm.title === "string" ? fm.title : slug,
      confidence: typeof fm.confidence === "string" ? fm.confidence : "",
      body: parsed.content,
    });
  }
  return map;
}

function extractSummary(body: string): string {
  const m = body.match(/^##\s+(?:Summary|Definition|Purpose)\s*\n+([\s\S]+?)(?:\n##\s|\n$|$)/m);
  if (m) return m[1].trim().replace(/\n+/g, " ").slice(0, 500);
  for (const para of body.split(/\n\s*\n/)) {
    const t = para.trim();
    if (t && !t.startsWith("#") && !t.startsWith("|")) return t.replace(/\n+/g, " ").slice(0, 500);
  }
  return "";
}

interface Args {
  top: number;
  area?: string;
  cellId?: string;
  sharpen: boolean;
}

function parseArgs(): Args {
  const rest = process.argv.slice(4); // after: tsx cli.ts elicit guide
  const out: Args = { top: 8, sharpen: false };
  for (let i = 0; i < rest.length; i++) {
    const a = rest[i];
    if (a === "--top") {
      out.top = Math.max(1, Number(rest[++i] ?? 8) || 8);
    } else if (a === "--area") {
      out.area = rest[++i];
    } else if (a === "--sharpen") {
      out.sharpen = true;
    } else if (!a.startsWith("--")) {
      out.cellId = a;
    }
  }
  return out;
}

// --- LLM question-sharpening (optional) ------------------------------------

const SHARPEN_SYSTEM = `You are a knowledge engineer preparing an expert interview to capture TACIT OpenG2P Registry deployment knowledge — the experiential know-how that lives in senior engineers' heads, not in the docs.

You are given one knowledge gap: the topic, why it matters, its axes of variation, what the wiki ALREADY documents, and some seed questions. Produce a sharp, specific set of interview questions for a senior deployment engineer.

Rules:
- Ask only for what's MISSING: thresholds, decision rules ("at what X do you do Y"), failure modes ("what breaks, the symptom, the fix"), ordered procedures, and how things vary site-to-site. Do NOT ask for anything already in the "what the wiki documents" section.
- Be concrete and answerable in one sitting. Favour specifics over "tell us about Z".
- 4 to 7 questions.
- Output ONLY a JSON array of strings (the questions). No prose, no markdown, no code fences.`;

function parseQuestions(raw: string): string[] {
  const t = raw.trim().replace(/^```(?:json|markdown|md)?\s*/i, "").replace(/```\s*$/, "").trim();
  // Try JSON-array parsing on the whole text first, then on the first [...] block
  // found anywhere (the model sometimes wraps the array in prose or a fence, which
  // would otherwise drop the entire array into one "question" via the line fallback).
  const arrMatch = t.match(/\[[\s\S]*\]/);
  for (const candidate of arrMatch ? [t, arrMatch[0]] : [t]) {
    try {
      const a = JSON.parse(candidate);
      if (Array.isArray(a)) {
        const qs = a.filter((x) => typeof x === "string" && x.trim()).map((x) => (x as string).trim());
        if (qs.length) return qs;
      }
    } catch {
      // try next candidate, then fall through to line-based parse
    }
  }
  return t
    .split("\n")
    .map((l) => l.replace(/^\s*(?:[-*]|\d+[.)]|Q\d*[:.])\s*/i, "").replace(/^["']|["',]+$/g, "").trim())
    .filter((l) => l.length > 8 && l.includes("?"));
}

async function sharpenQuestions(e: LedgerEntry, pages: Map<string, PageBody>): Promise<string[]> {
  const known =
    e.candidate_pages
      .slice(0, 3)
      .map((cp) => {
        const pg = pages.get(cp.slug);
        const s = pg ? extractSummary(pg.body) : "";
        return `- ${cp.slug} (${cp.confidence || "?"})${s ? `: ${s}` : ""}`;
      })
      .join("\n") || "(nothing on file)";
  const user = [
    `Topic: ${e.title}`,
    `Why it matters: ${e.why}`,
    e.axes.length ? `Varies by: ${e.axes.join(", ")}` : "",
    "",
    "What the wiki already documents (do NOT re-ask):",
    known,
    "",
    "Seed questions (improve and expand on these):",
    ...(e.elicit.length ? e.elicit.map((q) => `- ${q}`) : ["- (none)"]),
  ]
    .filter((l) => l !== "")
    .join("\n");
  try {
    const qs = parseQuestions(await generate({ system: SHARPEN_SYSTEM, user, label: "elicit:guide" }));
    return qs.length ? qs : e.elicit;
  } catch (err) {
    warn(`sharpen failed for ${e.id} (${(err as Error).message}); using taxonomy seed questions.`);
    return e.elicit;
  }
}

// --- guide rendering --------------------------------------------------------

function renderGuide(e: LedgerEntry, pages: Map<string, PageBody>, questions: string[], sharpened: boolean): string {
  const today = new Date().toISOString().slice(0, 10);
  const lines: string[] = [];
  lines.push(`# Interview guide — \`${e.id}\``);
  lines.push("");
  lines.push(`> **Area:** ${e.areaTitle}  ·  **Status:** ${e.status}  ·  **Priority:** ${e.priority}  ·  **Tacit:** ${e.tacit_likely ? "yes" : "no"}`);
  lines.push(`> _Generated ${today} by \`wiki elicit guide\`${sharpened ? " (questions LLM-sharpened)" : ""}. Fill the answers inline, attach the artifacts, hand back for synthesis._`);
  lines.push("");
  lines.push(`## What we're trying to learn`);
  lines.push("");
  lines.push(`**${e.title}**`);
  lines.push("");
  lines.push(`_Why it matters:_ ${e.why}`);
  if (e.axes.length) lines.push(`\n_Varies by:_ ${e.axes.join(", ")}`);
  lines.push("");

  lines.push(`## What the wiki already knows (don't re-explain this)`);
  lines.push("");
  if (e.candidate_pages.length === 0) {
    lines.push(`_Nothing on file — this is a clean gap. Start from first principles._`);
  } else {
    for (const cp of e.candidate_pages.slice(0, 3)) {
      const pg = pages.get(cp.slug);
      const summary = pg ? extractSummary(pg.body) : "";
      lines.push(`- **[[${cp.slug}]]** (confidence: ${cp.confidence || "?"})${summary ? ` — ${summary}` : ""}`);
    }
    lines.push("");
    lines.push(`> The above is the **codified** layer. We need the **experiential** layer it can't carry: rationale, thresholds, failure modes, and what varies site-to-site.`);
  }
  lines.push("");

  lines.push(`## Open questions (please answer)`);
  lines.push("");
  const qs = questions.length ? questions : [`Tell us everything a new deployer needs to know about: ${e.title}`];
  qs.forEach((q, i) => {
    lines.push(`**Q${i + 1}. ${q}**`);
    lines.push("");
    lines.push(`_Answer:_ `);
    lines.push("");
  });

  if (e.axes.length) {
    lines.push(`## Variation to probe`);
    lines.push("");
    lines.push(`For each answer above, note how it changes across: **${e.axes.join(", ")}**.`);
    lines.push("");
  }

  lines.push(`## Artifacts to attach (worth more than memory)`);
  lines.push("");
  if (e.artifacts.length) {
    for (const a of e.artifacts) lines.push(`- [ ] ${a}`);
  } else {
    lines.push(`- [ ] any real config / runbook / postmortem related to this topic`);
  }
  lines.push("");

  if (e.evidence.length) {
    lines.push(`## Why this surfaced (evidence)`);
    lines.push("");
    for (const ev of e.evidence) lines.push(`- _(${ev.source})_ ${ev.snippet}`);
    lines.push("");
  }

  lines.push(`## How to return this`);
  lines.push("");
  lines.push(`Fill the answers and check off any artifacts you can share (attach or link them). Then hand this file back — it will be synthesised into a \`lessons/proposed/\` page (PII-scrubbed, confidence-scored), reviewed, and promoted into the wiki the Advisor reads.`);
  lines.push("");
  lines.push(`<!-- meta: cell=${e.id} area=${e.area} priority=${e.priority} tacit=${e.tacit_likely} -->`);
  return lines.join("\n");
}

export async function elicitGuide(): Promise<void> {
  const args = parseArgs();

  let raw: string;
  try {
    raw = await readFile(GAP_LEDGER_JSON, "utf8");
  } catch {
    warn(`No gap ledger found at ${GAP_LEDGER_JSON}. Run \`npm run elicit:scan\` first.`);
    process.exitCode = 1;
    return;
  }
  const ledger = JSON.parse(raw) as { entries: LedgerEntry[] };
  let entries = ledger.entries;

  if (args.cellId) {
    entries = entries.filter((e) => e.id === args.cellId);
    if (entries.length === 0) {
      warn(`No cell '${args.cellId}' in the ledger.`);
      process.exitCode = 1;
      return;
    }
  } else {
    entries = entries.filter((e) => e.status !== "covered");
    if (args.area) entries = entries.filter((e) => e.area === args.area);
    entries = entries.slice(0, args.top);
  }

  const pages = await loadPagesBySlug();
  if (args.sharpen) info(`elicit guide: --sharpen on — refining questions via the claude CLI (${entries.length} call(s))…`);
  const written: string[] = [];
  for (const e of entries) {
    let questions = e.elicit;
    let sharpened = false;
    if (args.sharpen) {
      const q = await sharpenQuestions(e, pages);
      if (q.length) {
        questions = q;
        sharpened = q !== e.elicit;
      }
      info(`   ${sharpened ? "sharpened" : "kept seeds for"} ${e.id} (${questions.length} questions)`);
    }
    const path = resolve(INTERVIEWS_DIR, `${e.id}.md`);
    await writeFileEnsured(path, renderGuide(e, pages, questions, sharpened) + "\n");
    written.push(`${e.id}.md`);
  }

  info(`elicit guide: wrote ${written.length} interview guide(s) to elicitation/interviews/:`);
  for (const w of written) info(`   ${w}`);
  if (written.length === 0) info(`   (nothing selected — ledger may be all-covered, or the filter matched nothing)`);
}
