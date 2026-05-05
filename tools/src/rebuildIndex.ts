import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import matter from "gray-matter";
import { WIKI_DIR } from "./config.js";
import { walk, writeFileEnsured } from "./util/files.js";
import { serialiseWikiPage, todayISO, type WikiFrontmatter } from "./util/frontmatter.js";
import { info, logEvent } from "./util/log.js";

const META_TYPES = new Set(["index", "log", "overview", "research-queue", "contradictions"]);

const BUCKET_ORDER = ["concept", "entity", "source", "comparison", "playbook"] as const;
type BucketKey = (typeof BUCKET_ORDER)[number];

const BUCKET_HEADINGS: Record<BucketKey, string> = {
  concept: "Concepts",
  entity: "Entities",
  source: "Sources",
  comparison: "Comparisons",
  playbook: "Playbooks",
};

interface IndexEntry {
  slug: string;
  title: string;
  summary: string;
}

/**
 * Try to pull a one-line summary from the page body. Each page type has a
 * canonical "first content section" we look for. Falls back to the first
 * substantive paragraph if the canonical section is missing.
 */
function extractSummary(body: string, type: string): string {
  const sectionByType: Record<string, string> = {
    entity: "## Purpose",
    concept: "## Definition",
    source: "## Summary",
    comparison: "## Purpose",
    playbook: "## Purpose",
  };

  const header = sectionByType[type];
  if (header) {
    const idx = body.indexOf(header);
    if (idx >= 0) {
      const after = body.slice(idx + header.length);
      const next = after.search(/^##\s/m);
      const block = (next >= 0 ? after.slice(0, next) : after).trim();
      const firstPara = block.split(/\n\s*\n/)[0] ?? "";
      const oneLine = firstPara.replace(/\s+/g, " ").trim();
      if (oneLine) return oneLine.length > 200 ? `${oneLine.slice(0, 197)}…` : oneLine;
    }
  }

  // Fallback: first non-heading paragraph.
  for (const para of body.trim().split(/\n\s*\n/)) {
    const cleaned = para.replace(/^#+\s.*$/m, "").replace(/\s+/g, " ").trim();
    if (cleaned.length > 20) {
      return cleaned.length > 200 ? `${cleaned.slice(0, 197)}…` : cleaned;
    }
  }
  return "";
}

async function loadExistingCreatedDate(indexPath: string): Promise<string> {
  try {
    const existing = await readFile(indexPath, "utf8");
    const fm = matter(existing).data as Partial<WikiFrontmatter>;
    if (typeof fm.created === "string" && fm.created) return fm.created;
  } catch {
    // missing — fine
  }
  return todayISO();
}

export async function rebuildIndex(): Promise<void> {
  const buckets: Record<BucketKey, IndexEntry[]> = {
    concept: [],
    entity: [],
    source: [],
    comparison: [],
    playbook: [],
  };

  let scanned = 0;
  let skippedMissingFm = 0;

  for await (const f of walk(WIKI_DIR)) {
    if (!f.endsWith(".md")) continue;
    const text = await readFile(f, "utf8");
    const parsed = matter(text);
    const fm = parsed.data as Partial<WikiFrontmatter>;
    const type = fm.type;
    if (typeof type !== "string") {
      skippedMissingFm++;
      continue;
    }
    if (META_TYPES.has(type)) continue;
    if (!BUCKET_ORDER.includes(type as BucketKey)) continue;
    if (!fm.slug || !fm.title) {
      skippedMissingFm++;
      continue;
    }

    buckets[type as BucketKey].push({
      slug: fm.slug,
      title: fm.title,
      summary: extractSummary(parsed.content, type),
    });
    scanned++;
  }

  for (const key of BUCKET_ORDER) {
    buckets[key].sort((a, b) => a.slug.localeCompare(b.slug));
  }

  const sections: string[] = [];
  for (const key of BUCKET_ORDER) {
    sections.push(`## ${BUCKET_HEADINGS[key]}`);
    sections.push("");
    const items = buckets[key];
    if (items.length === 0) {
      sections.push("_(none yet)_");
    } else {
      for (const item of items) {
        const tail = item.summary ? ` — ${item.summary}` : "";
        sections.push(`- [[${item.slug}]] **${item.title}**${tail}`);
      }
    }
    sections.push("");
  }

  const indexPath = resolve(WIKI_DIR, "index.md");
  const created = await loadExistingCreatedDate(indexPath);

  const fm: WikiFrontmatter = {
    title: "Wiki Index",
    type: "index",
    slug: "index",
    sources: [],
    related: [],
    tags: ["meta"],
    created,
    updated: todayISO(),
    confidence: "high",
  };

  const body = [
    "",
    "# Wiki Index",
    "",
    "Auto-generated catalog of every wiki page, grouped by type. Rebuild with `npm run index`.",
    "",
    ...sections,
  ].join("\n");

  await writeFileEnsured(indexPath, serialiseWikiPage(fm, body));

  const total = BUCKET_ORDER.reduce((s, k) => s + buckets[k].length, 0);
  info(`Rebuilt wiki/index.md: ${total} pages indexed (${skippedMissingFm} skipped for missing frontmatter).`);
  await logEvent("synthesise", `index rebuilt: ${total} pages`, BUCKET_ORDER.map((k) => `${BUCKET_HEADINGS[k]}: ${buckets[k].length}`));
}
