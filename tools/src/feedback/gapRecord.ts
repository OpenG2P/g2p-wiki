/**
 * GapRecord — one thing that users needed and the wiki did not deliver well.
 *
 * `feedback:collect` writes them from the MCP server's logs, and
 * `feedback:sort` assigns each one the fix ("sink") that would close it:
 *
 *   - source-fix     the fact is in no document or code, or is wrong there
 *   - synthesis-fix  the source has it, but the wiki page misses or misframes it
 *   - ask-expert     practical knowledge written nowhere: ask, then document it
 *   - not-a-gap      false alarm
 */

/**
 * feedback           a user rated or commented on an answer (submit_feedback)
 * agent-report       an AI tool said the wiki lacked an answer (report_gap)
 * retrieval-struggle searches the wiki could not serve (weak top score, or a chain of rephrasings)
 */
export type GapSource = "feedback" | "agent-report" | "retrieval-struggle";

/** The four audiences the KB serves. Null = not known. */
export type Persona = "evaluator" | "developer" | "implementer" | "operator";

export type GapSink = "source-fix" | "synthesis-fix" | "ask-expert" | "not-a-gap";

export type GapStatus = "open" | "triaged" | "in-progress" | "resolved" | "not-applicable";

/** How well the question was answered. */
export type CriticVerdict = "answered" | "partial" | "failed";

/** One page the AI tool retrieved (or opened) while answering. The diagnostic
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
  surfaced: string;           // "YYYY-MM-DD, submit_feedback via ..."
  demand: Demand;

  // ── evidence ───────────────────────────────────────────────
  retrieval_trace: RetrievalHit[];
  answer_excerpt: string;     // the weak answer being critiqued
  critic: Critic | null;
  model: string | null;       // model that produced the weak answer

  // ── where coverage is expected to live ─────────────────────
  candidate_pages: string[];  // wiki slugs that should cover this 

  // ── triage → sink ──────────────────────────────────────────
  sink: GapSink | null;       // null until triaged
  target: string | null;      // source-fix: gitbook path/repo · synthesis-fix: entity slug
  priority: number;           // weight × deficit × demand
  status: GapStatus;

  // ── committed work (source-fix only, after human-approved rollup) ──
  jira: { key: string; epic: string } | null;
  resolved_by: string | null; // wiki page / commit / PR that closed it

  // ── triage output (set by feedback:sort) ──
  triage_rationale?: string; // one-line why this sink was chosen
}

/**
 * Priority score shared by every producer so the ledger ranks uniformly.
 * deficit: gap=3, partial=1, covered=0.
 * demand is log-damped so one loud question can't dominate a structurally
 * important-but-rarely-asked gap.
 */
export function gapPriority(weight: number, deficit: number, demand: Demand): number {
  const asked = Math.max(demand.count, demand.thumbs_down);
  const demandFactor = 1 + Math.log2(1 + asked);
  return Number((weight * deficit * demandFactor).toFixed(2));
}
