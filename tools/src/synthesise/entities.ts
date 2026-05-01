import { readdir, readFile } from "node:fs/promises";
import { join, relative, resolve } from "node:path";
import yaml from "js-yaml";
import { RAW_DIR, WIKI_DIR } from "../config.js";
import { writeFileEnsured } from "../util/files.js";
import { info, logEvent, warn } from "../util/log.js";
import { generate, stripFences } from "../util/llm.js";
import { buildSystemPrompt } from "../util/claudeMd.js";
import { rebuildIndex } from "../rebuildIndex.js";

const PASS_DIRECTIVE = `You are an editor for the OpenG2P wiki running the ENTITY synthesis pass.

For this call, your job is to read the structural files of one OpenG2P repository and produce a single wiki page of \`type: entity\` that captures what the repository IS, what it EXPOSES, and how it FITS in the OpenG2P stack.

Output a complete markdown file with YAML frontmatter and a body, following the entity-page schema documented in CLAUDE.md (frontmatter conventions including \`commit_sha\`, the entity body sections, and the confidence rules).

CRITICAL OUTPUT RULES:
- Begin output with the literal characters \`---\` (the frontmatter marker) on the first line.
- No preamble. No commentary. No "Here is the page:" or "I'll construct...".
- No \`\`\` fences around the output.
- Use the exact \`slug:\` value provided in the user message — do not shorten, abbreviate, or rewrite it.

You must NOT:
- Invent dependencies or endpoints not visible in the input.
- Mirror function bodies into the page. Capture signatures only.
- Speculate about implementation details not present in the structural files.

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

async function synthesiseRepo(repoDir: string, system: string): Promise<void> {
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
    "Files follow below.",
    "================",
    corpus,
  ].join("\n");

  let output: string;
  try {
    output = stripFences(await generate({ system, user: userPrompt, maxTokens: 8192 }));
  } catch (e) {
    warn(`Generation failed for ${repoName}: ${(e as Error).message}`);
    return;
  }

  const target = resolve(WIKI_DIR, "entities", `entity-${repoName}.md`);
  await writeFileEnsured(target, output.endsWith("\n") ? output : `${output}\n`);
  info(`entity page → ${relative(WIKI_DIR, target)}`);
}

export async function synthesiseEntities(): Promise<void> {
  const reposRoot = resolve(RAW_DIR, "repos");
  let entries;
  try {
    entries = await readdir(reposRoot, { withFileTypes: true });
  } catch {
    warn("raw/repos/ does not exist or is empty. Run ingest:repos first.");
    return;
  }

  const dirs = entries.filter((e) => e.isDirectory()).map((e) => join(reposRoot, e.name));
  info(`Synthesising entity pages for ${dirs.length} repos.`);

  const system = await buildSystemPrompt(PASS_DIRECTIVE);

  for (const d of dirs) {
    await synthesiseRepo(d, system);
  }

  await logEvent("synthesise", `entities → wiki/entities/ (${dirs.length} repos)`);
  await rebuildIndex();
}
