/**
 * Mirror playbook source pages verbatim from raw/gitbook/ into wiki/playbooks/.
 *
 * Why: playbook pages (Use Case Implementation guides) are deliberately
 * structured (`#### item_id` + bulleted Discovery item fields). The standard
 * source-synthesis pass collapses that structure into prose, which destroys
 * the schema the advisor depends on. Playbooks therefore bypass synthesis
 * and live as verbatim copies under wiki/playbooks/, addressed by a stable
 * slug. Frontmatter is added so the advisor can identify them.
 *
 * Today there is one playbook (Registry use-case-implementation). The mirror
 * loop is generic — add more entries to PLAYBOOK_MAP as products gain their
 * own implementation guides.
 */

import { copyFile, readFile, rm } from "node:fs/promises";
import { resolve } from "node:path";
import { ensureDir, fileExists, writeFileEnsured } from "../util/files.js";
import { todayISO } from "../util/frontmatter.js";
import { info, logEvent, warn } from "../util/log.js";
import { RAW_DIR, WIKI_DIR } from "../config.js";

interface PlaybookMapping {
  /** Path under raw/gitbook/ (the gitbook mirror). */
  source: string;
  /** Slug of the resulting wiki page (also the filename, sans .md). */
  slug: string;
  /** Human-readable title; written into frontmatter. */
  title: string;
  /** Tags for the wiki page frontmatter. */
  tags: string[];
}

const PLAYBOOK_MAP: PlaybookMapping[] = [
  {
    source: "gitbook/products/registry/registry/use-case-implementation.md",
    slug: "playbook-registry-use-case-implementation",
    title: "OpenG2P Registry — Use Case Implementation",
    tags: ["playbook", "registry", "phased"],
  },
];

const PLAYBOOKS_DIR = resolve(WIKI_DIR, "playbooks");

function buildFrontmatter(m: PlaybookMapping, sourceRel: string): string {
  const today = todayISO();
  return [
    "---",
    `title: ${JSON.stringify(m.title)}`,
    "type: playbook",
    `slug: ${m.slug}`,
    `sources:`,
    `  - ${sourceRel}`,
    "related: []",
    `tags: [${m.tags.map((t) => JSON.stringify(t)).join(", ")}]`,
    `created: '${today}'`,
    `updated: '${today}'`,
    "confidence: high",
    "mirrored: true",
    "---",
    "",
  ].join("\n");
}

export async function mirrorPlaybooks(): Promise<void> {
  await ensureDir(PLAYBOOKS_DIR);

  // Gather expected target paths so we can clean up any stale playbook pages.
  const expected = new Set<string>();
  let mirrored = 0;
  let skipped = 0;

  for (const m of PLAYBOOK_MAP) {
    const sourceAbs = resolve(RAW_DIR, m.source);
    const targetAbs = resolve(PLAYBOOKS_DIR, `${m.slug}.md`);
    // Expected even when its source is missing: the page is then kept as it is.
    // The MCP server and the workflows read it. To retire a playbook, remove it
    // from PLAYBOOK_MAP.
    expected.add(targetAbs);
    if (!(await fileExists(sourceAbs))) {
      warn(`Playbook source not found: raw/${m.source}. Keeping the existing wiki page, if any.`);
      skipped++;
      continue;
    }

    const sourceText = await readFile(sourceAbs, "utf8");
    const sourceRel = `raw/${m.source}`;

    // Inject frontmatter ABOVE the verbatim playbook body. The body's H1 is
    // preserved as-is; the frontmatter is the only thing we add.
    const content = buildFrontmatter(m, sourceRel) + sourceText;
    await writeFileEnsured(targetAbs, content);
    mirrored++;
    info(`mirrored playbook → wiki/playbooks/${m.slug}.md (from raw/${m.source})`);
  }

  // Cleanup: drop any wiki/playbooks/*.md that isn't in PLAYBOOK_MAP anymore.
  let removed = 0;
  try {
    const { readdir } = await import("node:fs/promises");
    const { join } = await import("node:path");
    const entries = await readdir(PLAYBOOKS_DIR);
    for (const name of entries) {
      if (!name.endsWith(".md")) continue;
      const fp = join(PLAYBOOKS_DIR, name);
      if (!expected.has(fp)) {
        await rm(fp);
        info(`removed stale playbook: ${name}`);
        removed++;
      }
    }
  } catch {
    // empty dir, nothing to clean
  }

  info(`Playbook mirror: ${mirrored} mirrored, ${skipped} skipped, ${removed} stale removed.`);
  await logEvent("ingest", `mirror:playbooks (${mirrored} mirrored, ${removed} stale removed)`);

  // copyFile import retained for potential future use; tag to avoid lint warning.
  void copyFile;
}
