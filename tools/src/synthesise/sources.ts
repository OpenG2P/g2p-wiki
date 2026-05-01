import { readFile } from "node:fs/promises";
import { basename, join, relative, resolve } from "node:path";
import { RAW_DIR, SYNTHESISE_INCLUDE_PREFIX, WIKI_DIR } from "../config.js";
import { rel, walk, writeFileEnsured } from "../util/files.js";
import { info, logEvent, warn } from "../util/log.js";
import { generate, stripFences } from "../util/llm.js";
import { buildSystemPrompt } from "../util/claudeMd.js";
import { rebuildIndex } from "../rebuildIndex.js";

const PASS_DIRECTIVE = `You are an editor for the OpenG2P wiki running the SOURCE synthesis pass.

For this call, your job is to read one ingested source document and produce a single wiki page of \`type: source\` that summarises it. The page is consumed by an automated advisor and by future synthesis passes — it must be precise, structured, and free of invention.

Output a complete markdown file with YAML frontmatter and a body, following the source-page schema documented in CLAUDE.md (frontmatter conventions, the source body sections, and the confidence rules). Output ONLY the markdown — no commentary, no fences.

The user message contains:
- The source kind (\`gitbook\`, \`sites\`)
- The source's rel_path under raw/
- A suggested slug for the new page
- The full source content`;

interface Job {
  inputAbs: string;
  inputRel: string;
  sourceKind: "gitbook" | "sites";
}

function slugify(s: string): string {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

async function buildJobList(): Promise<Job[]> {
  const jobs: Job[] = [];

  const gitbookRoot = resolve(RAW_DIR, "gitbook");
  for await (const f of walk(gitbookRoot, (p) => p.endsWith("manifest.yaml"))) {
    if (!f.endsWith(".md")) continue;
    jobs.push({ inputAbs: f, inputRel: rel(RAW_DIR, f), sourceKind: "gitbook" });
  }

  const sitesRoot = resolve(RAW_DIR, "sites");
  for await (const f of walk(sitesRoot, (p) => p.endsWith("manifest.yaml"))) {
    if (!f.endsWith(".md")) continue;
    jobs.push({ inputAbs: f, inputRel: rel(RAW_DIR, f), sourceKind: "sites" });
  }

  if (SYNTHESISE_INCLUDE_PREFIX) {
    const before = jobs.length;
    const filtered = jobs.filter((j) => j.inputRel.startsWith(SYNTHESISE_INCLUDE_PREFIX));
    info(`Filter SYNTHESISE_INCLUDE_PREFIX='${SYNTHESISE_INCLUDE_PREFIX}': ${before} → ${filtered.length} jobs.`);
    return filtered;
  }

  return jobs;
}

async function synthesiseOne(job: Job, system: string): Promise<void> {
  const text = await readFile(job.inputAbs, "utf8");
  const trimmed = text.length > 60_000 ? `${text.slice(0, 60_000)}\n\n... [truncated]` : text;

  const slugBase = slugify(`${job.sourceKind}-${basename(job.inputRel, ".md")}`);
  const target = resolve(WIKI_DIR, "sources", `source-${slugBase}.md`);

  const userPrompt = [
    `Source kind: ${job.sourceKind}`,
    `Source rel_path: ${job.inputRel}`,
    `Suggested slug: source-${slugBase}`,
    "",
    "Source content follows below the line.",
    "----",
    trimmed,
  ].join("\n");

  let output: string;
  try {
    output = stripFences(await generate({ system, user: userPrompt }));
  } catch (e) {
    warn(`Generation failed for ${job.inputRel}: ${(e as Error).message}`);
    return;
  }

  await writeFileEnsured(target, output.endsWith("\n") ? output : `${output}\n`);
  info(`source page → ${relative(WIKI_DIR, target)}`);
}

export async function synthesiseSources(): Promise<void> {
  const jobs = await buildJobList();
  info(`Synthesising ${jobs.length} source pages.`);

  const system = await buildSystemPrompt(PASS_DIRECTIVE);

  for (const job of jobs) {
    await synthesiseOne(job, system);
  }

  await logEvent("synthesise", `sources → wiki/sources/ (${jobs.length} pages)`);
  await rebuildIndex();
}
