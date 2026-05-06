/**
 * Extract structured external references from raw source content.
 *
 * Some external systems are linked from wiki content but not (yet) ingested
 * as their own source kind. The most important example is Jira: many gitbook
 * pages point to Atlassian issues for "Known issues", "TODO", "Work in
 * Progress", or sub-task trees. Until we ingest those issues as a
 * first-class source (Layer 2 — see openg2p-documentation/tools/g2p-wikillm/automation-todo.md),
 * the minimum useful behaviour is to make every referenced URL clickable in
 * advisor responses.
 *
 * This module scans raw text for known external-system URL patterns and
 * returns deduplicated structured records. Synthesis stamps the result into
 * each source page's `external_refs:` frontmatter; the advisor prompt knows
 * to surface them when answering.
 *
 * Currently recognised:
 * - Atlassian Jira issues — `https://<host>.atlassian.net/browse/<KEY>`
 *
 * The shape is deliberately extensible: adding a new system means adding a
 * new pattern + extractor without changing callers.
 */

export type ExternalRefKind = "jira";

export interface ExternalRef {
  kind: ExternalRefKind;
  /** System-specific identifier (e.g. issue key for Jira). */
  key: string;
  /** Canonical public URL. */
  url: string;
}

// `https://<sub>.atlassian.net/browse/<KEY>` where KEY is `<PROJECT>-<NUMBER>`.
// `<sub>` is captured so we preserve the host (different orgs use different
// subdomains, e.g. `mosip.atlassian.net` vs `openg2p.atlassian.net`).
const JIRA_RE = /https:\/\/([a-z0-9-]+)\.atlassian\.net\/browse\/([A-Z][A-Z0-9_]*-\d+)\b/gi;

/**
 * Extract all recognised external references from a chunk of text. Order is
 * preserved on first occurrence; duplicates (same URL) are removed.
 */
export function extractExternalRefs(text: string): ExternalRef[] {
  const seen = new Set<string>();
  const out: ExternalRef[] = [];

  // Jira / Atlassian issues.
  for (const m of text.matchAll(JIRA_RE)) {
    const host = m[1].toLowerCase();
    const key = m[2].toUpperCase();
    const url = `https://${host}.atlassian.net/browse/${key}`;
    if (seen.has(url)) continue;
    seen.add(url);
    out.push({ kind: "jira", key, url });
  }

  return out;
}
