/**
 * `wiki feedback sort` — suggest what would fix each problem users ran into.
 *
 *   1. COLLECT  merge the output of `feedback:collect` into the lasting list,
 *               feedback/gap-records.json, keeping earlier decisions.
 *   2. SORT     for each new record, the Claude CLI suggests a sink (see gapRecord.ts).
 *   3. REPORT   write feedback/gap-report.md for a person to review.
 *
 * A record that already has a `sink` (from an earlier run or set by hand) is
 * left as it is. Both files are committed to a PUBLIC repository: review them
 * for names and client details before committing.
 *
 *   npm run feedback:sort
 *   npm run feedback:sort -- --no-llm      # merge and report only
 */

import { readdir, readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { WIKI_ROOT } from "../config.js";
import { readFileSafe, writeFileEnsured } from "../util/files.js";
import { info, warn } from "../util/log.js";
import { generate } from "../util/llm.js";
import type { GapRecord, GapSink } from "./gapRecord.js";
import { MCP_FIELD_GAPS_DIR } from "./collect.js";

const FEEDBACK_DIR = resolve(WIKI_ROOT, "feedback");
const LEDGER_PATH = resolve(FEEDBACK_DIR, "gap-records.json");
const REPORT_PATH = resolve(FEEDBACK_DIR, "gap-report.md");
const DOCS_EPIC = process.env.DOCS_EPIC || "Documentation";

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

async function collectFieldGaps(): Promise<GapRecord[]> {
  let files: string[];
  try {
    files = (await readdir(MCP_FIELD_GAPS_DIR)).filter((f) => f.endsWith(".json"));
  } catch {
    warn("Nothing collected yet — run `npm run feedback:collect` first.");
    return [];
  }
  const out: GapRecord[] = [];
  for (const f of files) {
    try {
      const doc = JSON.parse(await readFile(resolve(MCP_FIELD_GAPS_DIR, f), "utf8")) as { gaps?: GapRecord[] };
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

Each gap is a question that users of the OpenG2P knowledge server did not get a good answer to, with the reason and the RETRIEVAL TRACE (which wiki pages ranked, and which the model actually opened). Classify each gap into exactly one sink, using the trace as the main signal:

- "source-fix": the fact is absent from the wiki/docs — nothing relevant ranked, or no page covers the topic. Fix = author documentation. TARGET = the doc area that should carry it (e.g. "GitBook operator guide: registry search", or a repo path).
- "synthesis-fix": a relevant page WAS opened (fetched=opened) but the answer didn't use it, OR a page exists but frames the topic poorly. Fix = improve the synthesis prompt and regenerate. TARGET = the wiki slug to regenerate (pick from the trace).
- "ask-expert": the knowledge is practical (a field workaround, sizing experience, a deployment-specific procedure) and is likely in no source. Fix = ask an expert, then document it. TARGET = the doc area that should carry the answer.
- "not-a-gap": the answer was actually adequate; the report was a false alarm. TARGET = "".

Return ONLY a JSON array, no prose, no code fence:
[{"id":"<gap id>","sink":"source-fix|synthesis-fix|ask-expert|not-a-gap","target":"...","rationale":"one sentence"}]`;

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
const VALID_SINKS: GapSink[] = ["source-fix", "synthesis-fix", "ask-expert", "not-a-gap"];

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
      results = parseTriage(await generate({ system: TRIAGE_SYSTEM, user: triageUserPrompt(batch), label: "feedback:sort" }));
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
function writeReport(ledger: Map<string, GapRecord>): string {
  // Closed gaps stay in the ledger but leave the report.
  const all = [...ledger.values()].filter((g) => g.status !== "resolved" && g.status !== "not-applicable");
  const bySink = (s: GapSink | null) => all.filter((g) => g.sink === s).sort((a, b) => b.priority - a.priority);
  const L: string[] = [];
  L.push(`# Gap report`, "");
  const counts = all.reduce((a, g) => ((a[String(g.sink)] = (a[String(g.sink)] ?? 0) + 1), a), {} as Record<string, number>);
  L.push(
    `**${all.length} gaps** — ` +
      `🟥 ${counts["source-fix"] ?? 0} source-fix · 🟧 ${counts["synthesis-fix"] ?? 0} synthesis-fix · ` +
      `🟦 ${counts["ask-expert"] ?? 0} ask-expert · ⬜ ${counts["not-a-gap"] ?? 0} not-a-gap · ` +
      `❓ ${counts.null ?? 0} untriaged`,
    "",
  );

  const sourceFix = bySink("source-fix");
  L.push(`## Documentation to write or correct (source-fix)`, "");
  L.push(`Suggestions for a person to review. Larger ones may need a Jira story under the **${DOCS_EPIC}** epic; nothing is filed automatically.`, "");
  if (sourceFix.length === 0) {
    L.push(`_none_`, "");
  } else {
    for (const g of sourceFix) L.push(`- ${g.question}  ${g.target ? `→ _${g.target}_` : ""}`);
    L.push("");
  }

  // Synthesis fixes — cheap, no ticket.
  const synth = bySink("synthesis-fix");
  L.push(`## Synthesis fixes (no ticket — prompt tweak + regenerate)`, "");
  if (synth.length === 0) L.push(`_none_`, "");
  else for (const g of synth) L.push(`- **${g.target ?? "?"}** — ${g.question}  ${g.triage_rationale ? `(${g.triage_rationale})` : ""}`);
  L.push("");

  // Expert knowledge.
  const experts = bySink("ask-expert");
  L.push(`## Ask an expert, then document (practical knowledge)`, "");
  if (experts.length === 0) L.push(`_none_`, "");
  else for (const g of experts) L.push(`- ${g.question}  ${g.target ? `→ _${g.target}_` : ""}`);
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
export async function feedbackSort(): Promise<void> {
  const ledger = await loadLedger();
  const before = ledger.size;
  const field = await collectFieldGaps();
  const f = merge(ledger, field);
  info(`collect: ${field.length} gap(s) — ${f.added} new, ${f.refreshed} refreshed (list ${before}→${ledger.size}).`);

  if (process.argv.includes("--no-llm")) info("sort: skipped (--no-llm).");
  else await triage(ledger);

  const arr = [...ledger.values()].sort((a, b) => b.priority - a.priority);
  await writeFileEnsured(LEDGER_PATH, JSON.stringify(arr, null, 2) + "\n");
  await writeFileEnsured(REPORT_PATH, writeReport(ledger));
  info(`wrote ${arr.length} record(s) → ${LEDGER_PATH}`);
  info(`wrote report → ${REPORT_PATH}`);
}
