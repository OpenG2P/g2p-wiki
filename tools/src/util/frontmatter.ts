import matter from "gray-matter";

export type WikiPageType = "concept" | "entity" | "source" | "comparison" | "playbook" | "flow" | "glossary" | "index" | "log" | "overview" | "research-queue" | "contradictions";
export type Confidence = "high" | "medium" | "low" | "needs-review";

export interface WikiFrontmatter {
  title: string;
  type: WikiPageType;
  slug: string;
  sources: string[];
  related: string[];
  tags: string[];
  created: string;
  updated: string;
  confidence: Confidence;
  /**
   * SHA-256 of the raw input that produced this page, captured at
   * synthesis time. Used by incremental synthesis to skip pages whose
   * input is unchanged. Optional — pages without it are treated as
   * needing re-synthesis.
   */
  source_hash?: string;
  [k: string]: unknown;
}

export interface ParsedWikiPage {
  frontmatter: WikiFrontmatter;
  body: string;
  raw: string;
}

export function parseWikiPage(text: string): ParsedWikiPage {
  const parsed = matter(text);
  return {
    frontmatter: parsed.data as WikiFrontmatter,
    body: parsed.content,
    raw: text,
  };
}

export function serialiseWikiPage(fm: WikiFrontmatter, body: string): string {
  return matter.stringify(body.trimStart(), fm as object);
}

export function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

export function requiredFrontmatterFields(): readonly (keyof WikiFrontmatter)[] {
  return ["title", "type", "slug", "sources", "related", "tags", "created", "updated", "confidence"] as const;
}
