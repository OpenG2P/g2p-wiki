/**
 * `wiki elicit triage` — the gap pipeline's back half: collect → triage → rollup.
 *
 * Producers (the persona harness, later feedback + taxonomy-scan) emit GapRecords.
 * This command:
 *   1. COLLECT  — merge every producer's GapRecords into one durable ledger
 *                 (elicitation/gaps/gap-records.json), preserving prior triage
 *                 and any human edits.
 *   2. TRIAGE   — for each untriaged record, classify it into a SINK via the
 *                 Claude CLI (offline QA — never the API), using the retrieval
 *                 trace as the key signal:
 *                   source-fix    → the fact is in no doc/code → write docs
 *                   synthesis-fix → a page was fetched but its content unused,
 *                                   or framed badly → fix the synthesis prompt
 *                   lesson        → tacit/operational, in no source → a lesson
 *                   not-a-gap     → false alarm
 *   3. ROLLUP   — write a human-readable report; cluster source-fix gaps by area
 *                 into PROPOSED Documentation-epic stories (a human files them —
 *                 this never touches Jira itself).
 *
 * Idempotent: a record already carrying a `sink` (from a prior run or a human
 * edit) is left classified; only fresh evidence is refreshed.
 *
 *   npm run elicit:triage                  # collect + triage + rollup
 *   npm run elicit:triage -- --collect-only
 *   npm run elicit:triage -- --no-llm      # collect + rollup, skip classification
 */

import { readdir, readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { WIKI_ROOT } from "../config.js";
import { readFileSafe, writeFileEnsured } from "../util/files.js";
import { info, warn } from "../util/log.js";
import { generate } from "../util/llm.js";
import type { GapRecord, GapSink } from "./gapRecord.js";
import { MCP_FIELD_GAPS_DIR } from "./fieldGaps.js";

const GAPS_DIR = resolve(WIKI_ROOT, "elicitation", "gaps");
const LEDGER_PATH = resolve(GAPS_DIR, "gap-records.json");
const REPORT_PATH = resolve(GAPS_DIR, "gap-report.md");
const ADVISOR_ROOT = process.env.ADVISOR_PATH || resolve(WIKI_ROOT, "..", "g2p-advisor");
const PERSONA_GAPS_DIR = resolve(ADVISOR_ROOT, "data", "persona-gaps");
/** Real-usage gaps, written by `npm run export:gaps` here (MCP feedback, gap
 *  reports, search struggles) and in the advisor (chat feedback). */
const FIELD_GAPS_DIRS = [MCP_FIELD_GAPS_DIR, resolve(ADVISOR_ROOT, "data", "field-gaps")];
const DOCS_EPIC = process.env.DOCS_EPIC || "Documentation";

interface Args {
  collectOnly: boolean;
  noLlm: boolean;
}
function parseArgs(argv: string[]): Args {
  return { collectOnly: argv.includes("--collect-only"), noLlm: argv.includes("--no-llm") };
}

// ── collect ────────────────────────────────────────────────────────────────
async function loadLedger(): Promise<Map<string, GapRecord>> {
  const raw = await readFileSafe(LEDGER_PATH);
  const map = new Map<string, GapRecord>();
  if (!raw) return map;
  try {
    const arr = JSON.parse(raw) as GapRecord[];
    for (const g of arr) if (g && g.id) map.set(g.id, g);
  } catch {
    warn(`gap-records.json exists but did not parse — starting fresh (old file left intact until write).`);
  }
  return map;
}

/** Producer #1: the advisor persona harness. */
async function collectPersonaGaps(): Promise<GapRecord[]> {
  let files: string[];
  try {
    files = (await readdir(PERSONA_GAPS_DIR)).filter((f) => f.endsWith(".json"));
  } catch {
    warn(`No persona-gaps dir at ${PERSONA_GAPS_DIR} — run \`npm run persona\` in the advisor first.`);
    return [];
  }
  const out: GapRecord[] = [];
  for (const f of files) {
    try {
      const doc = JSON.parse(await readFile(resolve(PERSONA_GAPS_DIR, f), "utf8")) as { gaps?: GapRecord[] };
      if (Array.isArray(doc.gaps)) out.push(...doc.gaps);
    } catch (e) {
      warn(`  skipped ${f}: ${(e as Error).message}`);
    }
  }
  return out;
}

/** Producers #2-#4: real usage, exported by `npm run export:gaps`. */
async function collectFieldGaps(): Promise<GapRecord[]> {
  return (await Promise.all(FIELD_GAPS_DIRS.map(collectFieldGapsFrom))).flat();
}

async function collectFieldGapsFrom(dir: string): Promise<GapRecord[]> {
  let files: string[];
  try {
    files = (await readdir(dir)).filter((f) => f.endsWith(".json"));
  } catch {
    info(`No field-gaps dir at ${dir} — run \`npm run export:gaps\` to include real-usage gaps.`);
    return [];
  }
  const out: GapRecord[] = [];
  for (const f of files) {
    try {
      const doc = JSON.parse(await readFile(resolve(dir, f), "utf8")) as { gaps?: GapRecord[] };
      if (Array.isArray(doc.gaps)) out.push(...doc.gaps);
    } catch (e) {
      warn(`  skipped ${f}: ${(e as Error).message}`);
    }
  }
  return out;
}

/** Merge incoming records into the ledger, preserving prior triage decisions. */
function merge(ledger: Map<string, GapRecord>, incoming: GapRecord[]): { added: number; refreshed: number } {
  let added = 0;
  let refreshed = 0;
  for (const g of incoming) {
    const prior = ledger.get(g.id);
    if (!prior) {
      ledger.set(g.id, g);
      added++;
      continue;
    }
    // Keep the human/earlier triage; refresh only the evidence from the new run.
    ledger.set(g.id, {
      ...g,
      sink: prior.sink,
      target: prior.target,
      status: prior.status,
      jira: prior.jira,
      resolved_by: prior.resolved_by,
      demand: { ...g.demand, count: Math.max(prior.demand.count, g.demand.count) },
    });
    refreshed++;
  }
  return { added, refreshed };
}

// ── triage (Claude CLI) ──────────────────────────────────────────────────────
const TRIAGE_SYSTEM = `You triage documentation gaps for OpenG2P, a digital public infrastructure platform.

Each gap is a question the advisor answered poorly, with the critic's reason and the RETRIEVAL TRACE (which wiki pages ranked, and which the model actually opened). Classify each gap into exactly one sink, using the trace as the main signal:

- "source-fix": the fact is absent from the wiki/docs — nothing relevant ranked, or no page covers the topic. Fix = author documentation. TARGET = the doc area that should carry it (e.g. "GitBook operator guide: registry search", or a repo path).
- "synthesis-fix": a relevant page WAS opened (fetched=opened) but the answer didn't use it, OR a page exists but frames the topic poorly. Fix = improve the synthesis prompt and regenerate. TARGET = the wiki slug to regenerate (pick from the trace).
- "lesson": the knowledge is tacit/operational (an SOP, a field workaround, a deployment-specific procedure) and is likely in no source. Fix = capture as a lesson. TARGET = a proposed lesson slug.
- "not-a-gap": the answer was actually adequate; the critic was too harsh. TARGET = "".

Return ONLY a JSON array, no prose, no code fence:
[{"id":"<gap id>","sink":"source-fix|synthesis-fix|lesson|not-a-gap","target":"...","rationale":"one sentence"}]`;

function triageUserPrompt(batch: GapRecord[]): string {
  return batch
    .map((g) => {
      const trace = g.retrieval_trace.length
        ? g.retrieval_trace.map((h) => `${h.slug}(${h.fetched ? "opened" : "ranked"}, ${h.score})`).join(", ")
        : "(nothing retrieved)";
      return (
        `--- gap id: ${g.id}\n` +
        `persona: ${g.persona ?? "-"}\n` +
        `question: ${g.question}\n` +
        `critic verdict: ${g.critic?.verdict ?? "-"} — ${g.critic?.reason ?? ""}\n` +
        `retrieved: ${trace}\n` +
        `answer excerpt: ${g.answer_excerpt.slice(0, 300).replace(/\s+/g, " ")}`
      );
    })
    .join("\n\n");
}

interface TriageResult {
  id: string;
  sink: GapSink;
  target: string;
  rationale: string;
}
const VALID_SINKS: GapSink[] = ["source-fix", "synthesis-fix", "lesson", "not-a-gap"];

function parseTriage(raw: string): TriageResult[] {
  let t = raw.trim();
  const fence = t.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (fence) t = fence[1].trim();
  const start = t.indexOf("[");
  const end = t.lastIndexOf("]");
  if (start >= 0 && end > start) t = t.slice(start, end + 1);
  const arr = JSON.parse(t) as unknown;
  if (!Array.isArray(arr)) throw new Error("expected JSON array");
  return arr
    .filter((x): x is TriageResult => !!x && typeof x === "object" && typeof (x as TriageResult).id === "string")
    .map((x) => ({
      id: String(x.id),
      sink: (VALID_SINKS as string[]).includes(String(x.sink)) ? (x.sink as GapSink) : "source-fix",
      target: String(x.target ?? ""),
      rationale: String(x.rationale ?? ""),
    }));
}

async function triage(ledger: Map<string, GapRecord>): Promise<number> {
  const untriaged = [...ledger.values()].filter((g) => g.sink === null && g.status === "open");
  if (untriaged.length === 0) {
    info("triage: nothing untriaged.");
    return 0;
  }
  info(`triage: classifying ${untriaged.length} gap(s) via Claude CLI…`);
  const BATCH = 6;
  let done = 0;
  for (let i = 0; i < untriaged.length; i += BATCH) {
    const batch = untriaged.slice(i, i + BATCH);
    let results: TriageResult[];
    try {
      results = parseTriage(await generate({ system: TRIAGE_SYSTEM, user: triageUserPrompt(batch), label: "elicit:triage" }));
    } catch (e) {
      warn(`  batch ${i / BATCH + 1} failed (${(e as Error).message}); leaving it untriaged.`);
      continue;
    }
    const byId = new Map(results.map((r) => [r.id, r]));
    for (const g of batch) {
      const r = byId.get(g.id);
      if (!r) continue;
      g.sink = r.sink;
      g.target = r.target || null;
      g.status = "triaged";
      g.triage_rationale = r.rationale;
      done++;
    }
    info(`  triaged ${Math.min(i + BATCH, untriaged.length)}/${untriaged.length}`);
  }
  return done;
}

// ── rollup / report ──────────────────────────────────────────────────────────
/** Area token parsed from a persona gap id: "operator-registry-ops.correct-record#2" → "registry-ops". */
function areaOf(g: GapRecord): string {
  const m = g.id.match(/^[a-z]+-([a-z0-9-]+)\./);
  return m ? m[1] : "uncategorised";
}

function writeReport(ledger: Map<string, GapRecord>): string {
  // Closed gaps stay in the ledger but leave the report.
  const all = [...ledger.values()].filter((g) => g.status !== "resolved" && g.status !== "not-applicable");
  const bySink = (s: GapSink | null) => all.filter((g) => g.sink === s).sort((a, b) => b.priority - a.priority);
  const L: string[] = [];
  L.push(`# Gap triage report`, "");
  const counts = all.reduce((a, g) => ((a[String(g.sink)] = (a[String(g.sink)] ?? 0) + 1), a), {} as Record<string, number>);
  L.push(
    `**${all.length} gaps** — ` +
      `🟥 ${counts["source-fix"] ?? 0} source-fix · 🟧 ${counts["synthesis-fix"] ?? 0} synthesis-fix · ` +
      `🟦 ${counts.lesson ?? 0} lesson · ⬜ ${counts["not-a-gap"] ?? 0} not-a-gap · ` +
      `❓ ${counts.null ?? 0} untriaged`,
    "",
  );

  // Proposed Documentation stories: cluster source-fix by area.
  const sourceFix = bySink("source-fix");
  L.push(`## Proposed Documentation stories (source-fix)`, "");
  L.push(`Cluster below into stories under the **${DOCS_EPIC}** epic — one story per area. Review before filing; nothing is filed automatically.`, "");
  if (sourceFix.length === 0) {
    L.push(`_none_`, "");
  } else {
    const byArea = new Map<string, GapRecord[]>();
    for (const g of sourceFix) {
      const a = areaOf(g);
      const bucket = byArea.get(a) ?? [];
      bucket.push(g);
      byArea.set(a, bucket);
    }
    for (const [area, gaps] of [...byArea.entries()].sort((a, b) => b[1].length - a[1].length)) {
      L.push(`### [${DOCS_EPIC}] ${area}: document ${gaps.length} operator topic(s)`, "");
      for (const g of gaps) L.push(`- ${g.question}  ${g.target ? `→ _${g.target}_` : ""}`);
      L.push("");
    }
  }

  // Synthesis fixes — cheap, no ticket.
  const synth = bySink("synthesis-fix");
  L.push(`## Synthesis fixes (no ticket — prompt tweak + regenerate)`, "");
  if (synth.length === 0) L.push(`_none_`, "");
  else for (const g of synth) L.push(`- **${g.target ?? "?"}** — ${g.question}  ${g.triage_rationale ? `(${g.triage_rationale})` : ""}`);
  L.push("");

  // Lessons.
  const lessons = bySink("lesson");
  L.push(`## Lessons to capture (tacit knowledge)`, "");
  if (lessons.length === 0) L.push(`_none_`, "");
  else for (const g of lessons) L.push(`- ${g.question}  ${g.target ? `→ _${g.target}_` : ""}`);
  L.push("");

  // Untriaged.
  const untriaged = bySink(null);
  if (untriaged.length) {
    L.push(`## Untriaged`, "");
    for (const g of untriaged) L.push(`- ${g.question}`);
    L.push("");
  }
  return L.join("\n") + "\n";
}

// ── entry ────────────────────────────────────────────────────────────────────
export async function elicitTriage(): Promise<void> {
  const args = parseArgs(process.argv.slice(4));
  const ledger = await loadLedger();
  const before = ledger.size;

  const persona = await collectPersonaGaps();
  const p = merge(ledger, persona);
  const field = await collectFieldGaps();
  const f = merge(ledger, field);
  info(
    `collect: ${persona.length} persona gap(s) — ${p.added} new, ${p.refreshed} refreshed; ` +
      `${field.length} field gap(s) — ${f.added} new, ${f.refreshed} refreshed (ledger ${before}→${ledger.size}).`,
  );

  if (!args.collectOnly && !args.noLlm) await triage(ledger);
  else if (args.noLlm) info("triage: skipped (--no-llm).");

  const arr = [...ledger.values()].sort((a, b) => b.priority - a.priority);
  await writeFileEnsured(LEDGER_PATH, JSON.stringify(arr, null, 2) + "\n");
  await writeFileEnsured(REPORT_PATH, writeReport(ledger));
  info(`wrote ${arr.length} record(s) → ${LEDGER_PATH}`);
  info(`wrote report → ${REPORT_PATH}`);
}
