/**
 * Typed access to the wiki on disk: page lookup, hybrid search (BM25 +
 * embeddings), regex grep over wiki/ and raw/, and reading raw sources.
 */

import { readFile, readdir, stat } from "node:fs/promises";
import { join, resolve } from "node:path";
import matter from "gray-matter";
import { cosine, embedText, loadEmbeddingIndex } from "./embeddings";

const WIKI_PATH = process.env.WIKI_PATH ?? "..";

export type PageType = "concept" | "entity" | "source" | "comparison" | "playbook" | "flow";

export interface WikiPage {
  slug: string;
  type: PageType | "index" | "log" | "overview";
  title: string;
  body: string;
  /** Frontmatter as a flat object. */
  meta: Record<string, unknown>;
  /** Path under wiki/ (e.g. "concepts/concept-eligibility.md"). */
  path: string;
}

export interface WikiPageRef {
  slug: string;
  type: string;
  title: string;
  /** First-line summary if known (from index or page body). */
  summary?: string;
}

export interface SearchHit extends WikiPageRef {
  /** Match score (higher is better — used to rank). */
  score: number;
  /** Up to ~200-char excerpt around the best match. */
  excerpt: string;
}

export interface GrepHit {
  /** Path relative to the wiki repo root (e.g. "wiki/concepts/foo.md" or "raw/gitbook/bar.md"). */
  path: string;
  /** Line number (1-based) of the match. */
  line: number;
  /** The matched line plus a few lines of context, joined with newlines. */
  snippet: string;
}

export interface WikiClient {
  /** Returns the playbook page text + frontmatter for a given product. */
  getPlaybook(product: string): Promise<WikiPage | null>;

  /** Fetch a wiki page by slug. Returns null if not found. */
  getPage(slug: string): Promise<WikiPage | null>;

  /** Substring search across all page bodies. Ranked by hit count + title boost. */
  search(query: string, limit?: number): Promise<SearchHit[]>;

  /** Enumerate all pages of a given type (slug + title only). */
  listByType(type: PageType): Promise<WikiPageRef[]>;

  /**
   * Regex grep across markdown files. By default scans both wiki/ and raw/.
   * `pathPrefix` (e.g. "raw/gitbook" or "wiki/concepts") narrows the scan.
   */
  grep(pattern: string, opts?: { pathPrefix?: string; maxHits?: number; contextLines?: number }): Promise<GrepHit[]>;

  /**
   * Read a file from raw/ by relative path (e.g. "gitbook/products/registry/registry/use-case-implementation.md").
   * Path-traversal protected — only files under raw/ are accessible. Returns null if not found.
   */
  readRaw(relPath: string): Promise<{ path: string; body: string } | null>;
}

// --- FilesystemWikiClient ---------------------------------------------------

const TYPE_DIRS: Record<PageType, string> = {
  concept: "concepts",
  entity: "entities",
  source: "sources",
  comparison: "comparisons",
  playbook: "playbooks",
  flow: "flows",
};

function wikiPath(...parts: string[]): string {
  return resolve(process.cwd(), WIKI_PATH, ...parts);
}

/**
 * Extract a short one-line summary from a page, used by listByType so the
 * model gets the same browse-at-a-glance signal that wiki/index.md provides
 * — but on demand, per-category, without the up-front token cost.
 *
 * Priority:
 *   1. Frontmatter `summary` or `description` if present
 *   2. First paragraph after a `## Summary` heading (synthesised pages follow this convention)
 *   3. First non-heading, non-empty paragraph of the body
 * Truncated to ~220 chars on a word boundary.
 */
function extractSummary(page: WikiPage): string | undefined {
  const meta = page.meta;
  const fmSummary =
    typeof meta.summary === "string" && meta.summary.trim()
      ? meta.summary.trim()
      : typeof meta.description === "string" && meta.description.trim()
        ? meta.description.trim()
        : undefined;
  if (fmSummary) return truncate(fmSummary, 220);

  // Try the "## Summary" section.
  const summaryMatch = page.body.match(/^##\s+Summary\s*\n+([\s\S]+?)(?:\n##\s|\n$|$)/m);
  if (summaryMatch) {
    const text = summaryMatch[1].trim().replace(/\n+/g, " ");
    if (text) return truncate(text, 220);
  }

  // Fallback: first non-heading paragraph.
  const lines = page.body.split("\n");
  let para: string[] = [];
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) {
      if (para.length) break;
      continue;
    }
    if (trimmed.startsWith("#")) {
      if (para.length) break;
      continue;
    }
    para.push(trimmed);
  }
  if (para.length) return truncate(para.join(" "), 220);
  return undefined;
}

function truncate(s: string, max: number): string {
  if (s.length <= max) return s;
  const cut = s.slice(0, max);
  const lastSpace = cut.lastIndexOf(" ");
  return (lastSpace > max * 0.7 ? cut.slice(0, lastSpace) : cut) + "…";
}

async function readPageFile(absPath: string): Promise<WikiPage | null> {
  let text: string;
  try {
    text = await readFile(absPath, "utf8");
  } catch {
    return null;
  }
  const parsed = matter(text);
  const meta = parsed.data as Record<string, unknown>;
  const slug = typeof meta.slug === "string" ? meta.slug : "";
  const type = typeof meta.type === "string" ? (meta.type as WikiPage["type"]) : "source";
  const title = typeof meta.title === "string" ? meta.title : slug;
  const wikiRoot = wikiPath("wiki");
  const rel = absPath.startsWith(wikiRoot) ? absPath.slice(wikiRoot.length + 1) : absPath;
  return { slug, type, title, body: parsed.content, meta, path: rel };
}

/**
 * Build an in-memory index of all wiki pages on first access. Cached on
 * globalThis so dev hot-reload doesn't re-walk the wiki tree on every request.
 * Cache invalidates after CACHE_TTL_MS.
 */
const CACHE_TTL_MS = 30_000;

// ─── BM25 ranking ────────────────────────────────────────────────────────
// Okapi BM25 with a title-field boost (BM25F-lite): title tokens count
// TITLE_WEIGHT times, so an on-topic title outranks a long page that merely
// mentions the term in passing. Replaces the earlier ad-hoc term-count score.
const BM25_K1 = 1.5; // term-frequency saturation
const BM25_B = 0.75; // length-normalisation strength
const TITLE_WEIGHT = 3; // title tokens counted this many times vs body

/** Lowercase, split on runs of non-token chars, keeping alphanumerics plus
 *  `. _ / + -` so version strings ("4.0.0"), paths, and hyphenated slugs
 *  survive as single tokens. */
function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .split(/[^a-z0-9._/+-]+/)
    .filter((t) => t.length >= 2);
}

// GitHub links the wiki adds around code paths: [`path`](https://github.com/...).
const CODE_LINK = /\[(`[^`\n]+`)\]\(https:\/\/github\.com\/[^)\s]+\)/g;

/** Page text for ranking, without the links the wiki adds (inline and in the
 *  closing "Links in the source" list): they would skew the scores. */
export function searchText(body: string): string {
  const i = body.lastIndexOf("\n## Links in the source\n");
  return (i < 0 ? body : `${body.slice(0, i).trimEnd()}\n`).replace(CODE_LINK, "$1");
}

/** How much of a page its first embedding covers. */
export const LEAD_CHARS = 2000;
const SECTION_CHARS = 1800;

/** The text after a page's opening, in pieces the embedding model can read
 *  whole. Breaks at line ends; each piece starts with the heading it is under.
 *  Takes searchText() output. */
export function splitSections(text: string): string[] {
  if (text.length <= LEAD_CHARS) return [];
  const out: string[] = [];
  let heading = "";
  let piece = "";
  let pos = 0;
  const flush = (): void => {
    if (piece.trim()) out.push(piece.trim());
    piece = "";
  };
  for (const line of text.split("\n")) {
    const end = pos + line.length + 1;
    const isHeading = /^#{2,4} /.test(line);
    if (isHeading) heading = line;
    if (end > LEAD_CHARS) {
      if (piece && (isHeading ? piece.length > SECTION_CHARS / 2 : piece.length + line.length > SECTION_CHARS)) flush();
      if (!piece && !isHeading && heading) piece = `${heading}\n`;
      // A single line can be longer than a piece (tables, long paragraphs).
      for (let i = 0; i < Math.max(1, line.length); i += SECTION_CHARS) {
        if (i > 0) {
          flush();
          if (heading) piece = `${heading}\n`;
        }
        piece += `${line.slice(i, i + SECTION_CHARS)}\n`;
      }
    }
    pos = end;
  }
  flush();
  return out;
}

interface Bm25Doc {
  page: WikiPage;
  tf: Map<string, number>; // weighted term frequency (title×TITLE_WEIGHT + body)
  dl: number; // weighted document length
}

interface Bm25Index {
  docs: Bm25Doc[];
  df: Map<string, number>; // document frequency per term
  avgdl: number;
  N: number;
}

function buildBm25Index(pages: WikiPage[]): Bm25Index {
  const docs: Bm25Doc[] = [];
  const df = new Map<string, number>();
  let totalDl = 0;

  for (const page of pages) {
    const titleTokens = tokenize(page.title);
    const bodyTokens = tokenize(searchText(page.body));
    const tf = new Map<string, number>();
    for (const tok of titleTokens) tf.set(tok, (tf.get(tok) ?? 0) + TITLE_WEIGHT);
    for (const tok of bodyTokens) tf.set(tok, (tf.get(tok) ?? 0) + 1);
    const dl = titleTokens.length * TITLE_WEIGHT + bodyTokens.length;
    totalDl += dl;
    for (const term of tf.keys()) df.set(term, (df.get(term) ?? 0) + 1);
    docs.push({ page, tf, dl });
  }

  return { docs, df, avgdl: docs.length > 0 ? totalDl / docs.length : 0, N: docs.length };
}

function bm25Idf(term: string, index: Bm25Index): number {
  const n = index.df.get(term) ?? 0;
  // +1 inside the log keeps IDF non-negative even for very common terms.
  return Math.log(1 + (index.N - n + 0.5) / (n + 0.5));
}

/** Rank a slug→score map: highest score gets rank 1. Ties broken by slug for
 *  determinism. Returns slug→rank (1-based). Used for Reciprocal Rank Fusion. */
function rankByScore(scores: Map<string, number>): Map<string, number> {
  const sorted = [...scores.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  const ranks = new Map<string, number>();
  sorted.forEach(([slug], i) => ranks.set(slug, i + 1));
  return ranks;
}

/** ~600-char excerpt centred on the earliest query-term hit, snapped to
 *  paragraph boundaries so the model sees a coherent block. */
function buildExcerpt(body: string, queryTerms: string[]): string {
  const bodyLower = body.toLowerCase();
  let center = -1;
  for (const t of queryTerms) {
    const i = bodyLower.indexOf(t);
    if (i >= 0 && (center < 0 || i < center)) center = i;
  }
  if (center < 0) center = 0;
  const rawStart = Math.max(0, center - 200);
  const rawEnd = Math.min(body.length, center + 400);
  const prevBreak = body.lastIndexOf("\n\n", rawStart);
  let start = prevBreak >= 0 && rawStart - prevBreak < 200 ? prevBreak + 2 : rawStart;
  const nextBreak = body.indexOf("\n\n", rawEnd);
  let end = nextBreak >= 0 && nextBreak - rawEnd < 200 ? nextBreak : rawEnd;
  // Never cut a code link in half: a truncated URL looks real but does not open.
  for (const m of body.matchAll(CODE_LINK)) {
    const linkEnd = m.index + m[0].length;
    if (m.index < start && start < linkEnd) start = m.index;
    if (m.index < end && end < linkEnd) end = linkEnd;
  }
  return body.slice(start, end).trim();
}

interface PageCacheEntry {
  builtAt: number;
  pages: WikiPage[];
  bySlug: Map<string, WikiPage>;
  bm25: Bm25Index;
}

const globalForWiki = globalThis as unknown as { _wikiCache?: PageCacheEntry };

async function loadAllPages(): Promise<PageCacheEntry> {
  const cached = globalForWiki._wikiCache;
  if (cached && Date.now() - cached.builtAt < CACHE_TTL_MS) return cached;

  const pages: WikiPage[] = [];
  const wikiRoot = wikiPath("wiki");
  for (const subdir of Object.values(TYPE_DIRS)) {
    const dir = join(wikiRoot, subdir);
    let entries: string[];
    try {
      entries = await readdir(dir);
    } catch {
      continue;
    }
    for (const name of entries) {
      if (!name.endsWith(".md")) continue;
      const page = await readPageFile(join(dir, name));
      if (page) pages.push(page);
    }
  }

  const bySlug = new Map<string, WikiPage>();
  for (const p of pages) {
    if (p.slug) bySlug.set(p.slug, p);
  }

  const entry: PageCacheEntry = { builtAt: Date.now(), pages, bySlug, bm25: buildBm25Index(pages) };
  globalForWiki._wikiCache = entry;
  return entry;
}

/** All searchable wiki pages (concept/entity/source/comparison/playbook/flow).
 *  Used by the embedding build script. */
export async function getAllSearchablePages(): Promise<WikiPage[]> {
  return (await loadAllPages()).pages;
}

class FilesystemWikiClient implements WikiClient {
  async getPlaybook(product: string): Promise<WikiPage | null> {
    // Convention: playbooks are mirrored as wiki/playbooks/playbook-<product>-use-case-implementation.md
    const slug = `playbook-${product}-use-case-implementation`;
    return this.getPage(slug);
  }

  async getPage(slug: string): Promise<WikiPage | null> {
    const cache = await loadAllPages();
    return cache.bySlug.get(slug) ?? null;
  }

  async search(query: string, limit = 10): Promise<SearchHit[]> {
    const cache = await loadAllPages();
    const index = cache.bm25;
    const queryTerms = [...new Set(tokenize(query))];
    if (queryTerms.length === 0) return [];

    // ── BM25 keyword scores ──────────────────────────────────────────────
    const termIdf = new Map<string, number>();
    for (const t of queryTerms) termIdf.set(t, bm25Idf(t, index));
    const avgdl = index.avgdl || 1;
    const bm25Scores = new Map<string, number>();
    for (const doc of index.docs) {
      let score = 0;
      for (const t of queryTerms) {
        const tf = doc.tf.get(t);
        if (!tf) continue;
        const denom = tf + BM25_K1 * (1 - BM25_B + BM25_B * (doc.dl / avgdl));
        score += (termIdf.get(t) ?? 0) * ((tf * (BM25_K1 + 1)) / denom);
      }
      if (score > 0) bm25Scores.set(doc.page.slug, score);
    }

    // ── Embedding semantic scores (optional; falls back to BM25-only) ─────
    // A page ranks by its best-matching part: its opening (0) or a section (1…).
    const embScores = new Map<string, number>();
    const bestPart = new Map<string, number>();
    try {
      const embIndex = await loadEmbeddingIndex();
      if (embIndex && embIndex.vectors.size > 0) {
        const qvec = await embedText(query, true);
        for (const [slug, parts] of embIndex.vectors) {
          let best = -1;
          parts.forEach((vec, i) => {
            const c = cosine(qvec, vec);
            if (c > best) {
              best = c;
              bestPart.set(slug, i);
            }
          });
          embScores.set(slug, best);
        }
      }
    } catch {
      // Embedding path unavailable (no index / model) — BM25 alone still works.
    }

    // ── Reciprocal Rank Fusion of the two ranked lists ───────────────────
    const RRF_K = 60;
    const bm25Rank = rankByScore(bm25Scores);
    const embRank = rankByScore(embScores);
    const candidates = new Set<string>([...bm25Scores.keys(), ...embScores.keys()]);
    const fused: { slug: string; score: number }[] = [];
    for (const slug of candidates) {
      let s = 0;
      const rb = bm25Rank.get(slug);
      const re = embRank.get(slug);
      if (rb) s += 1 / (RRF_K + rb);
      if (re) s += 1 / (RRF_K + re);
      fused.push({ slug, score: s });
    }
    fused.sort((a, b) => b.score - a.score);

    const hits: SearchHit[] = [];
    for (const { slug, score } of fused.slice(0, limit)) {
      const page = cache.bySlug.get(slug);
      if (!page) continue;
      const part = bestPart.get(slug) ?? 0;
      const section = part > 0 ? splitSections(searchText(page.body))[part - 1] : undefined;
      hits.push({ slug, type: page.type, title: page.title, score, excerpt: buildExcerpt(section ?? page.body, queryTerms) });
    }
    return hits;
  }

  async listByType(type: PageType): Promise<WikiPageRef[]> {
    const cache = await loadAllPages();
    return cache.pages
      .filter((p) => p.type === type)
      .map((p) => ({
        slug: p.slug,
        type: p.type,
        title: p.title,
        summary: extractSummary(p),
      }))
      .sort((a, b) => a.slug.localeCompare(b.slug));
  }

  async grep(
    pattern: string,
    opts?: { pathPrefix?: string; maxHits?: number; contextLines?: number },
  ): Promise<GrepHit[]> {
    const maxHits = Math.max(1, Math.min(200, opts?.maxHits ?? 60));
    const contextLines = Math.max(0, Math.min(5, opts?.contextLines ?? 2));
    let regex: RegExp;
    try {
      regex = new RegExp(pattern, "im");
    } catch (e) {
      throw new Error(`invalid regex: ${(e as Error).message}`);
    }
    const repoRoot = wikiPath();
    const wantedPrefix = opts?.pathPrefix?.replace(/\\/g, "/") ?? "";
    const roots = wantedPrefix
      ? [resolve(repoRoot, wantedPrefix)]
      : [wikiPath("wiki"), wikiPath("raw")];
    const hits: GrepHit[] = [];

    async function walk(dir: string): Promise<void> {
      if (hits.length >= maxHits) return;
      let entries: string[];
      try {
        entries = await readdir(dir);
      } catch {
        return;
      }
      for (const name of entries) {
        if (hits.length >= maxHits) return;
        if (name.startsWith(".") || name === "node_modules") continue;
        const full = join(dir, name);
        let s;
        try {
          s = await stat(full);
        } catch {
          continue;
        }
        if (s.isDirectory()) {
          await walk(full);
          continue;
        }
        if (!name.endsWith(".md") && !name.endsWith(".yaml") && !name.endsWith(".yml")) continue;
        let content: string;
        try {
          content = await readFile(full, "utf8");
        } catch {
          continue;
        }
        const lines = content.split("\n");
        for (let i = 0; i < lines.length; i++) {
          if (!regex.test(lines[i])) continue;
          const start = Math.max(0, i - contextLines);
          const end = Math.min(lines.length, i + contextLines + 1);
          const snippet = lines.slice(start, end).join("\n");
          const rel = full.startsWith(repoRoot) ? full.slice(repoRoot.length + 1) : full;
          hits.push({ path: rel.replace(/\\/g, "/"), line: i + 1, snippet });
          if (hits.length >= maxHits) return;
        }
      }
    }

    for (const root of roots) await walk(root);
    return hits;
  }

  async readRaw(relPath: string): Promise<{ path: string; body: string } | null> {
    // Allow callers to pass either "raw/foo/bar.md" or "foo/bar.md" — normalise.
    const normalised = relPath.replace(/\\/g, "/").replace(/^\/+/, "").replace(/^raw\//, "");
    if (normalised.includes("..")) return null;
    const rawRoot = wikiPath("raw");
    const abs = resolve(rawRoot, normalised);
    // Path-traversal guard: resolved path must stay under rawRoot.
    if (!abs.startsWith(rawRoot + "/") && abs !== rawRoot) return null;
    const body = await readFile(abs, "utf8").catch(() => null);
    if (body == null) return null;
    return { path: `raw/${normalised}`, body };
  }
}

export function getWikiClient(): WikiClient {
  return new FilesystemWikiClient();
}
