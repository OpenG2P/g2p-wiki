/**
 * Compute public URLs for raw/ source paths.
 *
 * The wiki's `sources:` frontmatter field lists paths under `raw/` (e.g.
 * `raw/gitbook/products/registry/concepts.md`). The advisor needs to cite
 * those sources to the user with clickable public URLs (docs.openg2p.org,
 * github.com, drive.google.com, www.openg2p.org). Rather than have the LLM
 * construct URLs at runtime — fragile string surgery — synthesis stamps a
 * parallel `source_urls:` array into each wiki page's frontmatter.
 *
 * This module is the single place where the path-to-URL formula lives.
 *
 * Currently implemented:
 * - GitBook (`raw/gitbook/...` → `https://docs.openg2p.org/latest/...`)
 *
 * Returns null for kinds not yet implemented (github, gdrive, sites). A null
 * entry in `source_urls` means "no public URL available for this source".
 */

import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import matter from "gray-matter";
import yaml from "js-yaml";
import { RAW_DIR } from "../config.js";

const GITBOOK_BASE = "https://docs.openg2p.org/latest";
/** Live address per docs page, written by ingest/docsUrls.ts. */
export const DOCS_URLS_FILE = resolve(RAW_DIR, "docs-urls.yaml");
let docsUrls: Promise<Record<string, string | null>> | undefined;
const GITHUB_BASE = "https://github.com/OpenG2P";

/**
 * Public URL for a single `sources:` entry, or null if not derivable.
 *
 * GitBook rule (path-derived, with optional frontmatter `slug:` override):
 *   1. Strip `raw/gitbook/` prefix.
 *   2. Strip `.md` suffix.
 *   3. If the source file's frontmatter contains `slug: <s>`, replace the
 *      LAST path segment with `<s>` (GitBook's per-page slug override).
 *   4. Drop a trailing `/README` segment so `foo/README` → `foo`.
 *   5. URL-encode each segment for safety (spaces, ampersands, etc.).
 *   6. Prepend `GITBOOK_BASE`.
 */
export async function publicUrlForSource(sourcePath: string): Promise<string | null> {
  // Sources are emitted inconsistently across synthesis passes: source pages
  // tend to use a bare `gitbook/...` prefix; entity/concept/comparison pages
  // use `raw/gitbook/...`. Normalise to the bare-prefix form once and route on it.
  // (Lint's checkSourceIntegrity does the same dance for source-existence checks.)
  const normalised = sourcePath.replace(/^raw\//, "");
  if (normalised.startsWith("gitbook/")) {
    return await gitbookUrl(normalised);
  }
  if (normalised.startsWith("repos/")) {
    return await githubUrl(normalised);
  }
  if (normalised.startsWith("gdrive/")) {
    return await gdriveUrl(normalised);
  }
  // Website snapshots — not yet implemented. Returning null here keeps the
  // parallel array shape correct; the lint rule treats null as "intentionally
  // absent", not a violation.
  return null;
}

/**
 * Drive URL: read the original `source_url` from the HTML-comment metadata
 * block at the top of `raw/gdrive/<file>.md`. Ingest stamps that block with
 * `gdrive_id`, `gdrive_kind`, `source_url`, `fetched_at`, and `referenced_from`.
 *
 * This is a reverse of the gitbook/github strategy (pure path transform):
 * Drive URLs cannot be derived from a path because the path is opaque
 * (the local filename is `sheet-<id>.md`; the original Drive URL — including
 * the `/edit` suffix and any folder context — is only known at ingest time).
 *
 * Returns null if the file is missing or has no `source_url:` in metadata.
 */
async function gdriveUrl(normalisedPath: string): Promise<string | null> {
  try {
    const abs = resolve(RAW_DIR, normalisedPath);
    const text = await readFile(abs, "utf8");
    const m = text.match(/^\s*<!--([\s\S]*?)-->/);
    if (!m) return null;
    const block = m[1];
    const urlMatch = block.match(/^\s*source_url:\s*(\S+)\s*$/m);
    if (!urlMatch) return null;
    const url = urlMatch[1].trim();
    if (!/^https?:\/\//.test(url)) return null;
    return url;
  } catch {
    return null;
  }
}

/**
 * GitHub URL: `repos/<repo>/<file>` → `https://github.com/OpenG2P/<repo>/blob/<sha>/<file>`.
 * The commit SHA is read from `raw/repos/<repo>/manifest.yaml`, which the
 * ingest pass populates at fetch time. Returns null if the manifest is
 * missing or has no SHA.
 */
async function githubUrl(normalisedPath: string): Promise<string | null> {
  const stripped = normalisedPath.replace(/^repos\//, "");
  const slashIdx = stripped.indexOf("/");
  if (slashIdx < 0) return null;
  const repoName = stripped.slice(0, slashIdx);
  const filePath = stripped.slice(slashIdx + 1);
  if (!repoName || !filePath) return null;

  let sha: string | null = null;
  try {
    const manifestText = await readFile(
      resolve(RAW_DIR, "repos", repoName, "manifest.yaml"),
      "utf8",
    );
    const manifest = yaml.load(manifestText) as { sha?: unknown };
    if (typeof manifest.sha === "string" && manifest.sha.trim().length > 0) {
      sha = manifest.sha.trim();
    }
  } catch {
    // No manifest → can't pin a SHA → return null. The path-without-SHA form
    // (github.com/.../blob/main/...) is brittle on long-lived links; better to
    // surface "no URL" than emit a link that may break silently.
  }
  if (!sha) return null;

  // URL-encode segments individually so slashes inside filePath are preserved.
  const encodedFile = filePath
    .split("/")
    .map((seg) => encodeURIComponent(seg))
    .join("/");
  return `${GITHUB_BASE}/${encodeURIComponent(repoName)}/blob/${sha}/${encodedFile}`;
}

async function gitbookUrl(normalisedPath: string): Promise<string | null> {
  docsUrls ??= readFile(DOCS_URLS_FILE, "utf8").then(
    (t) => yaml.load(t) as Record<string, string | null>,
    () => ({}),
  );
  const known = (await docsUrls)[normalisedPath.replace(/^gitbook\//, "")];
  if (known !== undefined) return known;
  // Not in the list yet: fall back to the address derived from the path.
  const path = await gitbookPath(normalisedPath);
  return path ? `${GITBOOK_BASE}/${path}` : GITBOOK_BASE;
}

/** Address path GitBook derives from a docs file path (rules above); "" for the home page. */
export async function gitbookPath(normalisedPath: string): Promise<string> {
  // 1 + 2: strip prefix and `.md` suffix.
  const stripped = normalisedPath.replace(/^gitbook\//, "").replace(/\.md$/i, "");
  let segments = stripped.split("/").filter((s) => s.length > 0);
  if (segments.length === 0) return "";

  // 3: honour an optional frontmatter `slug:` override on the source file.
  // No OpenG2P GitBook page currently uses this (zero matches at the time of
  // writing), but it is a valid GitBook feature — an author can add `slug:` to
  // any page's frontmatter to override the URL segment, in which case the
  // path-derived URL would 404. Reading the file is cheap; do it.
  try {
    const abs = resolve(RAW_DIR, "gitbook", `${stripped}.md`);
    const text = await readFile(abs, "utf8");
    const fm = matter(text).data as { slug?: unknown };
    if (typeof fm.slug === "string" && fm.slug.trim().length > 0) {
      segments[segments.length - 1] = fm.slug.trim();
    }
  } catch {
    // File unreadable (deleted, moved, or never existed). Fall through to
    // the path-derived URL — best-effort; lint will flag if the page is
    // genuinely missing its source.
  }

  // 4: drop trailing README so a section's index page maps to the folder URL.
  if (segments.length > 0 && segments[segments.length - 1].toLowerCase() === "readme") {
    segments = segments.slice(0, -1);
  }

  // 5: URL-encode each segment to handle spaces and special characters.
  return segments.map((s) => encodeURIComponent(s)).join("/");
}

/**
 * Compute a `source_urls` array parallel to a `sources` array. Each output
 * entry is either a public URL string or null.
 */
export async function sourceUrlsFor(sources: readonly string[]): Promise<(string | null)[]> {
  return Promise.all(sources.map((s) => publicUrlForSource(s)));
}
