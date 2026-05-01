import { rm } from "node:fs/promises";
import { join, resolve } from "node:path";
import yaml from "js-yaml";
import TurndownService from "turndown";
import { getSource, RAW_DIR } from "../config.js";
import { ensureDir, writeFileEnsured } from "../util/files.js";
import { info, logEvent, warn } from "../util/log.js";

const turndown = new TurndownService({
  headingStyle: "atx",
  codeBlockStyle: "fenced",
});

interface PageRecord {
  url: string;
  fetched_at: string;
  bytes: number;
  rel_path: string;
}

function urlToRelPath(url: string, baseHost: string): string {
  const u = new URL(url);
  let p = u.pathname.replace(/^\/+/, "");
  if (p === "" || p === "/") p = "index";
  if (p.endsWith("/")) p = `${p}index`;
  if (!p.endsWith(".md")) p = `${p}.md`;
  return p.replace(/[^a-zA-Z0-9._\-/]/g, "-");
}

function extractLinks(html: string, baseUrl: string, baseHost: string): string[] {
  const out = new Set<string>();
  const re = /href\s*=\s*["']([^"'#]+)["']/gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(html)) !== null) {
    try {
      const u = new URL(m[1], baseUrl);
      if (u.host !== baseHost) continue;
      if (u.protocol !== "http:" && u.protocol !== "https:") continue;
      // Drop fragments and trailing slashes for de-duplication.
      u.hash = "";
      out.add(u.toString().replace(/\/$/, ""));
    } catch {
      // ignored
    }
  }
  return Array.from(out);
}

function htmlToMarkdown(html: string): string {
  // Strip script and style blocks first; turndown leaves their content otherwise.
  const cleaned = html
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?<\/style>/gi, "");
  return turndown.turndown(cleaned);
}

export async function ingestSites(): Promise<void> {
  const cfg = await getSource("website");
  const target = resolve(RAW_DIR, "sites");
  await rm(target, { recursive: true, force: true });
  await ensureDir(target);

  const startUrl = cfg.url.replace(/\/$/, "");
  const baseHost = new URL(startUrl).host;

  const visited = new Set<string>();
  const queue: { url: string; depth: number }[] = [{ url: startUrl, depth: 0 }];
  const pages: PageRecord[] = [];

  info(`Crawling ${startUrl} (max depth ${cfg.max_depth})...`);

  while (queue.length > 0) {
    const { url, depth } = queue.shift()!;
    if (visited.has(url)) continue;
    visited.add(url);

    if (cfg.exclude_patterns.some((p: string) => url.includes(p))) continue;

    let html: string;
    try {
      const resp = await fetch(url, { redirect: "follow" });
      if (!resp.ok) {
        warn(`Skipping ${url}: HTTP ${resp.status}`);
        continue;
      }
      const ct = resp.headers.get("content-type") ?? "";
      if (!ct.includes("text/html")) continue;
      html = await resp.text();
    } catch (e) {
      warn(`Failed to fetch ${url}: ${(e as Error).message}`);
      continue;
    }

    const markdown = htmlToMarkdown(html);
    const relPath = urlToRelPath(url, baseHost);
    const dest = join(target, relPath);
    const body = `<!--\nsource_url: ${url}\nfetched_at: ${new Date().toISOString()}\n-->\n\n${markdown}\n`;
    await writeFileEnsured(dest, body);

    pages.push({
      url,
      fetched_at: new Date().toISOString(),
      bytes: body.length,
      rel_path: relPath,
    });

    if (depth < cfg.max_depth) {
      for (const link of extractLinks(html, url, baseHost)) {
        if (!visited.has(link)) queue.push({ url: link, depth: depth + 1 });
      }
    }
  }

  const manifest = {
    source_id: cfg.id,
    source_kind: cfg.kind,
    base_url: cfg.url,
    pulled_at: new Date().toISOString(),
    page_count: pages.length,
    max_depth: cfg.max_depth,
    pages: pages.map((p) => ({ url: p.url, rel_path: p.rel_path })),
  };
  await writeFileEnsured(join(target, "manifest.yaml"), yaml.dump(manifest, { lineWidth: 120 }));

  info(`Ingested ${pages.length} pages from ${startUrl}.`);
  await logEvent("ingest", `website → raw/sites/ (${pages.length} pages)`, [`base_url: ${cfg.url}`]);
}
