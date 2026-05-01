import { readdir, readFile } from "node:fs/promises";
import { join, relative, resolve } from "node:path";
import matter from "gray-matter";
import { WIKI_DIR } from "../config.js";
import { writeFileEnsured } from "../util/files.js";
import { info, logEvent, warn } from "../util/log.js";
import { generate, stripFences } from "../util/llm.js";
import { buildSystemPrompt } from "../util/claudeMd.js";
import { rebuildIndex } from "../rebuildIndex.js";

const PASS_DIRECTIVE = `You are an editor for the OpenG2P wiki running the CROSS-REPO synthesis pass.

For this call, you are given a list of entity pages (each describing one OpenG2P repository or external system). Your job is to produce concept and comparison pages that capture cross-cutting structure — clusters of related entities, abstract ideas that span multiple entities, and architectural relationships visible only when several entities are read together.

Output ONE OR MORE complete markdown files. Each file is a self-contained page with YAML frontmatter and a body, following the page-type schema documented in CLAUDE.md (specifically the schemas for \`type: concept\` and \`type: comparison\`). Separate multiple files with a single line containing exactly:

===END-OF-FILE===

CRITICAL OUTPUT RULES:
- Each file must begin with the literal characters \`---\` (the frontmatter marker) on its first line — no preamble between files, no commentary.
- No \`\`\` fences around the output.
- When you reference an entity with \`[[...]]\`, use the EXACT slug as it appears in the entity's frontmatter (the slug field in the ENTITY block you were given). Do not shorten or abbreviate. The lint pass will fail otherwise.

Strict rules:
- Do NOT invent facts not visible in the entity pages.
- Use [[wiki-link]] syntax to reference other wiki pages. Reference entity pages by their slug (e.g., [[entity-social-registry]]). The lint pass will verify links resolve.
- Set confidence honestly per page, per CLAUDE.md.
- Produce only the pages you have evidence for. Quality over quantity.

You decide:
- Which clusters of entities form a meaningful comparison (e.g., all SPAR-related repos; all registry-related repos).
- Which abstract ideas mentioned across multiple entities deserve a concept page (e.g., eligibility, identifier resolution, tokenization).`;

interface EntitySummary {
  slug: string;
  title: string;
  filepath: string;
  body: string;
}

async function loadEntities(): Promise<EntitySummary[]> {
  const dir = resolve(WIKI_DIR, "entities");
  let names: string[];
  try {
    names = await readdir(dir);
  } catch {
    return [];
  }

  const out: EntitySummary[] = [];
  for (const name of names) {
    if (!name.endsWith(".md")) continue;
    const fp = join(dir, name);
    const text = await readFile(fp, "utf8");
    const parsed = matter(text);
    const fm = parsed.data as { slug?: string; title?: string };
    out.push({
      slug: fm.slug ?? name.replace(/\.md$/, ""),
      title: fm.title ?? name,
      filepath: fp,
      body: parsed.content,
    });
  }
  return out;
}

function buildEntityCorpus(entities: EntitySummary[], charBudget: number): string {
  const parts: string[] = [];
  let used = 0;
  for (const e of entities) {
    const block = `\n--- ENTITY slug=${e.slug} title="${e.title}" ---\nWhen referencing this entity in a wiki-link, use exactly: [[${e.slug}]]\n\n${e.body.slice(0, 6000)}${e.body.length > 6000 ? "\n... [truncated]" : ""}\n`;
    if (used + block.length > charBudget) break;
    parts.push(block);
    used += block.length;
  }
  return parts.join("\n");
}

function splitIntoFiles(output: string): string[] {
  return output
    .split(/^===END-OF-FILE===\s*$/m)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
}

function inferTargetPath(fileText: string): string | null {
  const parsed = matter(fileText);
  const fm = parsed.data as { type?: string; slug?: string };
  if (!fm.type || !fm.slug) return null;
  if (fm.type === "comparison") return resolve(WIKI_DIR, "comparisons", `${fm.slug}.md`);
  if (fm.type === "concept") return resolve(WIKI_DIR, "concepts", `${fm.slug}.md`);
  return null;
}

export async function synthesiseCross(): Promise<void> {
  const entities = await loadEntities();
  if (entities.length === 0) {
    warn("No entity pages found. Run synthesise:entities first.");
    return;
  }

  info(`Cross-repo synthesis over ${entities.length} entities.`);
  const corpus = buildEntityCorpus(entities, 120_000);

  const system = await buildSystemPrompt(PASS_DIRECTIVE);

  const userPrompt = [
    `You have ${entities.length} entity pages. Produce concept and comparison pages that synthesise across them.`,
    "",
    "Entity pages follow.",
    "================",
    corpus,
  ].join("\n");

  let output: string;
  try {
    output = stripFences(await generate({ system, user: userPrompt, maxTokens: 12000 }));
  } catch (e) {
    warn(`Cross-repo generation failed: ${(e as Error).message}`);
    return;
  }

  const files = splitIntoFiles(output);
  let written = 0;
  for (const fileText of files) {
    const target = inferTargetPath(fileText);
    if (!target) {
      warn("Skipping a generated file with missing/invalid frontmatter (no type or slug).");
      continue;
    }
    await writeFileEnsured(target, fileText.endsWith("\n") ? fileText : `${fileText}\n`);
    info(`cross-page → ${relative(WIKI_DIR, target)}`);
    written++;
  }

  await logEvent("synthesise", `cross → ${written} concept/comparison pages`);
  await rebuildIndex();
}
