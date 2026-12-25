import { readdir, readFile, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import matter from "gray-matter";
import yaml from "js-yaml";
import { RAW_DIR, WIKI_DIR } from "./config.js";
import { addCodeLinks, docLinks, type DocLink, type RepoFiles } from "./util/codeLinks.js";
import { readFileSafe, walk } from "./util/files.js";
import { info } from "./util/log.js";
import { sourceUrlsFor } from "./util/sourceUrls.js";

const PAGE_DIRS = ["sources", "entities", "concepts", "comparisons", "flows"];

async function loadRepos(): Promise<Map<string, RepoFiles>> {
  const dir = resolve(RAW_DIR, "repos");
  const out = new Map<string, RepoFiles>();
  for (const repo of await readdir(dir).catch(() => [] as string[])) {
    const text = await readFileSafe(join(dir, repo, "manifest.yaml")).catch(() => null);
    if (!text) continue;
    const m = yaml.load(text) as { full_name: string; default_branch: string; files?: string[] };
    out.set(repo, { repo, fullName: m.full_name, branch: m.default_branch, files: m.files ?? [] });
  }
  return out;
}

/**
 * Give wiki pages exact links (no LLM): GitHub links for code, and current
 * docs addresses in `source_urls`. Runs after every synthesis pass, since
 * regenerated pages come back without the links.
 */
export async function linkPages(): Promise<void> {
  const all = await loadRepos();
  let changed = 0;
  for (const dir of PAGE_DIRS) {
    for await (const fp of walk(resolve(WIKI_DIR, dir))) {
      if (!fp.endsWith(".md")) continue;
      const text = await readFile(fp, "utf8");
      const head = text.match(/^---\n[\s\S]*?\n---\n/)?.[0];
      if (!head) continue;
      // Parse a fresh object: gray-matter caches by input string.
      const fm = matter(text, {}).data as Record<string, unknown>;
      const sources = Array.isArray(fm.sources) ? fm.sources.filter((s): s is string => typeof s === "string") : [];

      const repos = new Set<string>();
      const links: DocLink[] = [];
      for (const s of sources) {
        const path = s.replace(/^raw\//, "");
        const repo = path.match(/^repos\/([^/]+)\//)?.[1];
        if (repo) repos.add(repo);
        // Only single-source pages carry their document's links; a summary of many would drown in them.
        else if (dir === "sources") links.push(...docLinks((await readFileSafe(resolve(RAW_DIR, path))) ?? ""));
      }
      const context = [...repos].map((r) => all.get(r)).filter((r): r is RepoFiles => r !== undefined);
      const body = addCodeLinks(text.slice(head.length), links, context, all);

      let newHead = head;
      if (Array.isArray(fm.source_urls)) {
        const urls = await sourceUrlsFor(sources);
        if (JSON.stringify(urls) !== JSON.stringify(fm.source_urls)) {
          // Replace just this field: re-serialising would reformat the dates.
          const field = yaml.dump({ source_urls: urls }, { lineWidth: -1 });
          newHead = head.replace(/^source_urls:.*\n(?:[ -].*\n)*?(?=\S)(?!- )/m, () => field);
        }
      }
      if (newHead + body !== text) {
        await writeFile(fp, newHead + body, "utf8");
        changed++;
      }
    }
  }
  info(`Page links: ${changed} page(s) updated.`);
}
