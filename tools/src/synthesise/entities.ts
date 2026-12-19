import { readdir, readFile } from "node:fs/promises";
import { join, relative, resolve } from "node:path";
import matter from "gray-matter";
import yaml from "js-yaml";
import { RAW_DIR, WIKI_DIR } from "../config.js";
import { writeFileEnsured } from "../util/files.js";
import { info, logEvent, warn } from "../util/log.js";
import { generate, stripFences } from "../util/llm.js";
import { buildSystemPrompt } from "../util/claudeMd.js";
import { sourceUrlsFor } from "../util/sourceUrls.js";
import { rebuildIndex } from "../rebuildIndex.js";

const PASS_DIRECTIVE = `You are an editor for the OpenG2P wiki running the ENTITY synthesis pass.

For this call, your job is to read the structural files of one OpenG2P repository and produce a single wiki page of \`type: entity\` that captures what the repository IS, what it EXPOSES, why it is SHAPED THE WAY IT IS, and how it FITS in the OpenG2P stack.

Output a complete markdown file with YAML frontmatter and a body, following the entity-page schema documented in CLAUDE.md (frontmatter conventions including \`commit_sha\`, the entity body sections, and the confidence rules).

CRITICAL OUTPUT RULES:
- Begin output with the literal characters \`---\` (the frontmatter marker) on the first line.
- No preamble. No commentary. No "Here is the page:" or "I'll construct...".
- No \`\`\` fences around the output.
- Use the exact \`slug:\` value provided in the user message — do not shorten, abbreviate, or rewrite it.

CORE PRINCIPLE — LENS, NOT MIRROR:

The wiki is a **lens** on the source code, not a **mirror** of it. Your job is to capture what the source CANNOT tell an agent on its own (purpose, rationale, cross-cutting patterns, state machines, meaning), and to POINT AT the source for everything else.

Before writing each section, ask: "Could an agent reconstruct this by reading the listed source files directly?" If yes, do not duplicate it — characterise it and point at the file in \`Where to read deeper\`. If no, the content belongs on the page.

DO NOT enumerate verbatim:
- Endpoint paths and methods when an OpenAPI / proto / GraphQL spec is present in the input. Characterise the surface (count, grouping, auth pattern, naming convention) and point at the spec file.
- Column names and types when a migration file or schema file is present. State the role of each table in one line; name the relationships and lifecycle states; point at the migration file.
- Method signatures, dependency lists, version strings, controller method names — unless one of them carries non-obvious meaning a reader would miss.

DO carry, even when sources are sparse:
- Purpose and domain meaning.
- Rationale for design decisions visible in the structural files (monorepo splits, sync-vs-async choices, why these dependencies, what problem the architecture is solving). If sources are silent on rationale, leave the section short and set \`confidence: needs-review\`.
- State machines that emerge across multiple files (e.g., \`PENDING → APPROVED → REJECTED\`).
- Cross-layer flows the entity participates in. The user message will list every flow page that already exists in the wiki under "EXISTING FLOW PAGES". When a flow you want to reference is in that list, write the bullet as \`[[flow-slug]] — short description\`. When a flow is not in that list, write a prose-name bullet ending with \`— no flow page exists yet\`. Do NOT invent flow slugs that are not in the list; lint will fail on broken wiki-links.
- Operator vs developer vocabulary mismatches you notice.

WORKED EXAMPLES:

BAD (mirror) — restating the OpenAPI spec:
  ## Public surface
  | Method | Path | Handler |
  | POST | /data-model/create_data_model | DataModelController.create |
  | POST | /data-model/get_data_model | DataModelController.get |
  | ... 47 more rows ...

GOOD (lens) — characterising and pointing:
  ## Public surface
  ~50 POST endpoints across 9 controller groups (registry-config, data-model, ingestion-config, ...). All gated by \`iam_core\` permission decorators using \`<resource>:<action>\` strings. No GET endpoints — the API is RPC-shaped, not REST. Full path list in \`openapi-staff-portal.json\`.
  Notable endpoints worth calling out individually:
  - \`POST /partner/ingest_data\` — entry point for the partner ingest flow. Dispatches on the \`?data_model=\` query param.
  - \`POST /dci/registry/sync/search\` — follows the DCI sync-search envelope protocol, not typical CRUD shape.

You must NOT:
- Invent dependencies, endpoints, or rationale not visible in the input.
- Mirror function bodies into the page.
- Speculate about implementation details not present in the structural files. When the source is silent, say so and lower confidence — do not pad the page with prose to hit a section length.

The user message contains:
- The repository name, full_name, description, default branch, language, commit SHA.
- The path under \`raw/repos/\` where source files are recorded.
- The structural files themselves, separated by FILE markers.

Use prose names for cross-references in this pass — the cross-repo synthesis pass resolves them into [[wiki-links]] later.`;

interface RepoManifest {
  name: string;
  full_name: string;
  description: string | null;
  url: string;
  default_branch: string;
  sha: string | null;
  pulled_at: string;
  license: string | null;
  language: string | null;
  pushed_at: string;
  file_count: number;
  files: string[];
}

async function loadRepoManifest(repoDir: string): Promise<RepoManifest | null> {
  try {
    const m = await readFile(join(repoDir, "manifest.yaml"), "utf8");
    return yaml.load(m) as RepoManifest;
  } catch {
    return null;
  }
}

async function gatherRepoFiles(repoDir: string, manifest: RepoManifest, charBudget: number): Promise<string> {
  const priority = (path: string): number => {
    const lower = path.toLowerCase();
    if (lower.startsWith("readme")) return 0;
    if (lower.startsWith("architecture")) return 1;
    if (lower === "package.json" || lower === "pom.xml" || lower === "go.mod" || lower.startsWith("requirements")) return 2;
    if (lower.startsWith("docs/")) return 3;
    if (lower.includes("openapi") || lower.endsWith(".proto") || lower.endsWith("schema.graphql")) return 4;
    if (lower.endsWith(".sql") || lower.endsWith("schema.prisma")) return 5;
    if (lower.startsWith("helm/") || lower.startsWith("charts/") || lower === "dockerfile" || lower.startsWith("docker-compose")) return 6;
    if (lower === ".env.example" || lower.startsWith("application.")) return 7;
    if (lower.includes("controllers/") || lower.includes("routes/") || lower.includes("handlers/")) return 8;
    return 9;
  };

  const ordered = [...manifest.files].sort((a, b) => priority(a) - priority(b));
  const parts: string[] = [];
  let used = 0;

  for (const f of ordered) {
    const abs = join(repoDir, f);
    let content: string;
    try {
      content = await readFile(abs, "utf8");
    } catch {
      continue;
    }
    const block = `\n--- FILE: ${f} ---\n${content.slice(0, 8000)}${content.length > 8000 ? "\n... [truncated]" : ""}\n`;
    if (used + block.length > charBudget) break;
    parts.push(block);
    used += block.length;
  }

  return parts.join("\n");
}

interface FlowSummary {
  slug: string;
  title: string;
}

async function loadFlowSummaries(): Promise<FlowSummary[]> {
  const dir = resolve(WIKI_DIR, "flows");
  let names: string[];
  try {
    names = await readdir(dir);
  } catch {
    return [];
  }
  const out: FlowSummary[] = [];
  for (const name of names) {
    if (!name.endsWith(".md")) continue;
    let text: string;
    try {
      text = await readFile(join(dir, name), "utf8");
    } catch {
      continue;
    }
    const fm = matter(text).data as { slug?: string; title?: string };
    out.push({
      slug: fm.slug ?? name.replace(/\.md$/, ""),
      title: fm.title ?? name,
    });
  }
  return out.sort((a, b) => a.slug.localeCompare(b.slug));
}

function formatFlowList(flows: FlowSummary[]): string {
  if (flows.length === 0) {
    return "(none — every flow you reference must use a prose name; no [[flow-...]] wiki-links allowed in this run)";
  }
  return flows.map((f) => `  - [[${f.slug}]] — ${f.title}`).join("\n");
}

async function synthesiseRepo(repoDir: string, system: string, flows: FlowSummary[]): Promise<void> {
  const manifest = await loadRepoManifest(repoDir);
  if (!manifest) {
    warn(`No manifest at ${repoDir}, skipping.`);
    return;
  }

  const repoName = manifest.name;
  const sourcesRoot = `raw/repos/${repoName}`;
  const corpus = await gatherRepoFiles(repoDir, manifest, 80_000);
  if (!corpus.trim()) {
    warn(`No content extracted for ${repoName}, skipping.`);
    return;
  }

  const expectedSlug = `entity-${repoName}`;
  const userPrompt = [
    `Repository: ${manifest.full_name}`,
    `Description (from GitHub): ${manifest.description ?? "(none)"}`,
    `Default branch: ${manifest.default_branch}`,
    `Commit SHA: ${manifest.sha ?? "(unknown)"}`,
    `Language: ${manifest.language ?? "(unknown)"}`,
    `Source files are under: ${sourcesRoot}`,
    "",
    "Required frontmatter values (use exactly):",
    `  slug: ${expectedSlug}`,
    `  commit_sha: ${manifest.sha ?? "unknown"}`,
    "",
    "Set frontmatter `sources:` to the list of rel_paths you actually used (each prefixed with the sources root above).",
    "",
    "================ EXISTING FLOW PAGES ================",
    "When citing a flow in `## Cross-layer flows`, use [[slug]] only if the flow appears in this list.",
    "Otherwise use a prose name and append `— no flow page exists yet`. Do not invent flow slugs.",
    "",
    formatFlowList(flows),
    "",
    "================ STRUCTURAL FILES ================",
    corpus,
  ].join("\n");

  let output: string;
  try {
    output = stripFences(await generate({ system, user: userPrompt, maxTokens: 8192 }));
  } catch (e) {
    warn(`Generation failed for ${repoName}: ${(e as Error).message}`);
    return;
  }

  const withUrls = await injectSourceUrls(output);
  const target = resolve(WIKI_DIR, "entities", `entity-${repoName}.md`);
  await writeFileEnsured(target, withUrls.endsWith("\n") ? withUrls : `${withUrls}\n`);
  info(`entity page → ${relative(WIKI_DIR, target)}`);
}

/**
 * Parse the LLM-emitted page, compute `source_urls` parallel to `sources`,
 * inject into frontmatter. See util/sourceUrls.ts for the URL formula.
 */
async function injectSourceUrls(rawOutput: string): Promise<string> {
  const parsed = matter(rawOutput);
  const fmIn = parsed.data as Record<string, unknown>;
  const sourcesRaw = fmIn.sources;
  const sources = Array.isArray(sourcesRaw)
    ? sourcesRaw.filter((s): s is string => typeof s === "string")
    : [];
  const source_urls = await sourceUrlsFor(sources);
  const fm = { ...fmIn, source_urls };
  return matter.stringify(parsed.content.trimStart(), fm);
}

export async function synthesiseEntities(filter?: string): Promise<void> {
  const reposRoot = resolve(RAW_DIR, "repos");
  let entries;
  try {
    entries = await readdir(reposRoot, { withFileTypes: true });
  } catch {
    warn("raw/repos/ does not exist or is empty. Run ingest:repos first.");
    return;
  }

  let dirs = entries.filter((e) => e.isDirectory()).map((e) => join(reposRoot, e.name));
  if (filter) {
    const before = dirs.length;
    dirs = dirs.filter((d) => d.endsWith(`/${filter}`));
    if (dirs.length === 0) {
      warn(`No repo matched filter '${filter}' (of ${before} candidates).`);
      return;
    }
  }
  info(`Synthesising entity pages for ${dirs.length} repo(s)${filter ? ` (filter: ${filter})` : ""}.`);

  const system = await buildSystemPrompt(PASS_DIRECTIVE);
  const flows = await loadFlowSummaries();
  if (flows.length > 0) {
    info(`Found ${flows.length} existing flow page(s) — entity prompts will receive their slugs.`);
  }

  // One `claude` CLI call per repo, independent of each other, so run a small
  // pool instead of strictly in sequence. Entity prompts are large (whole repo
  // extracts), so the default stays modest to respect subscription rate limits.
  // ENTITY_CONCURRENCY=1 restores the old sequential behaviour.
  const poolSize = Math.max(1, Math.min(Number(process.env.ENTITY_CONCURRENCY ?? 3) || 3, dirs.length));
  if (poolSize > 1) info(`Running ${poolSize} entity workers in parallel (ENTITY_CONCURRENCY).`);
  let next = 0;
  async function worker(): Promise<void> {
    // `next++` has no await between read and increment, so no two workers
    // claim the same repo.
    for (;;) {
      const i = next++;
      if (i >= dirs.length) return;
      await synthesiseRepo(dirs[i], system, flows);
    }
  }
  await Promise.all(Array.from({ length: poolSize }, () => worker()));

  await logEvent("synthesise", `entities → wiki/entities/ (${dirs.length} repos${filter ? `, filter=${filter}` : ""})`);
  await rebuildIndex();
}
