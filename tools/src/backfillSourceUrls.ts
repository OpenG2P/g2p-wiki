/**
 * Backfill `source_urls` on every wiki page that lacks the field.
 *
 * `source_urls` is a deterministic post-processor over a page's `sources:`
 * array — given the source paths and the per-repo manifests, the URLs are
 * fully computable without any LLM calls. This script walks all wiki pages,
 * computes URLs for any page missing or stale on the field, and writes back.
 *
 * Idempotent. Safe to run repeatedly. Pages whose computed URLs already match
 * the on-disk value are not rewritten.
 */

import { readFile } from "node:fs/promises";
import matter from "gray-matter";
import { WIKI_DIR } from "./config.js";
import { walk, writeFileEnsured } from "./util/files.js";
import { info, warn } from "./util/log.js";
import { sourceUrlsFor } from "./util/sourceUrls.js";

function arraysEqual(a: unknown, b: (string | null)[]): boolean {
  if (!Array.isArray(a)) return false;
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    const ai = a[i] === undefined ? null : a[i];
    if (ai !== b[i]) return false;
  }
  return true;
}

export async function backfillSourceUrls(): Promise<void> {
  let total = 0;
  let updated = 0;
  let unchanged = 0;
  let skippedNoSources = 0;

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
      skippedNoSources++;
      continue;
    }

    const computed = await sourceUrlsFor(sources);

    if (arraysEqual(fmIn.source_urls, computed)) {
      unchanged++;
      continue;
    }

    const fm = { ...fmIn, source_urls: computed };
    const out = matter.stringify(parsed.content.trimStart(), fm);
    const final = out.endsWith("\n") ? out : `${out}\n`;
    await writeFileEnsured(f, final);
    updated++;
  }

  info(
    `backfill source_urls: ${updated} updated, ${unchanged} already current, ${skippedNoSources} skipped (no sources), ${total} total scanned.`,
  );
}
