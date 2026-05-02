/**
 * Extract markdown links from a page and classify each according to whether
 * the link target is in scope, out of scope, excluded, broken, etc.
 *
 * Used by ingest:gitbook to produce a report of links pointing outside the
 * configured GITBOOK_INCLUDE_SECTIONS scope.
 */

import { posix } from "node:path";

export type LinkClassification =
  | "in-scope"
  | "out-of-scope"
  | "excluded"
  | "broken"
  | "external"
  | "anchor"
  | "asset";

export interface ClassifiedLink {
  text: string;
  rawTarget: string;
  resolved: string | null;
  classification: LinkClassification;
}

// Negative lookbehind `(?<!\!)` skips image links `![alt](src)`.
const LINK_RE = /(?<!!)\[([^\]]*)\]\(([^)]+)\)/g;

export function classifyLinksInPage(args: {
  pageContent: string;
  pageRelPath: string;
  inScope: Set<string>;
  allSourcePaths: Set<string>;
  isExcluded: (p: string) => boolean;
}): ClassifiedLink[] {
  const out: ClassifiedLink[] = [];
  for (const match of args.pageContent.matchAll(LINK_RE)) {
    const text = match[1];
    const rawTarget = match[2].trim();
    const { resolved, classification } = classifyTarget(
      rawTarget,
      args.pageRelPath,
      args.inScope,
      args.allSourcePaths,
      args.isExcluded,
    );
    out.push({ text, rawTarget, resolved, classification });
  }
  return out;
}

function classifyTarget(
  raw: string,
  fromPath: string,
  inScope: Set<string>,
  allSourcePaths: Set<string>,
  isExcluded: (p: string) => boolean,
): { resolved: string | null; classification: LinkClassification } {
  if (!raw) return { resolved: null, classification: "anchor" };

  let target = raw;

  // Strip optional title attribute: [text](url "title") or [text](url 'title')
  const spaceIdx = target.search(/\s/);
  if (spaceIdx >= 0) target = target.slice(0, spaceIdx);

  // Strip angle brackets: [text](<path with spaces>)
  if (target.startsWith("<") && target.endsWith(">")) target = target.slice(1, -1);

  if (/^(https?:\/\/|mailto:|tel:|ftp:)/i.test(target)) {
    return { resolved: null, classification: "external" };
  }

  if (target.startsWith("#")) {
    return { resolved: null, classification: "anchor" };
  }

  // Strip fragment / query for path resolution
  const cleaned = target.split("#")[0].split("?")[0];
  if (!cleaned) return { resolved: null, classification: "anchor" };

  // Resolve relative to current page's directory.
  const fromDir = posix.dirname(fromPath);
  // posix.resolve treats the first argument as the working dir if it begins
  // with /, so we anchor to /<fromDir> then strip the leading slash.
  let resolved = posix.resolve("/" + fromDir, cleaned).slice(1);

  // GitBook folder convention: `path/` or `path` ending in a directory name
  // resolves to `path/README.md`.
  if (resolved.endsWith("/")) {
    resolved = resolved + "README.md";
  } else if (!resolved.split("/").pop()?.includes(".")) {
    // Path with no extension at the leaf — likely a folder reference.
    resolved = resolved + "/README.md";
  }

  // Asset filter: anything that's clearly not a markdown page.
  if (!resolved.endsWith(".md")) {
    return { resolved, classification: "asset" };
  }

  if (inScope.has(resolved)) return { resolved, classification: "in-scope" };
  if (isExcluded(resolved)) return { resolved, classification: "excluded" };
  if (allSourcePaths.has(resolved)) return { resolved, classification: "out-of-scope" };
  return { resolved, classification: "broken" };
}
