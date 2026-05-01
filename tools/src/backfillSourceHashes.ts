import { readdir, readFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import matter from "gray-matter";
import { RAW_DIR, WIKI_DIR } from "./config.js";
import { fileExists, sha256, writeFileEnsured } from "./util/files.js";
import { info, logEvent, warn } from "./util/log.js";

/**
 * One-shot utility to populate `source_hash` in frontmatter for existing
 * source pages that were generated before the incremental-synthesis feature
 * landed. Reads each `wiki/sources/*.md`, finds the corresponding input file
 * from its `sources:` frontmatter, hashes the input, and writes the hash back
 * into frontmatter. No LLM calls.
 *
 * Safe to re-run — pages that already have a `source_hash` are skipped.
 */
export async function backfillSourceHashes(): Promise<void> {
  const dir = resolve(WIKI_DIR, "sources");
  let entries: string[];
  try {
    entries = await readdir(dir);
  } catch {
    info("No wiki/sources/ directory; nothing to backfill.");
    return;
  }

  let updated = 0;
  let alreadyHad = 0;
  let missingSource = 0;
  let noSourcesField = 0;

  for (const name of entries) {
    if (!name.endsWith(".md")) continue;
    const fp = join(dir, name);
    const text = await readFile(fp, "utf8");
    const parsed = matter(text);
    const fm = parsed.data as Record<string, unknown>;

    if (typeof fm.source_hash === "string" && fm.source_hash.length === 64) {
      alreadyHad++;
      continue;
    }

    const sources = Array.isArray(fm.sources) ? fm.sources : [];
    const firstSource = typeof sources[0] === "string" ? sources[0] : null;
    if (!firstSource) {
      warn(`${name}: no usable 'sources:' entry; cannot determine input file. Skipping.`);
      noSourcesField++;
      continue;
    }

    // sources entries may be written as "raw/gitbook/..." or "gitbook/...".
    // RAW_DIR is the wiki repo's raw/ directory; strip a leading "raw/" if present.
    const relUnderRaw = firstSource.startsWith("raw/") ? firstSource.slice(4) : firstSource;
    const sourceAbs = resolve(RAW_DIR, relUnderRaw);

    if (!(await fileExists(sourceAbs))) {
      warn(`${name}: source file '${firstSource}' not found in raw/. Skipping.`);
      missingSource++;
      continue;
    }

    const sourceText = await readFile(sourceAbs, "utf8");
    const hash = sha256(sourceText);

    const newFm = { ...fm, source_hash: hash };
    const newContent = matter.stringify(parsed.content.trimStart(), newFm);
    await writeFileEnsured(fp, newContent.endsWith("\n") ? newContent : `${newContent}\n`);
    updated++;
  }

  info(
    `Backfill complete: ${updated} updated, ${alreadyHad} already had hash, ` +
      `${missingSource} skipped (source file missing), ${noSourcesField} skipped (no sources field).`,
  );
  await logEvent(
    "synthesise",
    `backfill source-hashes: ${updated} updated, ${alreadyHad} already, ${missingSource} missing-source, ${noSourcesField} no-sources-field`,
  );
}
