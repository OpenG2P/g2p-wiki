/** The wiki tools behind the MCP tools: each takes JSON arguments and returns JSON text. */

import { getWikiClient, type PageType } from "./wiki";

const PAGE_BODY_TRUNCATE = 30_000;
const RAW_BODY_TRUNCATE = 30_000;
// Most pages fit whole; the few longer ones are read with wiki_get_page.
const TOP_PAGE_TRUNCATE = 12_000;
const GREP_MAX_HITS = 60;

/** Execute one wiki tool by name. */
export async function dispatchTool(name: string, argsJson: string): Promise<string> {
  let parsed: Record<string, unknown>;
  try {
    parsed = JSON.parse(argsJson);
  } catch (e) {
    return JSON.stringify({ error: `failed to parse tool arguments: ${(e as Error).message}` });
  }

  const wiki = getWikiClient();

  try {
    if (name === "wiki_get_page") {
      const slug = String(parsed.slug ?? "");
      const page = await wiki.getPage(slug);
      if (!page) {
        return JSON.stringify({ found: false, slug });
      }
      // Truncate body to keep tool response from blowing context.
      const body =
        page.body.length > PAGE_BODY_TRUNCATE
          ? `${page.body.slice(0, PAGE_BODY_TRUNCATE)}\n\n…[truncated]`
          : page.body;
      return JSON.stringify({
        found: true,
        slug: page.slug,
        type: page.type,
        title: page.title,
        body,
        meta: page.meta,
      });
    }

    if (name === "wiki_search") {
      const query = String(parsed.query ?? "");
      const rawLimit = typeof parsed.limit === "number" ? parsed.limit : 15;
      const limit = Math.max(1, Math.min(40, rawLimit));
      const hits = await wiki.search(query, limit);
      // Auto-fetch the top-ranked page's body and inline it. Small models often
      // skip wiki_get_page and answer from the 200-char excerpt alone — wrongly
      // concluding "the wiki doesn't cover this" even when the answer sits in
      // the #1 hit's body (the IIITB "where is OpenG2P based" case). Inlining the
      // top page removes the dependence on the model choosing to open it. Capped
      // to bound token cost; the model still opens others via wiki_get_page.
      let top_page: { slug: string; title: string; body: string } | undefined;
      if (hits.length > 0) {
        const page = await wiki.getPage(hits[0].slug);
        if (page) {
          const CAP = TOP_PAGE_TRUNCATE;
          const body = page.body.length > CAP ? `${page.body.slice(0, CAP)}\n…[truncated — wiki_get_page for full body]` : page.body;
          top_page = { slug: page.slug, title: page.title, body };
        }
      }
      return JSON.stringify({ query, limit, hits, top_page });
    }

    if (name === "wiki_list_by_type") {
      const type = String(parsed.type ?? "") as PageType;
      const valid: PageType[] = ["concept", "entity", "source", "comparison", "playbook", "flow"];
      if (!valid.includes(type)) {
        return JSON.stringify({ error: `invalid type: ${type}. valid: ${valid.join(", ")}` });
      }
      const pages = await wiki.listByType(type);
      return JSON.stringify({ type, count: pages.length, pages });
    }

    if (name === "wiki_grep") {
      const pattern = String(parsed.pattern ?? "");
      if (!pattern) return JSON.stringify({ error: "pattern is required" });
      const pathPrefix =
        typeof parsed.pathPrefix === "string" ? parsed.pathPrefix : undefined;
      const maxHits =
        typeof parsed.maxHits === "number" ? parsed.maxHits : GREP_MAX_HITS;
      const contextLines =
        typeof parsed.contextLines === "number" ? parsed.contextLines : 2;
      const hits = await wiki.grep(pattern, { pathPrefix, maxHits, contextLines });
      return JSON.stringify({ pattern, pathPrefix, count: hits.length, hits });
    }

    if (name === "wiki_read_raw") {
      const path = String(parsed.path ?? "");
      if (!path) return JSON.stringify({ error: "path is required" });
      const file = await wiki.readRaw(path);
      if (!file) return JSON.stringify({ found: false, path });
      const body =
        file.body.length > RAW_BODY_TRUNCATE
          ? `${file.body.slice(0, RAW_BODY_TRUNCATE)}\n\n…[truncated]`
          : file.body;
      return JSON.stringify({ found: true, path: file.path, body });
    }

    return JSON.stringify({ error: `unknown tool: ${name}` });
  } catch (e) {
    return JSON.stringify({ error: `tool execution failed: ${(e as Error).message}` });
  }
}

/**
 * Slice a playbook to one phase: "## Phase N:" up to "## Phase N+1:". Falls
 * back to the full document if the phase header isn't found.
 */
export function sliceByPhaseHeader(text: string, phase: number): string {
  const startRe = new RegExp(`^## Phase ${phase}:`, "m");
  const start = text.match(startRe);
  if (!start || start.index === undefined) return text;
  const after = text.slice(start.index);
  const nextRe = new RegExp(`^## Phase ${phase + 1}:`, "m");
  const next = after.match(nextRe);
  if (!next || next.index === undefined) return after;
  return after.slice(0, next.index);
}
