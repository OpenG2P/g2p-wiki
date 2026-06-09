/**
 * `wiki elicit scan` — coverage + gap-ledger generator.
 *
 * For every taxonomy cell, classify wiki coverage covered/partial/gap, fold in
 * real-world evidence (research-queue, contradictions, the advisor's
 * content-gaps), score priority, and emit:
 *   elicitation/gaps/gap-ledger.json   (machine)
 *   elicitation/gaps/gap-ledger.md     (human, prioritized)
 *   elicitation/gaps/coverage.md       (per-area + the weighted "superhuman index")
 *
 * No LLM, no network — reads the wiki on disk. Mirrors lint.ts's page-walk.
 */

import { readFile } from "node:fs/promises";
import { basename, relative, resolve } from "node:path";
import matter from "gray-matter";
import { LESSONS_DIR, WIKI_DIR, WIKI_ROOT } from "../config.js";
import { walk, writeFileEnsured } from "../util/files.js";
import { info } from "../util/log.js";
import {
  loadTaxonomy,
  flatten,
  GAP_LEDGER_JSON,
  GAP_LEDGER_MD,
  COVERAGE_MD,
  type FlatCell,
} from "./taxonomy.js";

type Status = "covered" | "partial" | "gap";
const DEFICIT: Record<Status, number> = { gap: 3, partial: 1, covered: 0 };

interface WikiPageLite {
  slug: string;
  type: string;
  title: string;
  titleLower: string;
  tags: string[];
  confidence: string;
  /** Only promoted lessons carry this — the taxonomy cell they answer. */
  cell?: string;
  bodyLower: string;
}

interface Candidate {
  slug: string;
  type: string;
  confidence: string;
  strength: number;
  via: string[];
}

interface EvidenceHit {
  source: string;
  snippet: string;
}

interface LedgerEntry {
  id: string;
  area: string;
  areaTitle: string;
  title: string;
  status: Status;
  priority: number;
  weight: number;
  tacit_likely: boolean;
  why: string;
  axes: string[];
  candidate_pages: { slug: string; confidence: string; strength: number; via: string[] }[];
  evidence: EvidenceHit[];
  elicit: string[];
  artifacts: string[];
}

async function parsePageFile(f: string, baseDir: string): Promise<WikiPageLite> {
  const parsed = matter(await readFile(f, "utf8"));
  const fm = parsed.data as Record<string, unknown>;
  const title = typeof fm.title === "string" ? fm.title : "";
  return {
    slug: typeof fm.slug === "string" ? fm.slug : relative(baseDir, f),
    type: typeof fm.type === "string" ? fm.type : "",
    title,
    titleLower: title.toLowerCase(),
    tags: Array.isArray(fm.tags) ? fm.tags.map((t) => String(t).toLowerCase()) : [],
    confidence: typeof fm.confidence === "string" ? fm.confidence : "",
    cell: typeof fm.cell === "string" ? fm.cell : undefined,
    bodyLower: parsed.content.toLowerCase(),
  };
}

const META_FILES = new Set(["log.md", "index.md", "overview.md", "contradictions.md", "research-queue.md"]);
const META_TYPES = new Set(["index", "log", "overview", "contradictions", "research-queue"]);

async function loadWikiPages(): Promise<WikiPageLite[]> {
  const out: WikiPageLite[] = [];
  // Synthesised wiki content pages — skip meta/nav files (index/log/overview/
  // contradictions/research-queue) so coverage reflects real knowledge pages.
  for await (const f of walk(WIKI_DIR)) {
    if (!f.endsWith(".md")) continue;
    if (META_FILES.has(basename(f))) continue;
    const pg = await parsePageFile(f, WIKI_DIR);
    if (META_TYPES.has(pg.type)) continue;
    out.push(pg);
  }
  // Promoted lessons count toward coverage; un-promoted lessons/proposed/ do NOT.
  // Exclude any path with a `proposed` segment (skips the dir before recursing).
  for await (const f of walk(LESSONS_DIR, (p) => /(^|[\\/])proposed([\\/]|$)/.test(p))) {
    if (f.endsWith(".md")) out.push(await parsePageFile(f, LESSONS_DIR));
  }
  return out;
}

function matchCell(cell: FlatCell, pages: WikiPageLite[]): Candidate[] {
  const cands: Candidate[] = [];
  for (const pg of pages) {
    let score = 0;
    const via: string[] = [];
    if (pg.cell && pg.cell === cell.id) {
      score += 100;
      via.push("cell");
    }
    if (cell.expect_slugs.includes(pg.slug)) {
      score += 100;
      via.push("slug");
    }
    const tagOverlap = cell.expect_tags.filter((t) => pg.tags.includes(t));
    if (tagOverlap.length) {
      score += 10 * tagOverlap.length;
      via.push(`tags:${tagOverlap.join("+")}`);
    }
    let titleKw = 0;
    let bodyKw = 0;
    for (const kw of cell.keywords) {
      if (!kw) continue;
      if (pg.titleLower.includes(kw)) titleKw++;
      else if (pg.bodyLower.includes(kw)) bodyKw++;
    }
    if (titleKw) {
      score += 15 * titleKw;
      via.push(`title-kw:${titleKw}`);
    }
    if (bodyKw) {
      score += Math.min(bodyKw, 5) * 3;
      via.push(`body-kw:${bodyKw}`);
    }
    if (score >= 10) {
      cands.push({ slug: pg.slug, type: pg.type, confidence: pg.confidence, strength: score, via });
    }
  }
  cands.sort((a, b) => b.strength - a.strength);
  return cands.slice(0, 5);
}

function classify(cell: FlatCell, cands: Candidate[]): Status {
  if (cands.length === 0) return "gap";
  const best = cands[0];
  const strongConfidence = best.confidence === "high" || best.confidence === "medium";
  const strongMatch = best.via.includes("slug") || best.strength >= 25;
  let status: Status = strongMatch && strongConfidence ? "covered" : "partial";
  // Tacit-likely cells can't be "covered" by a codified doc alone — the
  // experiential knowledge isn't in a source/concept/entity page. Only a
  // promoted lesson (or an explicitly experiential page) closes them.
  if (status === "covered" && cell.tacit_likely) {
    const hasLesson = cands.some((c) => c.type === "lesson" || c.slug.startsWith("lesson"));
    if (!hasLesson) status = "partial";
  }
  return status;
}

interface EvidenceSource {
  source: string;
  text: string;
}

async function loadEvidence(): Promise<EvidenceSource[]> {
  const out: EvidenceSource[] = [];
  const candidates: [string, string][] = [
    ["research-queue", resolve(WIKI_DIR, "research-queue.md")],
    ["contradictions", resolve(WIKI_DIR, "contradictions.md")],
    [
      "content-gaps",
      process.env.ELICIT_CONTENT_GAPS ?? resolve(WIKI_ROOT, "..", "g2p-advisor-v2", "content-gaps.md"),
    ],
    ["content-gaps", resolve(WIKI_ROOT, "content-gaps.md")],
  ];
  const seenPaths = new Set<string>();
  for (const [src, p] of candidates) {
    if (seenPaths.has(p)) continue;
    seenPaths.add(p);
    try {
      const t = await readFile(p, "utf8");
      out.push({ source: src, text: t });
    } catch {
      // absent — fine
    }
  }
  return out;
}

function evidenceFor(cell: FlatCell, ev: EvidenceSource[]): EvidenceHit[] {
  const hits: EvidenceHit[] = [];
  const seen = new Set<string>();
  for (const e of ev) {
    // Split into entry-ish blocks at markdown headings; match keywords per block.
    const blocks = e.text.split(/\n(?=#{2,4}\s)/);
    for (const b of blocks) {
      const bl = b.toLowerCase();
      if (!cell.keywords.some((kw) => kw && bl.includes(kw))) continue;
      const firstLine = b.split("\n").find((l) => l.trim()) ?? "";
      const snippet = firstLine.replace(/^#+\s*/, "").replace(/\*\*/g, "").trim().slice(0, 120);
      const key = e.source + "|" + snippet;
      if (seen.has(key)) continue;
      seen.add(key);
      hits.push({ source: e.source, snippet });
    }
  }
  return hits.slice(0, 6);
}

function buildLedger(cells: FlatCell[], pages: WikiPageLite[], ev: EvidenceSource[]): LedgerEntry[] {
  const entries: LedgerEntry[] = [];
  for (const cell of cells) {
    const cands = matchCell(cell, pages);
    const status = classify(cell, cands);
    const evidence = evidenceFor(cell, ev);
    const priority = cell.weight * DEFICIT[status] * (1 + evidence.length);
    entries.push({
      id: cell.id,
      area: cell.area,
      areaTitle: cell.areaTitle,
      title: cell.question,
      status,
      priority,
      weight: cell.weight,
      tacit_likely: cell.tacit_likely,
      why: cell.why,
      axes: cell.axes,
      candidate_pages: cands.map((c) => ({
        slug: c.slug,
        confidence: c.confidence,
        strength: c.strength,
        via: c.via,
      })),
      evidence,
      elicit: cell.elicit,
      artifacts: cell.artifacts,
    });
  }
  entries.sort((a, b) => b.priority - a.priority || b.weight - a.weight || a.id.localeCompare(b.id));
  return entries;
}

function statusIcon(s: Status): string {
  return s === "gap" ? "🔴 gap" : s === "partial" ? "🟡 partial" : "🟢 covered";
}

function renderLedgerMd(entries: LedgerEntry[]): string {
  const today = new Date().toISOString().slice(0, 10);
  const total = entries.length;
  const counts = { gap: 0, partial: 0, covered: 0 } as Record<Status, number>;
  for (const e of entries) counts[e.status]++;

  const lines: string[] = [];
  lines.push(`# Gap Ledger`);
  lines.push("");
  lines.push(`_Generated by \`wiki elicit scan\` on ${today}. Regenerated each run — do not hand-edit._`);
  lines.push("");
  lines.push(
    `**${total} cells** — 🔴 ${counts.gap} gap · 🟡 ${counts.partial} partial · 🟢 ${counts.covered} covered. ` +
      `Priority = area-weight × deficit × (1 + evidence). Top of the list = elicit first.`,
  );
  lines.push("");
  lines.push(`## Top priorities`);
  lines.push("");
  lines.push(`| # | Cell | Area | Status | Prio | Tacit | Top match | Evidence |`);
  lines.push(`|---|------|------|--------|------|-------|-----------|----------|`);
  const open = entries.filter((e) => e.status !== "covered");
  open.slice(0, 30).forEach((e, i) => {
    const top = e.candidate_pages[0] ? `${e.candidate_pages[0].slug} (${e.candidate_pages[0].confidence || "?"})` : "—";
    lines.push(
      `| ${i + 1} | \`${e.id}\` | ${e.area} | ${statusIcon(e.status)} | ${e.priority} | ${e.tacit_likely ? "yes" : "—"} | ${top} | ${e.evidence.length || "—"} |`,
    );
  });
  lines.push("");
  lines.push(`## By area`);
  lines.push("");
  const byArea = new Map<string, LedgerEntry[]>();
  for (const e of entries) {
    if (!byArea.has(e.areaTitle)) byArea.set(e.areaTitle, []);
    byArea.get(e.areaTitle)!.push(e);
  }
  for (const [areaTitle, es] of byArea) {
    const c = { gap: 0, partial: 0, covered: 0 } as Record<Status, number>;
    for (const e of es) c[e.status]++;
    lines.push(`### ${areaTitle}  —  🔴 ${c.gap} · 🟡 ${c.partial} · 🟢 ${c.covered}`);
    lines.push("");
    for (const e of es) {
      lines.push(`- ${statusIcon(e.status)} **\`${e.id}\`** (prio ${e.priority}${e.tacit_likely ? ", tacit" : ""}) — ${e.title}`);
    }
    lines.push("");
  }
  return lines.join("\n");
}

function renderCoverageMd(entries: LedgerEntry[]): string {
  const today = new Date().toISOString().slice(0, 10);
  const byArea = new Map<string, { weight: number; cells: LedgerEntry[] }>();
  for (const e of entries) {
    if (!byArea.has(e.areaTitle)) byArea.set(e.areaTitle, { weight: e.weight, cells: [] });
    byArea.get(e.areaTitle)!.cells.push(e);
  }
  const credit = (s: Status) => (s === "covered" ? 1 : s === "partial" ? 0.5 : 0);

  let wTotal = 0;
  let wCovered = 0;
  const rows: string[] = [];
  for (const [areaTitle, { weight, cells }] of byArea) {
    const c = { gap: 0, partial: 0, covered: 0 } as Record<Status, number>;
    let aTotal = 0;
    let aCov = 0;
    for (const e of cells) {
      c[e.status]++;
      aTotal += weight;
      aCov += credit(e.status) * weight;
    }
    wTotal += aTotal;
    wCovered += aCov;
    const pct = aTotal ? Math.round((aCov / aTotal) * 100) : 0;
    rows.push(`| ${areaTitle} | ${weight} | ${cells.length} | ${c.covered} | ${c.partial} | ${c.gap} | ${pct}% |`);
  }
  const indexPct = wTotal ? Math.round((wCovered / wTotal) * 100) : 0;

  const lines: string[] = [];
  lines.push(`# Coverage — the "superhuman index"`);
  lines.push("");
  lines.push(`_Generated by \`wiki elicit scan\` on ${today}._`);
  lines.push("");
  lines.push(
    `## Superhuman index: **${indexPct}%**  (weighted coverage at confidence ≥ medium; partials count half)`,
  );
  lines.push("");
  lines.push(`Track this number across snapshots — it is the program's headline progress metric.`);
  lines.push("");
  lines.push(`| Area | Weight | Cells | 🟢 | 🟡 | 🔴 | Coverage |`);
  lines.push(`|------|--------|-------|----|----|----|----------|`);
  lines.push(...rows);
  return lines.join("\n");
}

export async function elicitScan(): Promise<void> {
  const tax = await loadTaxonomy();
  const cells = flatten(tax);
  info(`elicit scan: ${cells.length} taxonomy cells across ${tax.areas.length} areas.`);

  const pages = await loadWikiPages();
  info(`elicit scan: loaded ${pages.length} wiki pages.`);
  const ev = await loadEvidence();
  info(`elicit scan: evidence sources present: ${ev.map((e) => e.source).join(", ") || "none"}.`);

  const entries = buildLedger(cells, pages, ev);
  const counts = { gap: 0, partial: 0, covered: 0 } as Record<Status, number>;
  for (const e of entries) counts[e.status]++;

  await writeFileEnsured(GAP_LEDGER_JSON, JSON.stringify({ generated: new Date().toISOString(), entries }, null, 2) + "\n");
  await writeFileEnsured(GAP_LEDGER_MD, renderLedgerMd(entries) + "\n");
  await writeFileEnsured(COVERAGE_MD, renderCoverageMd(entries) + "\n");

  info(`elicit scan: 🔴 ${counts.gap} gap · 🟡 ${counts.partial} partial · 🟢 ${counts.covered} covered.`);
  info(`elicit scan: wrote gap-ledger.{json,md} + coverage.md under elicitation/gaps/.`);
  const top = entries.filter((e) => e.status !== "covered").slice(0, 8);
  info(`elicit scan: top priorities →`);
  for (const e of top) {
    info(`   [prio ${e.priority}] ${e.status} ${e.id}${e.tacit_likely ? " (tacit)" : ""}`);
  }
}
