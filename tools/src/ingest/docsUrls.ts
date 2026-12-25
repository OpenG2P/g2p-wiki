import { resolve } from "node:path";
import yaml from "js-yaml";
import { RAW_DIR } from "../config.js";
import { rel, walk, writeFileEnsured } from "../util/files.js";
import { info, logEvent, warn } from "../util/log.js";
import { DOCS_URLS_FILE, gitbookPath } from "../util/sourceUrls.js";

const SITE = "https://docs.openg2p.org";

/**
 * raw/docs-urls.yaml: the live address of every docs page. GitBook publishes
 * pages under site sections (`open-agri-stack/` is served at
 * `/products/open-agri-stack/`), so the address cannot be derived from the
 * file path alone. The site's own page list is the authority; pages it does
 * not settle are checked with one request each.
 */
export async function ingestDocsUrls(): Promise<void> {
  const res = await fetch(`${SITE}/sitemap-pages.xml`);
  if (!res.ok) throw new Error(`docs page list: HTTP ${res.status}`);
  const live = [...(await res.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].replace(/\/+$/, ""));
  if (live.length === 0) throw new Error("docs page list is empty");
  const endingWith = (p: string) => live.filter((u) => u === `${SITE}/${p}` || u.endsWith(`/${p}`));

  const files: string[] = [];
  const dir = resolve(RAW_DIR, "gitbook");
  for await (const fp of walk(dir)) if (fp.endsWith(".md")) files.push(rel(dir, fp));
  files.sort();

  const urls: Record<string, string | null> = {};
  const one = async (file: string): Promise<void> => {
    if (file === "SUMMARY.md") {
      urls[file] = null; // the navigation file, not a page
      return;
    }
    const path = await gitbookPath(file);
    const hits = path ? endingWith(path) : [SITE];
    if (hits.length === 1) {
      urls[file] = hits[0];
      return;
    }
    const r = await fetch(`${SITE}/latest/${path}`, { method: "GET" }).catch(() => null);
    await r?.body?.cancel();
    if (r?.ok) {
      urls[file] = r.url.replace(/\/+$/, "");
      return;
    }
    // Moved to another section: accept only an unambiguous match on the last segment.
    const last = r?.status === 404 ? endingWith(path.split("/").pop()!) : [];
    urls[file] = last.length === 1 ? last[0] : null;
  };
  for (let i = 0; i < files.length; i += 8) await Promise.all(files.slice(i, i + 8).map(one));

  const missing = files.filter((f) => urls[f] === null && f !== "SUMMARY.md");
  for (const f of missing) warn(`No live docs page for ${f}`);
  const sorted = Object.fromEntries(files.map((f) => [f, urls[f]]));
  await writeFileEnsured(DOCS_URLS_FILE, yaml.dump(sorted, { lineWidth: -1 }));
  info(`Docs addresses: ${files.length - missing.length} of ${files.length} resolved.`);
  await logEvent("ingest", `docs addresses → raw/docs-urls.yaml (${files.length} pages, ${missing.length} without a live page)`);
}
