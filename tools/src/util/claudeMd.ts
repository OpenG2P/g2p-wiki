import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { WIKI_ROOT } from "../config.js";

let cached: string | null = null;

/**
 * Returns the contents of the wiki's CLAUDE.md, cached after the first read.
 *
 * CLAUDE.md is the authoritative schema and operating contract for the wiki.
 * Synthesis passes inject it into every system prompt so the model always
 * works against the current spec — there is no schema duplicated in
 * synthesis code.
 *
 * `<!-- tools-only -->` blocks describe steps the scripts do without an LLM.
 * They are left out: the prompt is part of the pages' input hashes, so a note
 * about tooling would otherwise regenerate every entity page.
 */
export async function getClaudeMd(): Promise<string> {
  if (cached === null) {
    const text = await readFile(resolve(WIKI_ROOT, "CLAUDE.md"), "utf8");
    cached = text.replace(/^<!-- tools-only -->\n[\s\S]*?^<!-- \/tools-only -->\n/gm, "");
  }
  return cached;
}

/**
 * Builds a system prompt of the form:
 *
 *   <pass-specific directive>
 *
 *   The authoritative schema follows. Read it carefully and follow it exactly.
 *
 *   ================ CLAUDE.md ================
 *   <full contents>
 *   ============================================
 *
 * Per-pass directives stay short — they tell the model which page type to
 * produce and what input to expect. The schema lives once, in CLAUDE.md.
 */
export async function buildSystemPrompt(passDirective: string): Promise<string> {
  const schema = await getClaudeMd();
  return [
    passDirective.trim(),
    "",
    "The authoritative schema and operating contract for the wiki follow. Read it carefully and follow it exactly. Do not invent fields, sections, or conventions not present in it.",
    "",
    "================ CLAUDE.md ================",
    schema,
    "============================================",
  ].join("\n");
}
