import { spawn } from "node:child_process";
import { appendFile, mkdir } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { CLAUDE_MODEL, WIKI_ROOT } from "../config.js";

/**
 * Per-call usage log (JSONL), one line per successful `claude` call. Lets us
 * see what a run actually consumed and what it WOULD cost on the paid API —
 * the CLI reports `total_cost_usd` at API list price even on a subscription.
 * Summarise with `npm run usage`. Path override: LLM_USAGE_LOG.
 */
export const USAGE_LOG_PATH = resolve(WIKI_ROOT, process.env.LLM_USAGE_LOG ?? "tools/logs/llm-usage.jsonl");
/**
 * Hard limit per `claude` call. A hung call (seen 2026-12-19: one cross batch
 * sat for 2.5h when its siblings took 8-10 min) otherwise blocks the whole run.
 * On timeout the child is killed and the call rejects like any other failure.
 */
const CLAUDE_TIMEOUT_MS = Number(process.env.CLAUDE_TIMEOUT_MS ?? 30 * 60 * 1000);

/** Lean invocation (see generate()). Default on; CLAUDE_LEAN=0 for agent mode. */
const CLAUDE_LEAN = process.env.CLAUDE_LEAN !== "0";

/** Groups every call made by one process into one "run" in the usage report. */
const RUN_ID = process.env.WIKI_RUN_ID ?? new Date().toISOString().replace(/\.\d+Z$/, "Z");

interface UsageRecord {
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

async function logUsage(rec: UsageRecord): Promise<void> {
  try {
    await mkdir(dirname(USAGE_LOG_PATH), { recursive: true });
    await appendFile(USAGE_LOG_PATH, `${JSON.stringify(rec)}\n`, "utf8");
  } catch {
    // Usage logging must never break synthesis.
  }
}

export interface SynthesiseOptions {
  system: string;
  user: string;
  /**
   * Note: maxTokens and temperature are not exposed by the `claude` CLI.
   * Kept in the type so call sites compile, but ignored by the CLI path.
   * If we ever switch back to the API SDK, these become live again.
   */
  maxTokens?: number;
  temperature?: number;
  /**
   * What this call is for, e.g. `source:gitbook/x.md`, `entity:pbms`, `cross`.
   * The part before the first `:` is the "kind" the usage report groups by.
   */
  label?: string;
}

interface ClaudeJsonResult {
  type?: string;
  result?: string;
  is_error?: boolean;
  subtype?: string;
  session_id?: string;
  total_cost_usd?: number;
  num_turns?: number;
  duration_ms?: number;
  usage?: {
    input_tokens?: number;
    output_tokens?: number;
    cache_read_input_tokens?: number;
    cache_creation_input_tokens?: number;
  };
  // CLI may include other fields; we only depend on the ones above.
}

/**
 * One-shot text generation via the local `claude` CLI.
 *
 * Uses the user's existing Claude Code subscription auth — no API key needed.
 * The user prompt is piped via stdin to avoid shell-arg length limits on
 * large inputs (entity synthesis can pass ~80k chars).
 */
export async function generate(opts: SynthesiseOptions): Promise<string> {
  const args = CLAUDE_LEAN
    ? [
        "-p",
        "--model",
        CLAUDE_MODEL,
        // REPLACE Claude Code's own agent prompt instead of appending to it,
        // and switch off everything an agent session loads but a pure
        // text-in/text-out synthesis call never uses: tool definitions, MCP
        // servers, skills, and settings sources (which also stops CLAUDE.md
        // and memory auto-discovery — our system prompt already embeds the
        // wiki's CLAUDE.md, so it was being sent twice). Measured 2026-12-19:
        // per-call overhead 37,224 → 830 tokens. CLAUDE_LEAN=0 restores the
        // old agent-mode invocation.
        "--system-prompt",
        opts.system,
        "--tools",
        "",
        "--strict-mcp-config",
        "--disable-slash-commands",
        "--setting-sources",
        "",
        "--no-session-persistence",
        "--output-format",
        "json",
      ]
    : ["-p", "--model", CLAUDE_MODEL, "--append-system-prompt", opts.system, "--output-format", "json"];

  // Strip API-key env vars from the subprocess so the CLI always falls through
  // to subscription (OAuth) auth. A stale ANTHROPIC_API_KEY in the user's .env
  // or shell would otherwise be picked up and cause 401s.
  const childEnv = { ...process.env };
  delete childEnv.ANTHROPIC_API_KEY;
  delete childEnv.ANTHROPIC_AUTH_TOKEN;

  const started = Date.now();
  return await new Promise<string>((resolve, reject) => {
    const child = spawn("claude", args, {
      stdio: ["pipe", "pipe", "pipe"],
      env: childEnv,
    });

    let stdout = "";
    let stderr = "";
    let timedOut = false;
    const timer = setTimeout(() => {
      timedOut = true;
      child.kill("SIGTERM");
      setTimeout(() => child.kill("SIGKILL"), 5000).unref();
    }, CLAUDE_TIMEOUT_MS);

    child.stdout.setEncoding("utf8");
    child.stderr.setEncoding("utf8");
    child.stdout.on("data", (chunk: string) => (stdout += chunk));
    child.stderr.on("data", (chunk: string) => (stderr += chunk));

    child.on("error", (e) => {
      clearTimeout(timer);
      reject(e);
    });
    child.on("close", (code) => {
      clearTimeout(timer);
      if (timedOut) {
        reject(new Error(`claude CLI timed out after ${Math.round(CLAUDE_TIMEOUT_MS / 60000)} min (CLAUDE_TIMEOUT_MS).`));
        return;
      }
      if (code !== 0) {
        reject(
          new Error(
            `claude CLI exited with code ${code}.\nstderr: ${stderr.trim()}\nstdout: ${stdout.slice(0, 500)}`,
          ),
        );
        return;
      }

      let parsed: ClaudeJsonResult;
      try {
        parsed = JSON.parse(stdout);
      } catch {
        reject(
          new Error(
            `Failed to parse claude CLI output as JSON.\nstdout: ${stdout.slice(0, 500)}\nstderr: ${stderr.slice(0, 500)}`,
          ),
        );
        return;
      }

      if (parsed.is_error) {
        reject(new Error(`claude CLI returned error result: ${JSON.stringify(parsed).slice(0, 500)}`));
        return;
      }

      const u = parsed.usage ?? {};
      void logUsage({
        ts: new Date().toISOString(),
        run: RUN_ID,
        label: opts.label ?? "unlabelled",
        model: CLAUDE_LEAN ? CLAUDE_MODEL : `${CLAUDE_MODEL} (agent-mode)`,
        input_tokens: u.input_tokens ?? 0,
        output_tokens: u.output_tokens ?? 0,
        cache_read_tokens: u.cache_read_input_tokens ?? 0,
        cache_write_tokens: u.cache_creation_input_tokens ?? 0,
        api_equiv_usd: parsed.total_cost_usd ?? 0,
        duration_ms: parsed.duration_ms ?? Date.now() - started,
      });
      resolve(parsed.result ?? "");
    });

    child.stdin.write(opts.user);
    child.stdin.end();
  });
}

/**
 * Defensive cleanup of LLM output before parsing as a wiki page.
 *
 * Two things can go wrong even with strict prompting:
 *  1. The model wraps the output in ``` fences.
 *  2. The model emits a freeform preamble before the frontmatter.
 *
 * We strip both. Frontmatter must start at line 1 for gray-matter to
 * parse it; everything before the first `---` line is preamble we drop.
 */
export function stripFences(text: string): string {
  let t = text.trim();

  // Strip ``` fences.
  const fenceRe = /^```(?:markdown|md)?\n([\s\S]*)\n```$/;
  const fenceMatch = t.match(fenceRe);
  if (fenceMatch) t = fenceMatch[1].trim();

  // Strip any preamble before the first `---` frontmatter marker.
  const lines = t.split("\n");
  const fmStart = lines.findIndex((l) => l.trim() === "---");
  if (fmStart > 0) {
    t = lines.slice(fmStart).join("\n");
  }

  return t;
}
