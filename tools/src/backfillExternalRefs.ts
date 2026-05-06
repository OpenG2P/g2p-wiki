/**
 * Backfill `external_refs` on every source page that has identifiable
 * external system references in its raw input.
 *
 * Like backfill-source-urls, this is a deterministic post-processor — no
 * LLM calls. It walks every wiki page that has a `sources:` entry, reads
 * the raw input file, scans for known external URL patterns, and stamps
 * the result into frontmatter.
 *
 * Idempotent. Pages whose computed refs match what's on disk are not
 * rewritten.
 */

import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import matter from "gray-matter";
import { RAW_DIR, WIKI_DIR } from "./config.js";
import { walk, writeFileEnsured } from "./util/files.js";
import { info, warn } from "./util/log.js";
import { extractExternalRefs, type ExternalRef } from "./util/externalRefs.js";

function refsEqual(a: unknown, b: ExternalRef[]): boolean {
  if (!Array.isArray(a)) return b.length === 0;
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    const ai = a[i] as { kind?: unknown; key?: unknown; url?: unknown } | undefined;
    if (!ai) return false;
    if (ai.kind !== b[i].kind || ai.key !== b[i].key || ai.url !== b[i].url) return false;
  }
  return true;
}

/** Resolve a `sources:` entry to its absolute raw/ path, accepting both the
 *  bare-prefix form (`gitbook/foo.md`) and the `raw/`-prefixed form. */
function rawPathFor(sourceEntry: string): string {
  const normalised = sourceEntry.replace(/^raw\//, "");
  return resolve(RAW_DIR, normalised);
}

/** Read raw content for a list of source entries, concatenated. Missing files
 *  are silently skipped — we only care about scanning whatever is on disk. */
async function readAllSources(sources: string[]): Promise<string> {
  const parts: string[] = [];
  for (const s of sources) {
    try {
      const text = await readFile(rawPathFor(s), "utf8");
      parts.push(text);
    } catch {
      // missing source — skip
    }
  }
  return parts.join("\n\n");
}

export async function backfillExternalRefs(): Promise<void> {
  let total = 0;
  let updated = 0;
  let unchanged = 0;
  let skipped = 0;
  let totalRefsStamped = 0;

  for await (const f of walk(WIKI_DIR)) {
    if (!f.endsWith(".md")) continue;
    total++;

    let text: string;
    try {
      text = await readFile(f, "utf8");
    } catch (e) {
      warn(`Could not read ${f}: ${(e as Error).message}`);
      continue;
    }

    const parsed = matter(text);
    const fmIn = parsed.data as Record<string, unknown>;
    const sourcesRaw = fmIn.sources;
    const sources = Array.isArray(sourcesRaw)
      ? sourcesRaw.filter((s): s is string => typeof s === "string")
      : [];

    if (sources.length === 0) {
      skipped++;
      continue;
    }

    const rawText = await readAllSources(sources);
    const refs = extractExternalRefs(rawText);

    if (refsEqual(fmIn.external_refs, refs)) {
      unchanged++;
      continue;
    }

    // When refs is empty, REMOVE the field rather than emitting `[]` — keeps
    // frontmatter quiet for the overwhelming majority of pages.
    const fm: Record<string, unknown> = { ...fmIn };
    if (refs.length > 0) {
      fm.external_refs = refs;
      totalRefsStamped += refs.length;
    } else {
      delete fm.external_refs;
    }

    const out = matter.stringify(parsed.content.trimStart(), fm);
    const final = out.endsWith("\n") ? out : `${out}\n`;
    await writeFileEnsured(f, final);
    updated++;
  }

  info(
    `backfill external_refs: ${updated} updated (${totalRefsStamped} refs stamped), ${unchanged} already current, ${skipped} skipped (no sources), ${total} total scanned.`,
  );
}
