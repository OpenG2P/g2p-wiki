/**
 * `wiki usage` — summarise tools/logs/llm-usage.jsonl.
 *
 * Shows, per run and per kind of call (source / entity / cross / ...), how
 * many `claude` calls were made, the tokens they moved, and the API-equivalent
 * cost the CLI reported. On a subscription nothing is billed per call; the
 * dollar figure is what the same run would cost on the paid API at list
 * price, which is the number to budget with if synthesis moves to an API key.
 *
 *   wiki usage            last 5 runs + per-kind breakdown of the latest run
 *   wiki usage --runs N   last N runs
 *   wiki usage --run ID   breakdown of one run
 */
import { readFile } from "node:fs/promises";
import { relative } from "node:path";
import { WIKI_ROOT } from "./config.js";
import { USAGE_LOG_PATH } from "./util/llm.js";

interface Rec {
  ts: string;
  run: string;
  label: string;
  model: string;
  input_tokens: number;
  output_tokens: number;
  cache_read_tokens: number;
  cache_write_tokens: number;
  api_equiv_usd: number;
  duration_ms: number;
}

interface Agg {
  calls: number;
  input: number;
  output: number;
  cacheRead: number;
  cacheWrite: number;
  usd: number;
}

const empty = (): Agg => ({ calls: 0, input: 0, output: 0, cacheRead: 0, cacheWrite: 0, usd: 0 });

function add(a: Agg, r: Rec): void {
  a.calls++;
  a.input += r.input_tokens;
  a.output += r.output_tokens;
  a.cacheRead += r.cache_read_tokens;
  a.cacheWrite += r.cache_write_tokens;
  a.usd += r.api_equiv_usd;
}

const kindOf = (label: string): string => label.split(":")[0] || label;
const k = (n: number): string => (n >= 1e6 ? `${(n / 1e6).toFixed(2)}M` : n >= 1e3 ? `${(n / 1e3).toFixed(1)}K` : String(n));
const usd = (n: number): string => `$${n.toFixed(2)}`;

function row(name: string, a: Agg): string {
  const inTotal = a.input + a.cacheRead + a.cacheWrite;
  return [
    name.padEnd(24),
    String(a.calls).padStart(6),
    k(inTotal).padStart(9),
    k(a.output).padStart(9),
    usd(a.usd).padStart(10),
    (a.calls ? usd(a.usd / a.calls) : "-").padStart(10),
  ].join("  ");
}

const HEADER = ["".padEnd(24), "calls".padStart(6), "input".padStart(9), "output".padStart(9), "API-equiv".padStart(10), "per call".padStart(10)].join("  ");

export async function summariseUsage(args: string[]): Promise<void> {
  let text: string;
  try {
    text = await readFile(USAGE_LOG_PATH, "utf8");
  } catch {
    console.log(`No usage log yet at ${relative(WIKI_ROOT, USAGE_LOG_PATH)} — run a synthesis first.`);
    return;
  }
  const recs: Rec[] = text
    .split("\n")
    .filter((l) => l.trim())
    .flatMap((l) => {
      try {
        return [JSON.parse(l) as Rec];
      } catch {
        return [];
      }
    });
  if (recs.length === 0) {
    console.log("Usage log is empty.");
    return;
  }

  const byRun = new Map<string, Rec[]>();
  for (const r of recs) byRun.set(r.run, [...(byRun.get(r.run) ?? []), r]);
  const runIds = [...byRun.keys()].sort();

  const flag = (name: string): string | undefined => {
    const i = args.indexOf(name);
    return i >= 0 ? args[i + 1] : undefined;
  };
  const nRuns = Number(flag("--runs") ?? 5);
  const oneRun = flag("--run");

  if (!oneRun) {
    console.log("Runs (one per `wiki` process; input = fresh + cache read + cache write):\n");
    console.log(HEADER.replace("".padEnd(24), "run".padEnd(24)));
    for (const id of runIds.slice(-nRuns)) {
      const a = empty();
      for (const r of byRun.get(id)!) add(a, r);
      console.log(row(id, a));
    }
    console.log("");
  }

  const target = oneRun ?? runIds[runIds.length - 1];
  const runRecs = byRun.get(target);
  if (!runRecs) {
    console.log(`No run with id ${target}.`);
    return;
  }
  const byKind = new Map<string, Agg>();
  const total = empty();
  for (const r of runRecs) {
    const a = byKind.get(kindOf(r.label)) ?? empty();
    add(a, r);
    byKind.set(kindOf(r.label), a);
    add(total, r);
  }
  console.log(`Run ${target} by kind (model: ${[...new Set(runRecs.map((r) => r.model))].join(", ")}):\n`);
  console.log(HEADER);
  for (const [kind, a] of [...byKind.entries()].sort((x, y) => y[1].usd - x[1].usd)) console.log(row(kind, a));
  console.log(row("TOTAL", total));
  console.log(
    "\nAPI-equiv = what the CLI reports at API list price. On a Claude subscription it is not billed;\n" +
      "it is the budget figure if synthesis moves to an API key.",
  );
}
