/**
 * Parse a GitBook-style SUMMARY.md table-of-contents file into a tree.
 *
 * SUMMARY.md format example:
 *
 *   * [Introduction](README.md)
 *   * [OpenG2P Registry](products/registry/README.md)
 *     * [Concepts](products/registry/registry/concepts.md)
 *     * [Architecture](products/registry/registry/architecture.md)
 *   * [PBMS](products/pbms/README.md)
 *
 * Each line that matches `* [title](path)` becomes a node. Indentation
 * (any whitespace; deeper than parent → child) determines hierarchy.
 */

export interface SummaryNode {
  title: string;
  /** Path target as written in SUMMARY.md (relative to docs root). */
  path: string;
  children: SummaryNode[];
}

interface InternalNode extends SummaryNode {
  depth: number;
  children: InternalNode[];
}

const LINE_RE = /^(\s*)[*-]\s+\[([^\]]+)\]\(([^)]+)\)/;

export function parseSummary(content: string): SummaryNode[] {
  const root: InternalNode = { title: "", path: "", children: [], depth: -1 };
  const stack: InternalNode[] = [root];

  for (const line of content.split("\n")) {
    const m = line.match(LINE_RE);
    if (!m) continue;
    const indent = m[1].length;
    const title = m[2].trim();
    let target = m[3].trim();

    // Strip optional title attribute: [text](url "title")
    const spaceIdx = target.indexOf(" ");
    if (spaceIdx >= 0) target = target.slice(0, spaceIdx);
    // Strip angle brackets: [text](<path>)
    if (target.startsWith("<") && target.endsWith(">")) target = target.slice(1, -1);
    // Strip fragment / query
    target = target.split("#")[0].split("?")[0];

    if (!target) continue;
    // External links don't anchor wiki content; skip.
    if (/^(https?:\/\/|mailto:|tel:)/i.test(target)) continue;

    const node: InternalNode = { title, path: target, children: [], depth: indent };

    while (stack[stack.length - 1].depth >= indent) {
      stack.pop();
    }
    stack[stack.length - 1].children.push(node);
    stack.push(node);
  }

  function clean(n: InternalNode): SummaryNode {
    return { title: n.title, path: n.path, children: n.children.map(clean) };
  }
  return root.children.map(clean);
}

/**
 * Find a node anywhere in the SUMMARY tree by exact path match.
 * Returns null if no node matches.
 */
export function findByPath(tree: SummaryNode[], path: string): SummaryNode | null {
  for (const node of tree) {
    if (node.path === path) return node;
    const found = findByPath(node.children, path);
    if (found) return found;
  }
  return null;
}

function collectSubtree(node: SummaryNode, into: Set<string>, isExcluded: (p: string) => boolean): void {
  if (isExcluded(node.path)) return; // entire subtree skipped
  into.add(node.path);
  for (const child of node.children) {
    collectSubtree(child, into, isExcluded);
  }
}

export interface ExpandResult {
  /** All paths reachable from the supplied anchors, with exclude rules applied. */
  paths: Set<string>;
  /** Anchors that were not found anywhere in the SUMMARY tree. */
  missingAnchors: string[];
}

/**
 * Given a list of anchor paths, return all paths in the SUMMARY tree
 * reachable from those anchors transitively, excluding any subtree whose
 * root path matches the exclude predicate.
 */
export function expandSections(
  tree: SummaryNode[],
  anchors: string[],
  isExcluded: (path: string) => boolean,
): ExpandResult {
  const paths = new Set<string>();
  const missingAnchors: string[] = [];
  for (const anchor of anchors) {
    const node = findByPath(tree, anchor);
    if (!node) {
      missingAnchors.push(anchor);
      continue;
    }
    collectSubtree(node, paths, isExcluded);
  }
  return { paths, missingAnchors };
}
