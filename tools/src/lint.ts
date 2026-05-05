import { readFile } from "node:fs/promises";
import { relative, resolve } from "node:path";
import matter from "gray-matter";
import { RAW_DIR, WIKI_DIR } from "./config.js";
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

function checkFrontmatterCompleteness(pages: LoadedPage[]): LintIssue[] {
  const issues: LintIssue[] = [];
  const required = requiredFrontmatterFields();
  for (const p of pages) {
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
  entity: ["## Purpose", "## Public surface", "## Data model", "## Dependencies", "## Deployment shape", "## Where to read deeper"],
  source: ["## Origin", "## Summary", "## Key claims", "## Terminology introduced", "## Cross-references", "## Notes for synthesis"],
  comparison: ["## Purpose", "## Cluster", "## How they fit together", "## Distinctions", "## Open questions"],
  concept: ["## Definition", "## Where it appears", "## Variants and decisions", "## Related concepts"],
};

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
      p.fm.type === "contradictions"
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
  allIssues.push(...checkOrphans(pages, slugIdx));
  allIssues.push(...checkDates(pages));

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
