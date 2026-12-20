/**
 * GapRecord — the shared object every gap producer emits.
 *
 * A "gap" is one fact the KB failed to deliver well. Four producers emit it,
 * each filling the subset of fields it knows:
 *
 *   - feedback          (advisor: a user 👎'd or noted an answer) — exported from Postgres
 *   - query-frequency   (advisor: a question asked a lot)         — exported from Postgres
 *   - persona-elicitation (this engine: an AI persona flunked a question against the
 *                          REAL advisor retrieval+answer path)
 *   - taxonomy-scan     (this engine: scan.ts's coverage ledger)  — the existing
 *                        LedgerEntry is this producer's subset of GapRecord
 *
 * Every record routes to exactly one durable SINK during triage. Nothing of
 * value lives permanently in a gap record — it is transient triage state. The
 * knowledge always lands in one of:
 *
 *   - source-fix     the fact is in no doc/code — fix GitBook/code; the wiki
 *                    re-derives it on next synthesis (highest value; the only
 *                    sink that earns a Jira, under the Documentation epic)
 *   - synthesis-fix  the fact IS in source but the lens surfaced it badly —
 *                    tweak the synthesis prompt + re-synthesise one entity
 *                    (cheap; no ticket)
 *   - lesson         genuinely new field knowledge in no source — capture in
 *                    lessons/proposed/ → admin promotes (no ticket)
 *   - not-a-gap      false alarm
 *
 * The taxonomy's `tacit_likely: true` is the scan producer's a-priori guess at
 * sink=lesson (docs can't close it); triage confirms or overrides.
 */

/**
 * feedback           a user rated / annotated an answer (advisor chat 👍👎, or MCP submit_feedback)
 * query-frequency    a question asked a lot
 * persona-elicitation an AI persona flunked a bank question against the real advisor path
 * taxonomy-scan      static coverage scan
 * agent-report       an external AI tool, via the MCP server's report_gap, said the wiki lacked an answer
 * retrieval-struggle MCP searches the wiki could not serve (weak top score, or a chain of rephrasings)
 */
export type GapSource =
  | "feedback"
  | "query-frequency"
  | "persona-elicitation"
  | "taxonomy-scan"
  | "agent-report"
  | "retrieval-struggle";

/** The four audiences the KB serves. Null = audience-agnostic (e.g. taxonomy-scan). */
export type Persona = "evaluator" | "developer" | "implementer" | "operator";

export type GapSink = "source-fix" | "synthesis-fix" | "lesson" | "not-a-gap";

export type GapStatus = "open" | "triaged" | "in-progress" | "resolved" | "not-applicable";

/** The advisor's self-critique of its own answer to the gap question. */
export type CriticVerdict = "answered" | "partial" | "failed";

/** One page the advisor retrieved (or opened) while answering. The diagnostic
 * that separates a retrieval-miss (page never ranked) from a synthesis-miss
 * (page fetched but its content not used) — the SPAR entity-spar case. */
export interface RetrievalHit {
  slug: string;
  score: number;      // ranker score at retrieval time
  fetched: boolean;   // did the model open the full page (wiki_get_page), or just see the excerpt?
}

export interface Critic {
  verdict: CriticVerdict;
  reason: string;     // what was missing / why partial or failed
}

/** Demand aggregated across duplicate or near-duplicate questions. Drives
 * prioritisation across all sinks; a high count on a source-fix is the signal
 * to roll it into a Documentation Jira. */
export interface Demand {
  count: number;
  thumbs_up: number;
  thumbs_down: number;
}

export interface GapRecord {
  id: string;                 // stable kebab id
  title: string;              // one-line summary of the gap
  question: string;           // the actual question that exposed it

  // ── discovery ──────────────────────────────────────────────
  source: GapSource;
  persona: Persona | null;    // whose need went unmet
  surfaced: string;           // "YYYY-MM-DD, during a chat query about ..."
  demand: Demand;

  // ── evidence: what the advisor had when it answered ────────
  // (empty for taxonomy-scan, which is static coverage, not a live answer)
  retrieval_trace: RetrievalHit[];
  answer_excerpt: string;     // the weak answer being critiqued
  critic: Critic | null;
  model: string | null;       // model that produced the weak answer

  // ── where coverage is expected to live ─────────────────────
  candidate_pages: string[];  // wiki slugs that should cover this (from scan / persona expectations)

  // ── triage → sink ──────────────────────────────────────────
  sink: GapSink | null;       // null until triaged
  target: string | null;      // source-fix: gitbook path/repo · synthesis-fix: entity slug · lesson: draft path
  priority: number;           // weight × deficit × demand
  status: GapStatus;

  // ── committed work (source-fix only, after human-approved rollup) ──
  jira: { key: string; epic: string } | null;
  resolved_by: string | null; // wiki page / commit / PR that closed it

  // ── triage output (set by `elicit triage`) ──
  triage_rationale?: string; // one-line why this sink was chosen
}

/**
 * Priority score shared by every producer so the ledger ranks uniformly.
 * deficit: gap=3, partial=1, covered=0 (mirrors scan.ts DEFICIT).
 * demand is log-damped so one loud question can't dominate a structurally
 * important-but-rarely-asked gap.
 */
export function gapPriority(weight: number, deficit: number, demand: Demand): number {
  const asked = Math.max(demand.count, demand.thumbs_down);
  const demandFactor = 1 + Math.log2(1 + asked);
  return Number((weight * deficit * demandFactor).toFixed(2));
}
