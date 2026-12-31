/**
 * `wiki feedback collect` — list the problems in real MCP usage, for `feedback:sort`.
 *
 *   npm run feedback:collect            # writes mcp-server/data/field-gaps/mcp.json
 *   npm run feedback:collect -- --dry   # print what would be written
 *
 * Reads the MCP server's logs from MCP_DATA_DIR (default mcp-server/data; for a
 * deployed server, point it at a copy of the pod's /data):
 *   1. submit_feedback   mcp-feedback.jsonl: not_helpful or note, category "content"
 *   2. report_gap        mcp-gaps.jsonl
 *   3. search struggles  mcp-calls.jsonl: weak searches and chains of rephrased ones
 *
 * Feedback with category "tooling" (wrong citation, broken link, irrelevant
 * result) is a problem in the server's output, not a wiki gap: it is written to
 * mcp-tooling-issues.md instead.
 *
 * `npm run feedback:sort` reads the output. Record ids are stable hashes of the
 * question, so re-running keeps earlier decisions.
 *
 * PRIVACY: free text from real users can carry client details. scrub() removes
 * emails, phone numbers, long digit IDs and URLs with query strings, but not
 * names or organisations. Review the output before it leaves the machine.
 * `feedback:sort` copies these records into the public repository, so search
 * struggles carry only the search words, never the user's full question.
 */

import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { WIKI_ROOT } from "../config.js";
import { writeFileEnsured } from "../util/files.js";
import { type GapRecord, type GapSource, type Persona, type RetrievalHit, gapPriority } from "./gapRecord.js";

const DATA_DIR = resolve(process.env.MCP_DATA_DIR || resolve(WIKI_ROOT, "mcp-server", "data"));
export const MCP_FIELD_GAPS_DIR = resolve(WIKI_ROOT, "mcp-server", "data", "field-gaps");
const OUT = resolve(MCP_FIELD_GAPS_DIR, "mcp.json");
export const MCP_CALLS = resolve(DATA_DIR, "mcp-calls.jsonl");
const MCP_GAPS = resolve(DATA_DIR, "mcp-gaps.jsonl");
const MCP_FEEDBACK = resolve(DATA_DIR, "mcp-feedback.jsonl");
const TOOLING_OUT = resolve(WIKI_ROOT, "mcp-server", "data", "mcp-tooling-issues.md");

/** A search whose best hit scores below this was not served by keyword search
 *  at all (fused rank score; ~0.033 = both retrievers agree on #1, ~0.016-0.02
 *  = semantic-only). Tuned on the 2026-12-20 wiki; revisit if retrieval changes. */
export const WEAK_TOP_SCORE = Number(process.env.STRUGGLE_WEAK_SCORE ?? 0.025);
/** Rephrase chain: ≥ N searches by one user, each ≤ GAP_MS after the last,
 *  with overlapping wording (Jaccard ≥ SIMILAR). Workflow runs fire many
 *  unrelated searches, so similarity — not count — is the struggle signal. */
const CHAIN_MIN = Number(process.env.STRUGGLE_CHAIN_MIN ?? 3);
const CHAIN_GAP_MS = 3 * 60 * 1000;
const SIMILAR = 0.3;

// ── helpers ────────────────────────────────────────────────────────────────

export function scrub(s: string): string {
  return s
    .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, "[email]")
    .replace(/https?:\/\/\S+\?\S+/g, "[url]")
    .replace(/\+?\d[\d\s().-]{8,}\d/g, "[number]");
}

const norm = (q: string) => q.toLowerCase().replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
const tokens = (q: string) => new Set(norm(q).split(" ").filter((t) => t.length > 2));
function jaccard(a: Set<string>, b: Set<string>): number {
  const inter = [...a].filter((x) => b.has(x)).length;
  return inter / Math.max(1, a.size + b.size - inter);
}
const idFor = (source: GapSource, key: string) => `${source}-${createHash("sha1").update(norm(key)).digest("hex").slice(0, 10)}`;
const today = () => new Date().toISOString().slice(0, 10);

/** Oldest first: the copied log combines one file per server pod, so lines are not in order. */
export async function readJsonl<T extends { ts: string }>(path: string): Promise<T[] | null> {
  try {
    return (await readFile(path, "utf8"))
      .split("\n")
      .filter((l) => l.trim())
      .flatMap((l) => {
        try {
          return [JSON.parse(l) as T];
        } catch {
          return [];
        }
      })
      .sort((a, b) => String(a.ts).localeCompare(String(b.ts)));
  } catch {
    return null;
  }
}

function record(p: {
  source: GapSource;
  key: string;
  title: string;
  question: string;
  surfaced: string;
  persona?: Persona | null;
  answer?: string;
  trace?: RetrievalHit[];
  candidates?: string[];
  model?: string | null;
  weight: number;
  deficit: number;
  thumbsDown?: number;
  thumbsUp?: number;
  criticReason?: string;
}): GapRecord {
  const demand = { count: 1, thumbs_up: p.thumbsUp ?? 0, thumbs_down: p.thumbsDown ?? 0 };
  return {
    id: idFor(p.source, p.key),
    title: scrub(p.title).slice(0, 200),
    question: scrub(p.question).slice(0, 1000),
    source: p.source,
    persona: p.persona ?? null,
    surfaced: p.surfaced,
    demand,
    retrieval_trace: p.trace ?? [],
    answer_excerpt: scrub(p.answer ?? "").slice(0, 800),
    critic: p.criticReason ? { verdict: p.deficit >= 3 ? "failed" : "partial", reason: scrub(p.criticReason).slice(0, 600) } : null,
    model: p.model ?? null,
    candidate_pages: p.candidates ?? [],
    sink: null,
    target: null,
    priority: gapPriority(p.weight, p.deficit, demand),
    status: "open",
    jira: null,
    resolved_by: null,
  };
}

// ── 1. MCP submit_feedback ──────────────────────────────────────────────────

interface McpFeedback {
  ts: string;
  client: string;
  tenant?: string;
  origin?: "user" | "agent"; // absent on entries logged before the field existed → user
  category?: "content" | "tooling"; // absent → content
  rating: "helpful" | "not_helpful" | "note";
  question: string;
  answer_summary: string;
  comment: string;
  slugs_used?: string[];
  persona?: Persona;
}

async function fromMcpFeedback(): Promise<{ gaps: GapRecord[]; note: string }> {
  const rows = await readJsonl<McpFeedback>(MCP_FEEDBACK);
  if (!rows) return { gaps: [], note: "none yet" };
  const content = rows.filter((r) => (r.category ?? "content") === "content");
  const useful = content.filter((r) => r.rating !== "helpful");
  const gaps = useful.map((r) =>
    record({
      source: "feedback",
      key: `mcp-${r.ts}-${r.question}`,
      title: r.comment,
      question: r.question,
      surfaced: `${r.ts.slice(0, 10)}, MCP ${r.origin ?? "user"} feedback via ${r.client} (${r.rating === "not_helpful" ? "👎" : "note"})`,
      persona: r.persona ?? null,
      answer: r.answer_summary,
      trace: (r.slugs_used ?? []).map((slug) => ({ slug, score: 0, fetched: true })),
      candidates: r.slugs_used ?? [],
      model: r.client,
      weight: 4,
      deficit: r.rating === "not_helpful" ? 3 : 1,
      thumbsDown: r.rating === "not_helpful" ? 1 : 0,
      criticReason: r.comment,
    }),
  );
  return {
    gaps,
    note: `${content.length} content: ${useful.length} 👎/notes, ${content.length - useful.length} 👍 (${rows.length - content.length} tooling, listed separately)`,
  };
}

/** Tooling feedback → a checklist for the MCP server's maintainers (not triage). */
async function writeToolingIssues(dry: boolean): Promise<string> {
  const rows = ((await readJsonl<McpFeedback>(MCP_FEEDBACK)) ?? []).filter((r) => r.category === "tooling");
  if (rows.length === 0) return "none";
  const lines = [
    "# MCP server — tooling issues",
    "",
    `Generated ${new Date().toISOString().slice(0, 16)}Z by \`npm run feedback:collect\` from mcp-feedback.jsonl (category = tooling).`,
    "Problems in the server's own output — citations, links, result relevance — not wiki content. Fix in mcp-server/src/.",
    "",
    ...rows
      .sort((a, b) => b.ts.localeCompare(a.ts))
      .map(
        (r) =>
          `- [ ] **${r.ts.slice(0, 16)}** · ${r.origin ?? "user"} via ${r.client}${r.tenant && r.tenant !== "public" ? ` (${r.tenant})` : ""}\n` +
          `  - **Issue:** ${scrub(r.comment)}\n` +
          `  - **Seen in:** ${scrub(r.answer_summary)}${r.slugs_used?.length ? ` — pages: ${r.slugs_used.join(", ")}` : ""}`,
      ),
    "",
  ];
  if (!dry) await writeFileEnsured(TOOLING_OUT, lines.join("\n"));
  return `${rows.length} → ${dry ? "(dry run)" : TOOLING_OUT}`;
}

// ── 2. MCP report_gap ───────────────────────────────────────────────────────

interface McpGap {
  ts: string;
  client: string;
  topic: string;
  user_question: string;
  what_wiki_says: string;
  what_would_help: string;
}

async function fromMcpGapReports(): Promise<{ gaps: GapRecord[]; note: string }> {
  const rows = await readJsonl<McpGap>(MCP_GAPS);
  if (!rows) return { gaps: [], note: "none yet" };
  const gaps = rows.map((r) =>
    record({
      source: "agent-report",
      key: r.topic,
      title: r.topic,
      question: r.user_question,
      surfaced: `${r.ts.slice(0, 10)}, report_gap via ${r.client}`,
      answer: `Wiki says: ${r.what_wiki_says}`,
      model: r.client,
      weight: 3,
      deficit: 3,
      criticReason: `Would help: ${r.what_would_help}`,
    }),
  );
  return { gaps, note: `${rows.length} reports` };
}

// ── 3. MCP search struggles ─────────────────────────────────────────────────

export interface McpCall {
  ts: string;
  client: string;
  tenant?: string;
  user?: string | null; // code for one user; absent before 2026-12-31
  tool: string;
  question?: string | null; // as passed by the AI tool; absent before 2026-12-31
  args: { query?: string; pattern?: string; name?: string };
  top_score?: number;
  hits?: number;
  top_slug?: string;
}

async function fromStruggles(): Promise<{ gaps: GapRecord[]; note: string }> {
  const calls = await readJsonl<McpCall>(MCP_CALLS);
  if (!calls) return { gaps: [], note: "no call log" };
  const searches = calls.filter((c) => c.tool === "wiki_search" && c.args?.query && c.top_score !== undefined);
  const gaps: GapRecord[] = [];

  // (a) single weak searches
  const weak = searches.filter((c) => (c.hits ?? 0) === 0 || (c.top_score ?? 0) < WEAK_TOP_SCORE);
  for (const c of weak) {
    gaps.push(
      record({
        source: "retrieval-struggle",
        key: c.args.query!,
        title: `Weak wiki search: "${c.args.query}"`,
        question: c.args.query!,
        surfaced: `${c.ts.slice(0, 10)}, MCP search via ${c.client} (top score ${(c.top_score ?? 0).toFixed(4)}, ${c.hits ?? 0} hits)`,
        trace: c.top_slug ? [{ slug: c.top_slug, score: c.top_score ?? 0, fetched: false }] : [],
        model: c.client,
        weight: 2,
        deficit: 1,
        criticReason: "No keyword match in the wiki; only semantic neighbours, if anything.",
      }),
    );
  }

  // (b) rephrase chains, per user (per AI tool where the log has no user code)
  const byUser = new Map<string, McpCall[]>();
  for (const c of searches) byUser.set(c.user ?? c.client, [...(byUser.get(c.user ?? c.client) ?? []), c]);
  let chains = 0;
  for (const list of byUser.values()) {
    list.sort((a, b) => a.ts.localeCompare(b.ts));
    let chain: McpCall[] = [];
    const flush = () => {
      if (chain.length >= CHAIN_MIN) {
        chains++;
        const qs = chain.map((c) => c.args.query!);
        gaps.push(
          record({
            source: "retrieval-struggle",
            key: qs[0],
            title: `Rephrased ${chain.length}× without settling: "${qs[0]}"`,
            question: qs.join(" → "),
            surfaced: `${chain[0].ts.slice(0, 10)}, MCP search chain via ${chain[0].client}`,
            trace: chain.filter((c) => c.top_slug).map((c) => ({ slug: c.top_slug!, score: c.top_score ?? 0, fetched: false })),
            model: chain[0].client,
            weight: 2,
            deficit: 1,
            criticReason: "The tool kept rephrasing the same search — likely the answer is missing or hard to find.",
          }),
        );
      }
    };
    for (const c of list) {
      const prev = chain[chain.length - 1];
      const close = prev && Date.parse(c.ts) - Date.parse(prev.ts) <= CHAIN_GAP_MS;
      const similar = prev && jaccard(tokens(prev.args.query!), tokens(c.args.query!)) >= SIMILAR;
      if (close && similar) chain.push(c);
      else {
        flush();
        chain = [c];
      }
    }
    flush();
  }
  return { gaps, note: `${searches.length} scored searches → ${weak.length} weak, ${chains} rephrase chains` };
}

// ── main ───────────────────────────────────────────────────────────────────

export async function feedbackCollect(): Promise<void> {
  const dry = process.argv.includes("--dry");
  const parts = {
    "MCP feedback": await fromMcpFeedback(),
    "MCP gap reports": await fromMcpGapReports(),
    "MCP search struggles": await fromStruggles(),
  };
  // Merge duplicates (same id → add up demand, keep the higher priority).
  const merged = new Map<string, GapRecord>();
  for (const { gaps } of Object.values(parts)) {
    for (const g of gaps) {
      const prev = merged.get(g.id);
      if (!prev) merged.set(g.id, g);
      else {
        prev.demand.count += g.demand.count;
        prev.demand.thumbs_down += g.demand.thumbs_down;
        prev.demand.thumbs_up += g.demand.thumbs_up;
        prev.priority = Math.max(prev.priority, g.priority);
      }
    }
  }
  const gaps = [...merged.values()].sort((a, b) => b.priority - a.priority);
  const tooling = await writeToolingIssues(dry);

  for (const [name, { gaps: g, note }] of Object.entries(parts)) console.error(`  ${name.padEnd(22)} ${String(g.length).padStart(3)} gap(s)  — ${note}`);
  console.error(`  ${"TOTAL (deduplicated)".padEnd(22)} ${String(gaps.length).padStart(3)}`);
  console.error(`  ${"tooling issues".padEnd(22)}       — ${tooling}`);

  if (dry) {
    for (const g of gaps) console.log(`${g.priority.toFixed(2).padStart(6)}  ${g.source.padEnd(19)} ${g.title.slice(0, 110)}`);
    return;
  }
  await writeFileEnsured(OUT, `${JSON.stringify({ generated: new Date().toISOString(), surfaced: today(), gaps }, null, 2)}\n`);
  console.error(`\nWrote ${gaps.length} gap record(s) → ${OUT}\nNext: in g2p-wiki/tools, \`npm run feedback:sort\` (suggests a fix for each).`);
}
