/**
 * `wiki elicit persona-generate [persona]` — turn the taxonomy into a question bank.
 *
 * The persona harness (in the advisor) needs realistic questions to fire at the
 * live advisor. Rather than hand-write them, we GENERATE them from the taxonomy:
 * each cell is a coverage requirement, and we ask the model for 3–5 natural
 * phrasings a real member of that persona would actually type. The bank is
 * therefore comprehensive *by construction* (every cell is represented) yet
 * reads like real user questions.
 *
 * One Claude CLI call per AREA (not per cell) — the model sees the whole area's
 * cells at once for context and returns all phrasings together.
 *
 * Output: elicitation/personas/<persona>.json — versioned alongside the taxonomy
 * it derives from. The advisor's `npm run persona` reads it via WIKI_PATH.
 *
 *   npm run elicit:persona-generate                 # operator (default)
 *   npm run elicit:persona-generate -- operator
 *   npm run elicit:persona-generate -- operator --per-cell 4
 *   npm run elicit:persona-generate -- operator --dry-run   # list cells, no LLM
 *
 * Once generated, REVIEW/curate the bank and freeze it — a stable bank is what
 * makes the harness a usable regression/eval set across model changes.
 */

import { resolve } from "node:path";
import { WIKI_ROOT } from "../config.js";
import { writeFileEnsured } from "../util/files.js";
import { info, warn, error } from "../util/log.js";
import { generate } from "../util/llm.js";
import { type Area, type FlatCell, type Persona, flatten, loadTaxonomy } from "./taxonomy.js";

const PERSONAS_DIR = resolve(WIKI_ROOT, "elicitation", "personas");

/** One entry in the generated bank — matches the advisor harness's BankQuestion. */
interface BankQuestion {
  id: string;
  area: string;
  cell: string;
  q: string;
  weight: number;
}

interface Bank {
  persona: Persona;
  description: string;
  weight: number;
  generated_by: string;
  per_cell: number;
  questions: BankQuestion[];
}

/** Short persona briefs the generator uses to voice the questions correctly. */
const PERSONA_BRIEF: Record<Persona, string> = {
  operator:
    "a government administrator who OPERATES an already-deployed OpenG2P system day to day (registry, payments/PBMS, G2P Bridge, SPAR, grievances). They are NOT engineers: no devops, no infrastructure, no source code, no architecture. They ask concrete 'how do I do X on the system' questions in plain, non-technical language, often under time pressure while handling a real case.",
  implementer:
    "an engineer with devops skills standing up and customising OpenG2P for a specific deployment. They ask about topology, Helm, data stores, integration wiring, and configuration.",
  developer:
    "a software developer working against OpenG2P — APIs, data models, module internals, extension points.",
  evaluator:
    "a decision-maker (government department or programme lead) evaluating whether OpenG2P fits their G2P programme — capabilities, scope, fit, what it does and doesn't do. Non-technical, high level.",
};

function parseArgs(argv: string[]): { persona: string; perCell: number; dryRun: boolean } {
  const positional: string[] = [];
  let perCell = 4;
  let dryRun = false;
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--per-cell") perCell = Math.max(1, Math.min(8, Number(argv[++i] ?? "4") || 4));
    else if (a === "--dry-run") dryRun = true;
    else positional.push(a);
  }
  return { persona: (positional[0] ?? "operator").toLowerCase(), perCell, dryRun };
}

const SYSTEM = (brief: string, perCell: number) =>
  `You write realistic questions that a specific user would type into an AI advisor.

The user is: ${brief}

You are given one AREA of a knowledge taxonomy and its CELLS. Each cell is a unit of knowledge the advisor must be able to deliver. For EACH cell, write ${perCell} distinct questions this user would actually ask to get that knowledge.

Rules:
- Voice: exactly how THIS user talks. For an operator: plain language, "how do I…", "where do I…", "a beneficiary…", never jargon like "endpoint", "schema", "Helm", "API" unless the user themselves would say it.
- Each question must be answerable on its own (no "as above").
- Vary the phrasings across the cell's decision axes when given (e.g. by role, channel, with/without approval) so the set probes the cell from different angles — do not just reword one question ${perCell} times.
- Stay within what the cell is about; do not drift into deployment/infrastructure/code.

Return ONLY a JSON array, no prose, no code fence:
[{"cell":"<cell-id>","questions":["...","..."]}]`;

function areaUserPrompt(area: Area): string {
  const cells = area.cells
    .map(
      (c) =>
        `- cell: ${c.id}\n  knowledge: ${c.question}\n  why: ${c.why}\n  axes: ${c.axes.join(", ") || "(none)"}\n  keywords: ${c.keywords.join(", ")}`,
    )
    .join("\n");
  return `AREA: ${area.title} (${area.id})\n\nCELLS:\n${cells}`;
}

interface GenItem {
  cell: string;
  questions: string[];
}

function parseGen(raw: string): GenItem[] {
  let t = raw.trim();
  const fence = t.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (fence) t = fence[1].trim();
  const start = t.indexOf("[");
  const end = t.lastIndexOf("]");
  if (start >= 0 && end > start) t = t.slice(start, end + 1);
  const parsed = JSON.parse(t) as unknown;
  if (!Array.isArray(parsed)) throw new Error("expected a JSON array");
  return parsed
    .filter((x): x is GenItem => !!x && typeof x === "object" && Array.isArray((x as GenItem).questions))
    .map((x) => ({ cell: String((x as GenItem).cell), questions: (x as GenItem).questions.map(String) }));
}

export async function elicitPersonaGenerate(): Promise<void> {
  const { persona, perCell, dryRun } = parseArgs(process.argv.slice(4));

  const tax = await loadTaxonomy();
  const areas = tax.areas.filter((a) => a.persona === persona);
  if (areas.length === 0) {
    error(`No areas with persona '${persona}' in the taxonomy. Known personas: ${[...new Set(tax.areas.map((a) => a.persona))].join(", ")}`);
    return;
  }
  const cells: FlatCell[] = flatten(tax).filter((c) => c.persona === persona);
  info(`elicit persona-generate: persona='${persona}' — ${areas.length} area(s), ${cells.length} cell(s), ~${perCell} question(s)/cell.`);

  if (dryRun) {
    for (const a of areas) {
      info(`  ${a.id} (w${a.weight}) — ${a.cells.length} cells`);
      for (const c of a.cells) info(`      · ${c.id}: ${c.question}`);
    }
    info(`elicit persona-generate: --dry-run, no LLM called. Would produce ~${cells.length * perCell} questions.`);
    return;
  }

  const brief = PERSONA_BRIEF[persona as Persona] ?? PERSONA_BRIEF.operator;
  const system = SYSTEM(brief, perCell);
  const cellById = new Map(cells.map((c) => [c.id, c]));
  const questions: BankQuestion[] = [];

  for (const area of areas) {
    info(`  → generating for area '${area.id}' (${area.cells.length} cells)…`);
    let items: GenItem[];
    try {
      const raw = await generate({ system, user: areaUserPrompt(area), label: `elicit:persona-${area.id}` });
      items = parseGen(raw);
    } catch (e) {
      warn(`    area '${area.id}' generation failed (${(e as Error).message}); falling back to the taxonomy question verbatim.`);
      items = area.cells.map((c) => ({ cell: c.id, questions: [c.question] }));
    }
    for (const item of items) {
      const cell = cellById.get(item.cell);
      if (!cell) {
        warn(`    generated questions for unknown cell '${item.cell}' — skipping.`);
        continue;
      }
      item.questions.forEach((q, i) => {
        questions.push({ id: `${item.cell}#${i + 1}`, area: area.id, cell: item.cell, q, weight: area.weight });
      });
    }
  }

  const bank: Bank = {
    persona: persona as Persona,
    description: brief,
    weight: Math.round(areas.reduce((s, a) => s + a.weight, 0) / areas.length),
    generated_by: "elicit persona-generate (taxonomy-derived)",
    per_cell: perCell,
    questions,
  };

  const outPath = resolve(PERSONAS_DIR, `${persona}.json`);
  await writeFileEnsured(outPath, JSON.stringify(bank, null, 2) + "\n");
  info(`elicit persona-generate: wrote ${questions.length} questions across ${cells.length} cells → ${outPath}`);
  info(`Next: review/curate the bank, then run \`npm run persona -- ${persona}\` in the advisor.`);
}
