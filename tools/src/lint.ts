import { readFile } from "node:fs/promises";
import { relative, resolve } from "node:path";
import matter from "gray-matter";
import yaml from "js-yaml";
import { getSource, RAW_DIR, unlistedRepos, WIKI_DIR } from "./config.js";
import { fileExists, walk } from "./util/files.js";
import { error, info, warn } from "./util/log.js";
import { requiredFrontmatterFields, type WikiFrontmatter } from "./util/frontmatter.js";

interface LintIssue {
  file: string;
  level: "error" | "warning";
  message: string;
}

interface LoadedPage {
  filepath: string;
  rel: string;
  fm: Partial<WikiFrontmatter>;
  body: string;
}

async function loadAllWikiPages(): Promise<LoadedPage[]> {
  const out: LoadedPage[] = [];
  for await (const f of walk(WIKI_DIR)) {
    if (!f.endsWith(".md")) continue;
    const text = await readFile(f, "utf8");
    const parsed = matter(text);
    out.push({
      filepath: f,
      rel: relative(WIKI_DIR, f),
      fm: parsed.data as Partial<WikiFrontmatter>,
      body: parsed.content,
    });
  }
  return out;
}

// Append-only / machine-written meta files that are not wiki "pages" and so
// carry no page frontmatter. Exempt from the frontmatter-completeness check.
const NON_PAGE_FILES = new Set(["log.md"]);

function checkFrontmatterCompleteness(pages: LoadedPage[]): LintIssue[] {
  const issues: LintIssue[] = [];
  const required = requiredFrontmatterFields();
  for (const p of pages) {
    if (NON_PAGE_FILES.has(p.rel)) continue;
    for (const f of required) {
      const v = p.fm[f];
      if (v === undefined || v === null || (typeof v === "string" && v.trim() === "")) {
        issues.push({ file: p.rel, level: "error", message: `missing frontmatter field: ${String(f)}` });
      }
    }
  }
  return issues;
}

function buildSlugIndex(pages: LoadedPage[]): Map<string, LoadedPage> {
  const idx = new Map<string, LoadedPage>();
  for (const p of pages) {
    const slug = p.fm.slug;
    if (!slug || typeof slug !== "string") continue;
    if (idx.has(slug)) {
      // Duplicate slug — flagged elsewhere
    }
    idx.set(slug, p);
  }
  return idx;
}

function checkLinkIntegrity(pages: LoadedPage[], slugIdx: Map<string, LoadedPage>): LintIssue[] {
  const issues: LintIssue[] = [];
  const linkRe = /\[\[([a-z0-9][a-z0-9-]*)\]\]/g;
  for (const p of pages) {
    const m = p.body.matchAll(linkRe);
    for (const match of m) {
      const slug = match[1];
      if (!slugIdx.has(slug)) {
        issues.push({ file: p.rel, level: "error", message: `broken wiki-link: [[${slug}]]` });
      }
    }
  }
  return issues;
}

async function checkSourceIntegrity(pages: LoadedPage[]): Promise<LintIssue[]> {
  const issues: LintIssue[] = [];
  for (const p of pages) {
    const sources = Array.isArray(p.fm.sources) ? p.fm.sources : [];
    for (const s of sources) {
      if (typeof s !== "string") continue;
      // Sources are paths under raw/. Skip blank entries.
      if (s.trim() === "") continue;
      const abs = resolve(RAW_DIR, s.startsWith("raw/") ? s.slice(4) : s);
      if (!(await fileExists(abs))) {
        issues.push({ file: p.rel, level: "warning", message: `sources entry not found on disk: ${s}` });
      }
    }
  }
  return issues;
}

const REQUIRED_BODY_SECTIONS: Record<string, string[]> = {
  entity: [
    "## Purpose",
    "## Public surface",
    "## Data model",
    "## Rationale",
    "## Dependencies",
    "## Cross-layer flows",
    "## Deployment shape",
    "## Where to read deeper",
  ],
  source: ["## Origin", "## Summary", "## Key claims", "## Terminology introduced", "## Cross-references", "## Notes for synthesis"],
  comparison: ["## Purpose", "## Cluster", "## How they fit together", "## Distinctions", "## Open questions"],
  concept: ["## Definition", "## Where it appears", "## Variants and decisions", "## Related concepts"],
  flow: ["## Trigger", "## Steps", "## State transitions", "## Failure modes", "## Variants", "## Where to read deeper"],
};

// `## State and lifecycle` is a conditional entity section: required when the
// entity carries lifecycle state, omitted otherwise. We don't enforce it
// structurally — the lens-guard rules do the meaningful checks.

function checkSectionConformance(pages: LoadedPage[]): LintIssue[] {
  const issues: LintIssue[] = [];
  for (const p of pages) {
    const t = p.fm.type;
    if (typeof t !== "string") continue;
    const required = REQUIRED_BODY_SECTIONS[t];
    if (!required) continue;
    for (const heading of required) {
      if (!p.body.includes(heading)) {
        issues.push({ file: p.rel, level: "error", message: `missing required section: '${heading}'` });
      }
    }
  }
  return issues;
}

/**
 * Extract every `### Discovery items` section body from a playbook page.
 * Stops at the next `### ` heading (or end of document). A page may have
 * multiple Discovery sections (one per Phase).
 */
function extractDiscoverySections(body: string): string[] {
  const out: string[] = [];
  const re = /^###\s+Discovery items\s*$/gm;
  let m: RegExpExecArray | null;
  const startPositions: number[] = [];
  while ((m = re.exec(body)) !== null) {
    startPositions.push(m.index + m[0].length);
  }
  for (const start of startPositions) {
    const after = body.slice(start);
    const next = after.search(/^###\s+/m);
    out.push(next >= 0 ? after.slice(0, next) : after);
  }
  return out;
}

function checkPlaybookDiscoveryItems(pages: LoadedPage[]): LintIssue[] {
  const issues: LintIssue[] = [];
  for (const p of pages) {
    if (p.fm.type !== "playbook") continue;
    const discoverySections = extractDiscoverySections(p.body);
    if (discoverySections.length === 0) continue;

    // Within each Discovery section, every `#### <id>` is an item that must
    // have Ask/Why/Required/Type. Headings outside Discovery (e.g. activity
    // names under `### Activities`) are NOT Discovery items and not checked.
    for (const section of discoverySections) {
      const itemBlocks = section.split(/^####\s+/m).slice(1);
      for (const s of itemBlocks) {
        const id = s.split(/\s|\n/)[0];
        // Defensive: ignore anything that doesn't look like a Discovery item
        // id (snake_case identifier).
        if (!/^[a-z0-9_]+$/.test(id)) continue;
        const required = ["**Ask:**", "**Why:**", "**Required:**", "**Type:**"];
        for (const r of required) {
          if (!s.includes(r)) {
            issues.push({ file: p.rel, level: "error", message: `Discovery item '${id}' missing field: ${r}` });
          }
        }
      }
    }
  }
  return issues;
}

/**
 * Extract the body of a single H2 section from a page. Returns the text
 * between the named heading and the next H2 (or end of document). Returns
 * empty string if the heading is absent.
 */
function extractH2Section(body: string, heading: string): string {
  const re = new RegExp(`^${heading.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*$`, "m");
  const m = re.exec(body);
  if (!m) return "";
  const start = m.index + m[0].length;
  const after = body.slice(start);
  const next = after.search(/^##\s+/m);
  return next >= 0 ? after.slice(0, next) : after;
}

/**
 * Count markdown table rows (excluding header + separator) in a chunk of text.
 * Heuristic: a "table row" is a line that starts and ends with `|` and
 * contains at least two more `|` characters between them.
 */
function countTableRows(text: string): number {
  let total = 0;
  let separators = 0;
  for (const raw of text.split("\n")) {
    const line = raw.trim();
    if (!line.startsWith("|") || !line.endsWith("|")) continue;
    if (line.split("|").length < 4) continue;
    if (/^\|\s*:?-+:?\s*(\|\s*:?-+:?\s*)+\|$/.test(line)) {
      separators++;
      continue;
    }
    total++;
  }
  // Exclude one header row per detected table separator.
  return Math.max(0, total - separators);
}

const ENTITY_SURFACE_THRESHOLD = 10;
const ENTITY_DATAMODEL_THRESHOLD = 12;

function checkEntityPublicSurfaceMirror(pages: LoadedPage[]): LintIssue[] {
  const issues: LintIssue[] = [];
  for (const p of pages) {
    if (p.fm.type !== "entity") continue;
    const section = extractH2Section(p.body, "## Public surface");
    if (!section) continue;
    const rowCount = countTableRows(section);
    // Bullet enumerations also count.
    const bulletCount = (section.match(/^\s*[-*]\s+/gm) ?? []).length;
    const enumerated = Math.max(rowCount, bulletCount);
    if (enumerated > ENTITY_SURFACE_THRESHOLD) {
      issues.push({
        file: p.rel,
        level: "warning",
        message: `lens-guard: '## Public surface' enumerates ${enumerated} entries (threshold ${ENTITY_SURFACE_THRESHOLD}). Characterise the surface and point at the OpenAPI/proto/schema in 'Where to read deeper' instead of mirroring it.`,
      });
    }
  }
  return issues;
}

function checkEntityDataModelMirror(pages: LoadedPage[]): LintIssue[] {
  const issues: LintIssue[] = [];
  for (const p of pages) {
    if (p.fm.type !== "entity") continue;
    const dm = extractH2Section(p.body, "## Data model");
    if (!dm) continue;
    const rowCount = countTableRows(dm);
    if (rowCount <= ENTITY_DATAMODEL_THRESHOLD) continue;

    const wtrd = extractH2Section(p.body, "## Where to read deeper");
    const sources = (Array.isArray(p.fm.sources) ? p.fm.sources : []).filter(
      (s): s is string => typeof s === "string",
    );
    const hasMigrationPointer =
      /migration|schema\.prisma|\.sql|\.proto|graphql/i.test(wtrd) ||
      sources.some((s) => /migration|schema\.prisma|\.sql|\.proto|graphql/i.test(s));

    if (hasMigrationPointer) {
      issues.push({
        file: p.rel,
        level: "warning",
        message: `lens-guard: '## Data model' has ${rowCount} table rows AND a migration/schema source is available. Point at the migration file rather than enumerating columns; carry only relationships and meaning here.`,
      });
    }
  }
  return issues;
}

function checkEntityMissingRationale(pages: LoadedPage[]): LintIssue[] {
  const issues: LintIssue[] = [];
  for (const p of pages) {
    if (p.fm.type !== "entity") continue;
    const c = p.fm.confidence;
    if (c !== "high" && c !== "medium") continue;
    const rationale = extractH2Section(p.body, "## Rationale").trim();
    if (rationale.length < 40) {
      issues.push({
        file: p.rel,
        level: "warning",
        message: `lens-guard: confidence is '${c}' but '## Rationale' is empty or trivial. High/medium confidence with no rationale is suspicious — the source may have been mirrored without capturing meaning.`,
      });
    }
  }
  return issues;
}

const ALLOWED_PUBLIC_URL_HOSTS = new Set([
  "docs.openg2p.org",
  "github.com",
  "docs.google.com",
  "drive.google.com",
  "www.openg2p.org",
]);

function checkSourceUrls(pages: LoadedPage[]): LintIssue[] {
  const issues: LintIssue[] = [];
  for (const p of pages) {
    const sourceUrlsRaw = p.fm.source_urls;
    if (sourceUrlsRaw === undefined) continue; // field not yet populated — fine during migration
    if (!Array.isArray(sourceUrlsRaw)) {
      issues.push({ file: p.rel, level: "error", message: `source_urls must be an array, got ${typeof sourceUrlsRaw}` });
      continue;
    }
    const sources = Array.isArray(p.fm.sources) ? p.fm.sources : [];
    if (sourceUrlsRaw.length !== sources.length) {
      issues.push({
        file: p.rel,
        level: "error",
        message: `source_urls length (${sourceUrlsRaw.length}) does not match sources length (${sources.length}) — entries must be parallel`,
      });
      continue;
    }
    for (let i = 0; i < sourceUrlsRaw.length; i++) {
      const u = sourceUrlsRaw[i];
      if (u === null || u === undefined) continue; // null = "no public URL" — allowed
      if (typeof u !== "string") {
        issues.push({ file: p.rel, level: "error", message: `source_urls[${i}] is not a string or null` });
        continue;
      }
      let parsed: URL;
      try {
        parsed = new URL(u);
      } catch {
        issues.push({ file: p.rel, level: "error", message: `source_urls[${i}] is not a valid URL: ${u}` });
        continue;
      }
      if (parsed.protocol !== "https:") {
        issues.push({ file: p.rel, level: "error", message: `source_urls[${i}] must be https://: ${u}` });
        continue;
      }
      if (!ALLOWED_PUBLIC_URL_HOSTS.has(parsed.host)) {
        issues.push({
          file: p.rel,
          level: "warning",
          message: `source_urls[${i}] points at an unrecognised host '${parsed.host}': ${u}`,
        });
      }
    }
  }
  return issues;
}

const ALLOWED_EXTERNAL_KINDS = new Set(["jira"]);

function checkExternalRefs(pages: LoadedPage[]): LintIssue[] {
  const issues: LintIssue[] = [];
  for (const p of pages) {
    const refs = p.fm.external_refs;
    if (refs === undefined) continue;
    if (!Array.isArray(refs)) {
      issues.push({ file: p.rel, level: "error", message: `external_refs must be an array` });
      continue;
    }
    for (let i = 0; i < refs.length; i++) {
      const r = refs[i] as { kind?: unknown; key?: unknown; url?: unknown } | undefined;
      if (!r || typeof r !== "object") {
        issues.push({ file: p.rel, level: "error", message: `external_refs[${i}] must be an object {kind,key,url}` });
        continue;
      }
      const { kind, key, url } = r;
      if (typeof kind !== "string" || !ALLOWED_EXTERNAL_KINDS.has(kind)) {
        issues.push({
          file: p.rel,
          level: "warning",
          message: `external_refs[${i}].kind '${String(kind)}' not in allow-list (${[...ALLOWED_EXTERNAL_KINDS].join(", ")})`,
        });
      }
      if (typeof key !== "string" || key.trim() === "") {
        issues.push({ file: p.rel, level: "error", message: `external_refs[${i}].key must be a non-empty string` });
      }
      if (typeof url !== "string") {
        issues.push({ file: p.rel, level: "error", message: `external_refs[${i}].url must be a string` });
        continue;
      }
      try {
        const parsed = new URL(url);
        if (parsed.protocol !== "https:") {
          issues.push({ file: p.rel, level: "error", message: `external_refs[${i}].url must be https://: ${url}` });
        }
      } catch {
        issues.push({ file: p.rel, level: "error", message: `external_refs[${i}].url is not a valid URL: ${url}` });
      }
    }
  }
  return issues;
}

function checkOrphans(pages: LoadedPage[], slugIdx: Map<string, LoadedPage>): LintIssue[] {
  const inbound = new Map<string, number>();
  const linkRe = /\[\[([a-z0-9][a-z0-9-]*)\]\]/g;
  for (const p of pages) {
    for (const match of p.body.matchAll(linkRe)) {
      const s = match[1];
      inbound.set(s, (inbound.get(s) ?? 0) + 1);
    }
    const related = Array.isArray(p.fm.related) ? p.fm.related : [];
    for (const r of related) {
      if (typeof r !== "string") continue;
      inbound.set(r, (inbound.get(r) ?? 0) + 1);
    }
  }
  const issues: LintIssue[] = [];
  for (const [slug, p] of slugIdx) {
    if (
      p.fm.type === "index" ||
      p.fm.type === "log" ||
      p.fm.type === "overview" ||
      p.fm.type === "research-queue" ||
      p.fm.type === "contradictions" ||
      p.fm.type === "glossary"
    )
      continue;
    if ((inbound.get(slug) ?? 0) === 0) {
      issues.push({ file: p.rel, level: "warning", message: `orphan page (no inbound links): ${slug}` });
    }
  }
  return issues;
}

function checkDates(pages: LoadedPage[]): LintIssue[] {
  const issues: LintIssue[] = [];
  const today = new Date().toISOString().slice(0, 10);
  for (const p of pages) {
    const c = p.fm.created;
    const u = p.fm.updated;
    if (typeof c === "string" && typeof u === "string" && u < c) {
      issues.push({ file: p.rel, level: "error", message: `updated (${u}) is before created (${c})` });
    }
    if (typeof u === "string" && u > today) {
      issues.push({ file: p.rel, level: "error", message: `updated (${u}) is in the future` });
    }
  }
  return issues;
}

/** Public repos that the last repos ingest found on neither list (see ingest/repos.ts). */
async function checkUnlistedRepos(): Promise<LintIssue[]> {
  const path = resolve(RAW_DIR, "repos", "_summary.yaml");
  if (!(await fileExists(path))) return [];
  const { unlisted_repos } = (yaml.load(await readFile(path, "utf8")) ?? {}) as { unlisted_repos?: string[] };
  // Check against the current lists: they may have been edited since.
  return unlistedRepos(await getSource("repos"), unlisted_repos ?? []).map((name) => ({
    file: "raw/MANIFEST.yaml",
    level: "warning",
    message: `new public repository not in the wiki: ${name} — add it to allow (include) or deny (leave out)`,
  }));
}

export async function lint(): Promise<void> {
  const pages = await loadAllWikiPages();
  info(`Linting ${pages.length} wiki pages.`);

  const slugIdx = buildSlugIndex(pages);

  const allIssues: LintIssue[] = [];
  allIssues.push(...checkFrontmatterCompleteness(pages));
  allIssues.push(...checkLinkIntegrity(pages, slugIdx));
  allIssues.push(...(await checkSourceIntegrity(pages)));
  allIssues.push(...checkSectionConformance(pages));
  allIssues.push(...checkPlaybookDiscoveryItems(pages));
  allIssues.push(...checkEntityPublicSurfaceMirror(pages));
  allIssues.push(...checkEntityDataModelMirror(pages));
  allIssues.push(...checkEntityMissingRationale(pages));
  allIssues.push(...checkSourceUrls(pages));
  allIssues.push(...checkExternalRefs(pages));
  allIssues.push(...checkOrphans(pages, slugIdx));
  allIssues.push(...checkDates(pages));
  allIssues.push(...(await checkUnlistedRepos()));

  const errors = allIssues.filter((i) => i.level === "error");
  const warnings = allIssues.filter((i) => i.level === "warning");

  for (const i of warnings) {
    warn(`${i.file}: ${i.message}`);
  }
  for (const i of errors) {
    error(`${i.file}: ${i.message}`);
  }

  info(`Lint complete: ${errors.length} errors, ${warnings.length} warnings.`);
  if (errors.length > 0) {
    process.exitCode = 1;
  }
}
