/**
 * Backfill `related:` frontmatter on source pages by detecting mentions of
 * other wiki pages (entities, concepts, comparisons, flows, playbooks) in
 * the source page body.
 *
 * WHY: out of the box, source pages have empty `related: []` arrays. They
 * exist as graph leaves — readable individually but unreachable from each
 * other and from concept pages. The Karpathy LLM-Wiki principle is that the
 * agent navigates by `[[wiki-link]]` and the `related:` array. With 92% of
 * pages disconnected, retrieval becomes brittle: the agent can land on a
 * source page but cannot follow context outward.
 *
 * The synthesis prompt for sources deliberately uses prose names (per
 * CLAUDE.md: *"Use prose names — do NOT invent wiki-links here"*) on the
 * theory that the cross-repo pass would resolve them. The cross-repo pass
 * does generate concept/comparison pages but never goes back and stamps
 * resolved slugs into source-page `related:` arrays. This script does that.
 *
 * MATCHING: deterministic, no LLM. For each non-source page (entities,
 * concepts, comparisons, flows, playbooks, glossary), build aliases from:
 *   - the slug itself
 *   - the page title (verbatim)
 *   - the title with leading "OpenG2P " stripped
 *   - for entity pages: the slug minus `entity-` prefix (often a repo name)
 *
 * For each source page body, find any alias that occurs as a whole-word
 * match (case-insensitive). Add the matched slug to `related:`.
 *
 * Aliases shorter than 4 characters are excluded as too noisy. Pages
 * mentioned only once in passing (not in narrative content) still count —
 * we err on the side of more edges, since under-connection is the bigger
 * failure mode.
 *
 * Idempotent. Pages whose computed `related:` matches what's on disk are
 * not rewritten.
 */

import { readFile } from "node:fs/promises";
import matter from "gray-matter";
import { WIKI_DIR } from "./config.js";
import { walk, writeFileEnsured } from "./util/files.js";
import { info, warn } from "./util/log.js";

const MIN_ALIAS_LEN = 4;

interface PageRef {
  slug: string;
  type: string;
  aliases: string[];
}

/** Build aliases for a non-source page that we'd recognise in a body. */
function buildAliases(slug: string, type: string, title: string): string[] {
  const out = new Set<string>();
  out.add(slug);
  if (title) {
    out.add(title);
    // Strip "OpenG2P " prefix from titles for shorter matches.
    const trimmed = title.replace(/^OpenG2P\s+/i, "").trim();
    if (trimmed && trimmed !== title) out.add(trimmed);
  }
  // For entity pages tied to repos, the slug minus "entity-" prefix is
  // typically the repo name — useful when prose mentions the repo.
  if (type === "entity" && slug.startsWith("entity-")) {
    out.add(slug.slice("entity-".length));
  }
  return [...out].filter((a) => a.length >= MIN_ALIAS_LEN);
}

function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Whole-word, case-insensitive match. Punctuation/whitespace boundaries. */
function buildAliasRegex(alias: string): RegExp {
  const left = "(?:^|[^A-Za-z0-9_-])";
  const right = "(?=$|[^A-Za-z0-9_-])";
  return new RegExp(`${left}${escapeRegex(alias)}${right}`, "i");
}

function arraysEqualUnordered(a: unknown, b: string[]): boolean {
  if (!Array.isArray(a)) return b.length === 0;
  if (a.length !== b.length) return false;
  const sa = [...a].filter((x): x is string => typeof x === "string").sort();
  const sb = [...b].sort();
  return sa.every((v, i) => v === sb[i]);
}

export async function backfillRelatedLinks(): Promise<void> {
  // Pass 1: build the alias index from non-source pages.
  const refs: PageRef[] = [];
  const pageBySlug = new Map<string, { fp: string; fm: Record<string, unknown>; body: string }>();

  for await (const f of walk(WIKI_DIR)) {
    if (!f.endsWith(".md")) continue;
    let text: string;
    try {
      text = await readFile(f, "utf8");
    } catch (e) {
      warn(`Could not read ${f}: ${(e as Error).message}`);
      continue;
    }
    const parsed = matter(text);
    const fm = parsed.data as Record<string, unknown>;
    const slug = typeof fm.slug === "string" ? fm.slug : "";
    const type = typeof fm.type === "string" ? fm.type : "";
    const title = typeof fm.title === "string" ? fm.title : "";
    if (!slug || !type) continue;
    pageBySlug.set(slug, { fp: f, fm, body: parsed.content });
    if (type === "source" || type === "index" || type === "log" || type === "overview" || type === "research-queue" || type === "contradictions" || type === "glossary") {
      continue;
    }
    refs.push({ slug, type, aliases: buildAliases(slug, type, title) });
  }

  info(`Built alias index over ${refs.length} non-source pages.`);

  // Pre-compile regexes per ref (one regex per alias). Sorting longer aliases
  // first means "OpenG2P Registry Gen2 Core" is matched before "Core" inside
  // the same body, but since we de-duplicate by slug this is mostly cosmetic.
  const compiled: { slug: string; type: string; regexes: RegExp[] }[] = refs.map((r) => ({
    slug: r.slug,
    type: r.type,
    regexes: [...r.aliases].sort((a, b) => b.length - a.length).map(buildAliasRegex),
  }));

  // Pass 2: for each source page, scan body for any alias hit, collect slugs.
  let total = 0;
  let updated = 0;
  let unchanged = 0;
  let totalEdgesAdded = 0;

  for (const [slug, page] of pageBySlug) {
    if (page.fm.type !== "source") continue;
    total++;

    const matchedSlugs: string[] = [];
    for (const r of compiled) {
      // Don't link a page to itself.
      if (r.slug === slug) continue;
      for (const re of r.regexes) {
        if (re.test(page.body)) {
          matchedSlugs.push(r.slug);
          break; // any alias hit → this slug counts
        }
      }
    }

    // De-dup and keep stable order (matches found in alias-iteration order).
    const seen = new Set<string>();
    const finalSlugs: string[] = [];
    for (const s of matchedSlugs) {
      if (!seen.has(s)) {
        seen.add(s);
        finalSlugs.push(s);
      }
    }

    if (arraysEqualUnordered(page.fm.related, finalSlugs)) {
      unchanged++;
      continue;
    }

    const fm: Record<string, unknown> = { ...page.fm, related: finalSlugs };
    const out = matter.stringify(page.body.trimStart(), fm);
    const final = out.endsWith("\n") ? out : `${out}\n`;
    await writeFileEnsured(page.fp, final);
    updated++;
    totalEdgesAdded += finalSlugs.length;
  }

  info(
    `backfill related-links: ${updated} source pages updated (${totalEdgesAdded} edges added), ${unchanged} already current, ${total} source pages total.`,
  );
}
