import { readdir, readFile, rm } from "node:fs/promises";
import { join, relative, resolve } from "node:path";
import matter from "gray-matter";
import { RAW_DIR, SYNTHESISE_INCLUDE_PREFIX, WIKI_DIR } from "../config.js";
import { rel, sha256, walk, writeFileEnsured } from "../util/files.js";
import { info, logEvent, warn } from "../util/log.js";
import { generate, stripFences } from "../util/llm.js";
import { buildSystemPrompt } from "../util/claudeMd.js";
import { linkPages } from "../linkPages.js";
import { sourceUrlsFor } from "../util/sourceUrls.js";
import { extractExternalRefs } from "../util/externalRefs.js";
import { rebuildIndex } from "../rebuildIndex.js";

const PASS_DIRECTIVE = `You are an editor for the OpenG2P wiki running the SOURCE synthesis pass.

For this call, your job is to read one ingested source document and produce a single wiki page of \`type: source\` that summarises it. The page is consumed by an automated advisor and by future synthesis passes — it must be precise, structured, and free of invention.

Output a complete markdown file with YAML frontmatter and a body, following the source-page schema documented in CLAUDE.md (frontmatter conventions, the source body sections, and the confidence rules).

CRITICAL OUTPUT RULES:
- Begin output with the literal characters \`---\` (the frontmatter marker) on the first line.
- No preamble. No commentary. No "Here is the page:" or "I'll construct...".
- No \`\`\` fences around the output.
- Use the exact \`slug:\` value provided in the user message — do not shorten, abbreviate, or rewrite it.

The user message contains:
- The source kind (\`gitbook\`, \`sites\`, \`gdrive\`)
- The source's rel_path under raw/
- The exact slug for the new page
- The full source content

For \`gdrive\` sources, the file begins with an HTML-comment block (between \`<!--\` and \`-->\`) containing metadata: gdrive_id, gdrive_kind (document/spreadsheet/presentation), source_url, fetched_at, and the gitbook pages that referenced this Drive doc. Treat this metadata as authoritative — surface it in the Origin section of the output page and capture the original Drive URL as the source URL.`;

interface Job {
  inputAbs: string;
  inputRel: string;
  sourceKind: "gitbook" | "sites" | "gdrive";
  slug: string;
  targetPath: string;
}

function slugify(s: string): string {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Build a slug from a relative input path. Most paths produce a slug well
 * under filesystem limits and are used as-is. For very deep paths (>200 chars
 * after slugifying) we truncate and append a short content hash to keep the
 * slug unique while staying under filesystem limits (~255 chars on most fs).
 */
function makeSlugBase(pathPart: string): string {
  const full = slugify(pathPart);
  if (full.length <= 200) return full;
  const hash = sha256(pathPart).slice(0, 8);
  return `${full.slice(0, 191)}-${hash}`;
}

async function buildJobList(): Promise<Job[]> {
  const jobs: Job[] = [];

  const collect = async (root: string, kind: "gitbook" | "sites" | "gdrive") => {
    for await (const f of walk(root, (p) => p.endsWith("manifest.yaml") || p.endsWith("_failures.md"))) {
      if (!f.endsWith(".md")) continue;
      const inputRel = rel(RAW_DIR, f);
      // Use the full inputRel (without .md) so files with identical basenames
      // in different directories — e.g. multiple README.md files across the
      // gitbook tree — produce distinct slugs and don't overwrite each other.
      const pathPart = inputRel.replace(/\.md$/i, "");
      const slugBase = makeSlugBase(pathPart);
      const slug = `source-${slugBase}`;
      jobs.push({
        inputAbs: f,
        inputRel,
        sourceKind: kind,
        slug,
        targetPath: resolve(WIKI_DIR, "sources", `${slug}.md`),
      });
    }
  };

  await collect(resolve(RAW_DIR, "gitbook"), "gitbook");
  await collect(resolve(RAW_DIR, "sites"), "sites");
  await collect(resolve(RAW_DIR, "gdrive"), "gdrive");

  if (SYNTHESISE_INCLUDE_PREFIX) {
    const before = jobs.length;
    // gdrive content is auto-discovered from gitbook content that's already in scope,
    // so include it unconditionally even when a prefix filter is active.
    const filtered = jobs.filter(
      (j) => j.sourceKind === "gdrive" || j.inputRel.startsWith(SYNTHESISE_INCLUDE_PREFIX),
    );
    info(`Filter SYNTHESISE_INCLUDE_PREFIX='${SYNTHESISE_INCLUDE_PREFIX}': ${before} → ${filtered.length} jobs (gdrive always included).`);
    return filtered;
  }

  return jobs;
}

async function readExistingHash(targetPath: string): Promise<string | null> {
  try {
    const text = await readFile(targetPath, "utf8");
    const fm = matter(text).data as { source_hash?: unknown };
    return typeof fm.source_hash === "string" ? fm.source_hash : null;
  } catch {
    return null;
  }
}

/**
 * After the LLM emits a wiki page, parse it and inject:
 *  - `source_hash` so the next run can skip if the input is unchanged.
 *  - `source_urls` parallel to `sources`, so the advisor can cite each
 *    source with a public URL without runtime string surgery.
 *  - `external_refs` extracted from the raw input — URLs to external
 *    systems (Jira today; more later) referenced in the source content
 *    that the advisor should surface in answers.
 */
async function injectSynthMetadata(
  rawOutput: string,
  hash: string,
  rawText: string,
): Promise<string> {
  const parsed = matter(rawOutput);
  const fmIn = parsed.data as Record<string, unknown>;
  const sourcesRaw = fmIn.sources;
  const sources = Array.isArray(sourcesRaw)
    ? sourcesRaw.filter((s): s is string => typeof s === "string")
    : [];
  const source_urls = await sourceUrlsFor(sources);
  const refs = extractExternalRefs(rawText);
  // Only stamp the field when refs exist — keeps frontmatter quiet for the
  // overwhelming majority of pages that have nothing to surface.
  const fm: Record<string, unknown> = { ...fmIn, source_hash: hash, source_urls };
  if (refs.length > 0) fm.external_refs = refs;
  return matter.stringify(parsed.content.trimStart(), fm);
}

/**
 * Hash the input file's content for the incremental-skip check. For gdrive
 * raw files we strip the leading HTML-comment metadata block first, because
 * it contains a `fetched_at` timestamp that changes on every fetch — without
 * stripping, the hash drifts every run and the page re-synthesises even
 * when the actual document is unchanged.
 */
function inputHashFor(text: string): string {
  const stripped = text.replace(/^\s*<!--[\s\S]*?-->\s*\n*/, "");
  return sha256(stripped);
}

async function synthesiseOne(job: Job, system: string): Promise<"written" | "skipped" | "failed"> {
  const text = await readFile(job.inputAbs, "utf8");
  const inputHash = inputHashFor(text);

  const existingHash = await readExistingHash(job.targetPath);
  if (existingHash === inputHash) {
    return "skipped";
  }

  const trimmed = text.length > 60_000 ? `${text.slice(0, 60_000)}\n\n... [truncated]` : text;

  const userPrompt = [
    `Source kind: ${job.sourceKind}`,
    `Source rel_path: ${job.inputRel}`,
    "",
    "Required frontmatter values (use exactly):",
    `  slug: ${job.slug}`,
    "",
    "Source content follows below the line.",
    "----",
    trimmed,
  ].join("\n");

  let output: string;
  try {
    output = stripFences(await generate({ system, user: userPrompt, label: `source:${job.inputRel}` }));
  } catch (e) {
    warn(`Generation failed for ${job.inputRel}: ${(e as Error).message}`);
    return "failed";
  }

  // Note: store the *body* hash (not the full-file hash) so future runs that
  // re-fetch gdrive content with a new fetched_at timestamp can correctly skip.
  const withMeta = await injectSynthMetadata(output, inputHash, text);
  const final = withMeta.endsWith("\n") ? withMeta : `${withMeta}\n`;
  await writeFileEnsured(job.targetPath, final);
  info(`source page → ${relative(WIKI_DIR, job.targetPath)}`);
  return "written";
}

/**
 * Find wiki/sources/source-*.md files whose corresponding input no longer
 * exists in raw/. Delete them so the wiki stays in sync with current sources.
 */
async function deleteStalePages(jobs: Job[]): Promise<number> {
  const expected = new Set(jobs.map((j) => j.targetPath));
  const sourcesDir = resolve(WIKI_DIR, "sources");
  let deleted = 0;
  let entries;
  try {
    entries = await readdir(sourcesDir);
  } catch {
    return 0;
  }
  for (const name of entries) {
    if (!name.endsWith(".md")) continue;
    const fp = join(sourcesDir, name);
    if (!expected.has(fp)) {
      await rm(fp);
      info(`stale source page removed: ${name}`);
      deleted++;
    }
  }
  return deleted;
}

export async function synthesiseSources(): Promise<void> {
  const jobs = await buildJobList();
  info(`Synthesising ${jobs.length} source pages (incremental).`);

  const system = await buildSystemPrompt(PASS_DIRECTIVE);

  let written = 0;
  let skipped = 0;
  let failed = 0;

  // Each job is independent: it reads one input, spawns its own `claude`
  // subprocess, and writes its own file — no shared state, no ordering
  // dependency. Running them one at a time made wall time (changed pages) ×
  // (5-20s), which dominates a run after a docs pull touches many files. A
  // bounded worker pool cuts that by roughly the pool size.
  //
  // Kept deliberately small by default: every worker is a concurrent `claude`
  // CLI invocation, and the subscription rate-limits before the machine does.
  // Raise SYNTH_CONCURRENCY if your limits allow; set it to 1 for the old
  // strictly-sequential behaviour.
  const poolSize = Math.max(1, Math.min(Number(process.env.SYNTH_CONCURRENCY ?? 4) || 4, jobs.length || 1));
  if (poolSize > 1) info(`Running ${poolSize} synthesis workers in parallel (SYNTH_CONCURRENCY).`);

  let next = 0;
  async function worker(): Promise<void> {
    // `next++` is atomic here — JS is single-threaded and there is no await
    // between the read and the increment, so no two workers claim the same job.
    for (;;) {
      const i = next++;
      if (i >= jobs.length) return;
      const r = await synthesiseOne(jobs[i], system);
      if (r === "written") written++;
      else if (r === "skipped") skipped++;
      else failed++;
    }
  }
  await Promise.all(Array.from({ length: poolSize }, () => worker()));

  const stale = await deleteStalePages(jobs);

  info(`Sources synthesis: ${written} written, ${skipped} skipped (unchanged), ${failed} failed, ${stale} stale removed.`);
  await logEvent("synthesise", `sources → wiki/sources/ (${written} written, ${skipped} skipped, ${stale} removed)`);
  await linkPages();
  await rebuildIndex();
}
