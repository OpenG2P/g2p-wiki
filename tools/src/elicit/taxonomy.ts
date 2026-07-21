/**
 * Loader + types for the deployment-knowledge taxonomy.
 *
 * The taxonomy (elicitation/taxonomy.yaml) is the completeness spec for a
 * superhuman OpenG2P-deployment advisor: areas (weighted by deployment impact)
 * → cells (units of knowledge). The scanner classifies every cell against the
 * wiki; the guide generator turns gaps into expert interview guides.
 */

import yaml from "js-yaml";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { WIKI_ROOT } from "../config.js";

export const ELICIT_DIR = resolve(WIKI_ROOT, "elicitation");
export const TAXONOMY_PATH = resolve(ELICIT_DIR, "taxonomy.yaml");
export const GAPS_DIR = resolve(ELICIT_DIR, "gaps");
export const INTERVIEWS_DIR = resolve(ELICIT_DIR, "interviews");
export const GAP_LEDGER_JSON = resolve(GAPS_DIR, "gap-ledger.json");
export const GAP_LEDGER_MD = resolve(GAPS_DIR, "gap-ledger.md");
export const COVERAGE_MD = resolve(GAPS_DIR, "coverage.md");

export interface Cell {
  id: string;
  question: string;
  why: string;
  tacit_likely: boolean;
  axes: string[];
  keywords: string[];
  expect_tags: string[];
  expect_slugs: string[];
  elicit: string[];
  artifacts: string[];
}

/** The audience an area serves. The original taxonomy is entirely deployment /
 * devops knowledge → `implementer`; operator areas ("how do I do X on the
 * running system") are a distinct persona with no devops or concept content. */
export type Persona = "evaluator" | "developer" | "implementer" | "operator";

export interface Area {
  id: string;
  title: string;
  weight: number;
  persona: Persona;
  cells: Cell[];
}

export interface Taxonomy {
  version: number;
  areas: Area[];
}

/** A cell flattened with its area's id/title/weight/persona, for scanning. */
export interface FlatCell extends Cell {
  area: string;
  areaTitle: string;
  weight: number;
  persona: Persona;
}

function strArr(v: unknown, lower = false): string[] {
  if (!Array.isArray(v)) return [];
  return v.map((x) => (lower ? String(x).toLowerCase() : String(x)));
}

function normCell(raw: Record<string, unknown>): Cell {
  return {
    id: String(raw.id),
    question: String(raw.question ?? ""),
    why: String(raw.why ?? ""),
    tacit_likely: Boolean(raw.tacit_likely),
    axes: strArr(raw.axes),
    keywords: strArr(raw.keywords, true),
    expect_tags: strArr(raw.expect_tags, true),
    expect_slugs: strArr(raw.expect_slugs),
    elicit: strArr(raw.elicit),
    artifacts: strArr(raw.artifacts),
  };
}

export async function loadTaxonomy(): Promise<Taxonomy> {
  const text = await readFile(TAXONOMY_PATH, "utf8");
  const doc = yaml.load(text) as Record<string, unknown> | null;
  if (!doc || !Array.isArray(doc.areas)) {
    throw new Error(`taxonomy.yaml: missing or invalid 'areas' (looked at ${TAXONOMY_PATH})`);
  }
  const VALID_PERSONAS: Persona[] = ["evaluator", "developer", "implementer", "operator"];
  const areas: Area[] = (doc.areas as Record<string, unknown>[]).map((a) => {
    // The original taxonomy predates personas and is all deployment/devops
    // knowledge, so an untagged area is `implementer` by definition.
    const p = typeof a.persona === "string" ? a.persona.toLowerCase() : "implementer";
    const persona = (VALID_PERSONAS as string[]).includes(p) ? (p as Persona) : "implementer";
    return {
      id: String(a.id),
      title: String(a.title ?? a.id),
      weight: Number(a.weight ?? 3),
      persona,
      cells: Array.isArray(a.cells) ? (a.cells as Record<string, unknown>[]).map(normCell) : [],
    };
  });

  const seen = new Set<string>();
  for (const a of areas) {
    for (const c of a.cells) {
      if (seen.has(c.id)) throw new Error(`taxonomy.yaml: duplicate cell id '${c.id}'`);
      seen.add(c.id);
    }
  }
  return { version: Number(doc.version ?? 1), areas };
}

export function flatten(tax: Taxonomy): FlatCell[] {
  const out: FlatCell[] = [];
  for (const a of tax.areas) {
    for (const c of a.cells) {
      out.push({ ...c, area: a.id, areaTitle: a.title, weight: a.weight, persona: a.persona });
    }
  }
  return out;
}
