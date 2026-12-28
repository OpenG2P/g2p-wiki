import { createHash } from "node:crypto";
import { readdir, readFile } from "node:fs/promises";
import { join, relative, resolve } from "node:path";
import matter from "gray-matter";
import yaml from "js-yaml";
import { RAW_DIR, WIKI_DIR } from "../config.js";
import { writeFileEnsured } from "../util/files.js";
import { info, logEvent, warn } from "../util/log.js";
import { generate, stripFences } from "../util/llm.js";
import { buildSystemPrompt } from "../util/claudeMd.js";
import { linkPages } from "../linkPages.js";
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

/**
 * Exact endpoint totals of an OpenAPI JSON spec. Specs are longer than the
 * per-file limit below, so the LLM sees only their start and would otherwise
 * guess the totals (it wrote "~50" for a spec with 174 operations).
 */
function openApiTotals(path: string, content: string): string {
  if (!/openapi[^/]*\.json$/i.test(path)) return "";
  let paths: Record<string, Record<string, { tags?: string[] }>>;
  try {
    paths = JSON.parse(content).paths ?? {};
  } catch {
    return "";
  }
  const methods: Record<string, number> = {};
  const groups: Record<string, number> = {};
  let total = 0;
  for (const [route, ops] of Object.entries(paths)) {
    for (const [method, op] of Object.entries(ops)) {
      if (!/^(get|post|put|patch|delete)$/.test(method)) continue;
      total++;
      const m = method.toUpperCase();
      methods[m] = (methods[m] ?? 0) + 1;
      const group = op.tags?.[0] ?? route.split("/")[1] ?? "(none)";
      groups[group] = (groups[group] ?? 0) + 1;
    }
  }
  const list = (o: Record<string, number>) => Object.entries(o).map(([k, n]) => `${k} ${n}`).join(", ");
  return `[Exact totals counted from the full spec; use these numbers, do not estimate: ${total} operations (${list(methods)}). By group: ${list(groups)}]\n`;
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
    const block = `\n--- FILE: ${f} ---\n${openApiTotals(f, content)}${content.slice(0, 8000)}${content.length > 8000 ? "\n... [truncated]" : ""}\n`;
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

type RepoOutcome = "written" | "skipped" | "failed";

/**
 * Incremental skip. Each entity page records `input_hash`: a sha256 over the
 * exact system + user prompt it was generated from (repo extract, commit SHA,
 * flow list, instructions). Same hash on the next run → nothing the LLM would
 * see has changed → skip. Entity prompts are the largest in the pipeline, so
 * re-running all repos every day was the dominant synthesis cost.
 *
 * Pages written before this existed have no `input_hash`. If such a page's
 * `commit_sha` still matches the ingested repo, it is treated as current and
 * the hash is stamped in (no LLM call), so the first run after upgrading does
 * not regenerate everything. ENTITY_FORCE=1 regenerates regardless.
 */
const ENTITY_FORCE = process.env.ENTITY_FORCE === "1";

async function readExistingEntity(target: string): Promise<{ text: string; fm: Record<string, unknown> } | null> {
  try {
    const text = await readFile(target, "utf8");
    return { text, fm: matter(text).data as Record<string, unknown> };
  } catch {
    return null;
  }
}

async function synthesiseRepo(repoDir: string, system: string, flows: FlowSummary[]): Promise<RepoOutcome> {
  const manifest = await loadRepoManifest(repoDir);
  if (!manifest) {
    warn(`No manifest at ${repoDir}, skipping.`);
    return "skipped";
  }

  const repoName = manifest.name;
  const sourcesRoot = `raw/repos/${repoName}`;
  const corpus = await gatherRepoFiles(repoDir, manifest, 80_000);
  if (!corpus.trim()) {
    warn(`No content extracted for ${repoName}, skipping.`);
    return "skipped";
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

  const target = resolve(WIKI_DIR, "entities", `entity-${repoName}.md`);
  const inputHash = createHash("sha256").update(system).update("\0").update(userPrompt).digest("hex");
  const existing = ENTITY_FORCE ? null : await readExistingEntity(target);
  if (existing) {
    if (existing.fm.input_hash === inputHash) return "skipped";
    if (existing.fm.input_hash === undefined && manifest.sha && existing.fm.commit_sha === manifest.sha) {
      const parsed = matter(existing.text);
      await writeFileEnsured(target, matter.stringify(parsed.content, { ...parsed.data, input_hash: inputHash }));
      info(`entity page current (commit unchanged), hash stamped → ${relative(WIKI_DIR, target)}`);
      return "skipped";
    }
  }

  let output: string;
  try {
    output = stripFences(await generate({ system, user: userPrompt, maxTokens: 8192, label: `entity:${repoName}` }));
  } catch (e) {
    warn(`Generation failed for ${repoName}: ${(e as Error).message}`);
    return "failed";
  }

  const withUrls = await injectSourceUrls(output, inputHash);
  await writeFileEnsured(target, withUrls.endsWith("\n") ? withUrls : `${withUrls}\n`);
  info(`entity page → ${relative(WIKI_DIR, target)}`);
  return "written";
}

/**
 * Parse the LLM-emitted page, compute `source_urls` parallel to `sources`,
 * inject into frontmatter. See util/sourceUrls.ts for the URL formula.
 */
async function injectSourceUrls(rawOutput: string, inputHash: string): Promise<string> {
  const parsed = matter(rawOutput);
  const fmIn = parsed.data as Record<string, unknown>;
  const sourcesRaw = fmIn.sources;
  const sources = Array.isArray(sourcesRaw)
    ? sourcesRaw.filter((s): s is string => typeof s === "string")
    : [];
  const source_urls = await sourceUrlsFor(sources);
  const fm = { ...fmIn, source_urls, input_hash: inputHash };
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
  if (ENTITY_FORCE) info("ENTITY_FORCE=1 — regenerating every repo, ignoring input_hash.");
  const counts: Record<RepoOutcome, number> = { written: 0, skipped: 0, failed: 0 };
  let next = 0;
  async function worker(): Promise<void> {
    // `next++` has no await between read and increment, so no two workers
    // claim the same repo.
    for (;;) {
      const i = next++;
      if (i >= dirs.length) return;
      counts[await synthesiseRepo(dirs[i], system, flows)]++;
    }
  }
  await Promise.all(Array.from({ length: poolSize }, () => worker()));

  info(`Entity synthesis: ${counts.written} written, ${counts.skipped} skipped (unchanged), ${counts.failed} failed.`);
  await logEvent(
    "synthesise",
    `entities → ${counts.written} written, ${counts.skipped} skipped, ${counts.failed} failed (${dirs.length} repos${filter ? `, filter=${filter}` : ""})`,
  );
  await linkPages();
  await rebuildIndex();
}
