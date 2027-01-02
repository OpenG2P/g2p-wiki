import { config as loadDotenv } from "dotenv";
import yaml from "js-yaml";
import { readFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

loadDotenv();

const here = dirname(fileURLToPath(import.meta.url));

export const WIKI_ROOT = resolve(here, "..", "..");
export const RAW_DIR = resolve(WIKI_ROOT, "raw");
export const WIKI_DIR = resolve(WIKI_ROOT, "wiki");
export const MANIFEST_PATH = resolve(RAW_DIR, "MANIFEST.yaml");

/**
 * Model passed to the `claude` CLI via --model. The CLI accepts full names
 * ("claude-sonnet-4-6") or short aliases ("sonnet", "opus", "haiku").
 */
export const CLAUDE_MODEL = process.env.CLAUDE_MODEL ?? "claude-sonnet-4-6";

/**
 * Google Drive API key for listing folder contents. Required only if the
 * gdrive source has `folder` in its ingest_kinds. Public-export fetching of
 * individual docs/sheets/slides does NOT need a key — only enumerating
 * folder contents via the Drive API does.
 *
 * To create one:
 *   1. console.cloud.google.com → create or select a project
 *   2. APIs & Services → Library → enable "Google Drive API"
 *   3. APIs & Services → Credentials → Create credentials → API key
 *   4. (Optional) Restrict to Drive API only
 */
export const GOOGLE_API_KEY = process.env.GOOGLE_API_KEY ?? "";

/**
 * Optional path-prefix filter for `synthesise:sources`. When set, only
 * source files whose rel_path under raw/ starts with this prefix are
 * synthesised. Useful for narrowing first-run validation to a subset.
 * Empty or unset means: synthesise everything in raw/.
 *
 * Example: SYNTHESISE_INCLUDE_PREFIX=gitbook/products/registry
 */
export const SYNTHESISE_INCLUDE_PREFIX = process.env.SYNTHESISE_INCLUDE_PREFIX ?? "";

/**
 * OPTIONAL override for the gitbook source's `include_sections`, which now
 * lives canonically in raw/MANIFEST.yaml. When this env var is non-empty it
 * takes precedence over the MANIFEST list — useful for a one-off narrow run
 * without editing MANIFEST. Empty/unset = use MANIFEST's include_sections.
 *
 * Comma-separated SUMMARY.md anchor paths, e.g.
 *   GITBOOK_INCLUDE_SECTIONS=products/registry/README.md,pbms/README.md
 */
export const GITBOOK_SECTIONS_OVERRIDE = (process.env.GITBOOK_INCLUDE_SECTIONS ?? "")
  .split(",")
  .map((s) => s.trim())
  .filter((s) => s.length > 0);

export interface GitbookSource {
  id: "gitbook";
  kind: "gitbook";
  description: string;
  path: string;
  exclude_patterns: string[];
  include_extensions: string[];
  /** SUMMARY.md anchor paths to ingest (whole subtrees). Empty = everything.
   *  Canonical scope config; GITBOOK_SECTIONS_OVERRIDE env var wins if set. */
  include_sections?: string[];
}

export interface ReposSource {
  id: "repos";
  kind: "github_org";
  description: string;
  org: string;
  deny: string[];
  allow: string[];
  extract_globs: string[];
}

/** The repos on neither the allow nor the deny list. With an empty allow list every repo is included, so none. */
export function unlistedRepos(cfg: ReposSource, names: string[]): string[] {
  if (cfg.allow.length === 0) return [];
  const listed = new Set([...cfg.allow, ...cfg.deny].map((n) => n.toLowerCase()));
  return names.filter((n) => !listed.has(n.toLowerCase())).sort();
}

export interface WebsiteSource {
  id: "website";
  kind: "website";
  description: string;
  url: string;
  exclude_patterns: string[];
  max_depth: number;
}

export type GdriveKind = "document" | "spreadsheet" | "presentation" | "pdf" | "file" | "folder";

export interface GdriveSource {
  id: "gdrive";
  kind: "gdrive";
  description: string;
  /** Which raw/ subdir to scan for Drive references (typically "gitbook"). */
  scan_root: string;
  /** Which kinds to fetch. Others are listed in the failure report but not ingested. */
  ingest_kinds: GdriveKind[];
  /** Specific doc IDs to skip even if they pass the kind filter. */
  deny: string[];
}

export type Source = GitbookSource | ReposSource | WebsiteSource | GdriveSource;

export type SourceById = {
  gitbook: GitbookSource;
  repos: ReposSource;
  website: WebsiteSource;
  gdrive: GdriveSource;
};

interface Manifest {
  sources: Source[];
}

export async function loadManifest(): Promise<Manifest> {
  const text = await readFile(MANIFEST_PATH, "utf8");
  return yaml.load(text) as Manifest;
}

export async function getSource<I extends keyof SourceById>(id: I): Promise<SourceById[I]> {
  const m = await loadManifest();
  const s = m.sources.find((x) => x.id === id);
  if (!s) throw new Error(`Source '${id}' not found in MANIFEST.yaml`);
  return s as SourceById[I];
}

export function resolveFromWikiRoot(p: string): string {
  return resolve(WIKI_ROOT, p);
}

export function requireEnv(name: string): string {
  const v = process.env[name];
  if (!v) throw new Error(`Required env var ${name} is not set`);
  return v;
}
