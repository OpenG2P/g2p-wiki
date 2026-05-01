import { spawn } from "node:child_process";
import { CLAUDE_MODEL } from "../config.js";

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
  const args = [
    "-p",
    "--model",
    CLAUDE_MODEL,
    "--append-system-prompt",
    opts.system,
    "--output-format",
    "json",
  ];

  // Strip API-key env vars from the subprocess so the CLI always falls through
  // to subscription (OAuth) auth. A stale ANTHROPIC_API_KEY in the user's .env
  // or shell would otherwise be picked up and cause 401s.
  const childEnv = { ...process.env };
  delete childEnv.ANTHROPIC_API_KEY;
  delete childEnv.ANTHROPIC_AUTH_TOKEN;

  return await new Promise<string>((resolve, reject) => {
    const child = spawn("claude", args, {
      stdio: ["pipe", "pipe", "pipe"],
      env: childEnv,
    });

    let stdout = "";
    let stderr = "";

    child.stdout.setEncoding("utf8");
    child.stderr.setEncoding("utf8");
    child.stdout.on("data", (chunk: string) => (stdout += chunk));
    child.stderr.on("data", (chunk: string) => (stderr += chunk));

    child.on("error", (e) => reject(e));
    child.on("close", (code) => {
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
