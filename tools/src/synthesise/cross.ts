import { readdir, readFile, rm, writeFile } from "node:fs/promises";
import { join, relative, resolve } from "node:path";
import matter from "gray-matter";
import { WIKI_DIR } from "../config.js";
import { sha256, writeFileEnsured } from "../util/files.js";
import { info, logEvent, warn } from "../util/log.js";
import { generate, stripFences } from "../util/llm.js";
import { buildSystemPrompt } from "../util/claudeMd.js";
import { sourceUrlsFor } from "../util/sourceUrls.js";
import { rebuildIndex } from "../rebuildIndex.js";
import { detectContradictions } from "./contradictions.js";

/**
 * Guards against cross synthesis deleting pages it merely failed to regenerate.
 * Cross is a single monolithic LLM call whose output set varies between runs, so
 * "not produced this run" is NOT reliable evidence a page is obsolete. We only
 * auto-remove when the stale set is small: at most CROSS_STALE_MIN_AUTO pages,
 * or CROSS_STALE_MAX_RATIO of everything on disk, whichever is larger.
 */
const CROSS_STALE_MIN_AUTO = Number(process.env.CROSS_STALE_MIN_AUTO ?? 2);
const CROSS_STALE_MAX_RATIO = Number(process.env.CROSS_STALE_MAX_RATIO ?? 0.25);

const CROSS_STATE_PATH = resolve(WIKI_DIR, ".cross-state.json");

interface CrossState {
  inputHash: string;
  generated: string;
  entityCount: number;
  sourceCount: number;
}

async function readCrossState(): Promise<CrossState | null> {
  try {
    const text = await readFile(CROSS_STATE_PATH, "utf8");
    return JSON.parse(text) as CrossState;
  } catch {
    return null;
  }
}

async function writeCrossState(state: CrossState): Promise<void> {
  await writeFile(CROSS_STATE_PATH, JSON.stringify(state, null, 2), "utf8");
}

const PASS_DIRECTIVE = `You are an editor for the OpenG2P wiki running the CROSS synthesis pass.

For this call, you are given two kinds of input:
- ENTITY pages (full body) — each describes one OpenG2P repository or external system.
- SOURCE-PAGE SUMMARIES — one-line summaries of every documentation source in the wiki.

Your job: produce concept and comparison pages that capture cross-cutting structure spanning BOTH code (entities) AND documentation (sources). The wiki's primary value is correlating these two views — they frequently describe the same things from different angles. Concepts that appear in both an entity and a source are the strongest candidates for concept pages. Clusters that span both kinds are the strongest candidates for comparison pages.

Output ONE OR MORE complete markdown files. Each file is a self-contained page with YAML frontmatter and a body, following the page-type schema documented in CLAUDE.md (specifically the schemas for \`type: concept\` and \`type: comparison\`). Separate multiple files with a single line containing exactly:

===END-OF-FILE===

CRITICAL OUTPUT RULES:
- Each file must begin with the literal characters \`---\` (the frontmatter marker) on its first line — no preamble between files, no commentary.
- No \`\`\` fences around the output.
- When you reference an entity OR a source with \`[[...]]\`, use the EXACT slug shown for that page. Do not shorten or abbreviate. The lint pass will fail otherwise.

Strict rules:
- Do NOT invent facts not visible in the inputs.
- Use [[wiki-link]] syntax for all references. Both entity slugs (e.g., [[entity-openg2p-registry-gen2-core]]) and source slugs (e.g., [[source-gitbook-products-registry-registry-concepts]]) are valid link targets — cite both kinds where relevant.
- For the page's frontmatter \`sources:\` field, use ONLY paths that appear verbatim in the "Canonical raw/ paths" lines of the ENTITY blocks above, or paths matching the source-page slugs you cite. Do NOT construct paths from repository names (e.g., do not write \`raw/repos/openg2p-foo/README.md\` if the canonical line says \`raw/repos/foo/README.md\`). Lint will fail otherwise.
- When you observe a concept appearing in BOTH a source and an entity, prefer to write a concept page that links both. Do not split into two pages.
- When a source describes something but no entity matches (or vice versa), note that asymmetry in the page body — gaps are useful signal.
- Set confidence honestly per page, per CLAUDE.md.
- Produce pages you have evidence for. Aim for **broad coverage** of cross-cutting topics — the wiki's main failure mode is missing concept pages for ideas that span many sources but never get lifted up. Karpathy's principle: *"hub pages with many inbound connections."* If a topic is mentioned in 3+ source pages or by multiple entities, it almost certainly deserves a concept page.

YOU MUST EMIT CONCEPT PAGES (not just comparisons) for the following platform-level topics whenever the input contains any evidence for them. These are the cross-cutting answer surfaces that questions like "is OpenG2P secure?", "what is OpenG2P?", "how does it deploy?" need to land on:

- **Platform overview** (\`concept-openg2p-platform\`) — what OpenG2P is, the four core modules (Registry / PBMS / SPAR / G2P Bridge), DPG/DPI positioning. Source: \`source-gitbook-readme\` and the OpenG2P website source pages.
- **Security posture** (\`concept-openg2p-security\`) — third-party audit results (e.g., A+ rating from June 2025), encryption-at-rest, audit trail, RBAC, security NFRs. Pull claims from any source page mentioning audit, rating, encryption, or security NFRs.
- **Technology stack** (\`concept-openg2p-stack\`) — Python/FastAPI backends, TypeScript/React frontends, Celery, Helm, Kubernetes, Keycloak. Pull from entity pages and any deployment / NFR sources.
- **Deployment model** (\`concept-openg2p-deployment\`) — Helm subchart pattern, environments, single-tenant vs multi-tenant, hosting options. Pull from deployment entity pages and gitbook deployment-concepts sources.
- **Modules and their relationships** (\`concept-openg2p-modules\`) — Registry, PBMS, SPAR, Bridge, Beneficiary Portal — what each does, how they fit together, the delivery chain. Pull from \`source-gitbook-readme\` and product README sources.
- **Release versioning and quality gates** (\`concept-openg2p-releases\`) — Semantic Versioning conventions, helm chart vs docker vs git tag relationships, release-notes pattern, test results spreadsheets.

If the input has insufficient evidence for one of these topics, emit a thin page with \`confidence: low\` or \`needs-review\` and note in the body what's missing — DO NOT skip it. Thin pages are better than absent pages: they exist as graph nodes the agent can land on, with an explicit "this is the home for X but the wiki is light on detail" message.

For domain-specific (Registry-internal, PBMS-internal, etc.) concepts, use your judgement — these are the original concept-generation territory and the existing pattern continues to apply.

You decide:
- Which clusters of entities and sources form meaningful comparison pages.
- Which additional abstract ideas (beyond the mandatory list above) appearing across both kinds deserve their own concept page.`;

export interface EntitySummary {
  slug: string;
  title: string;
  filepath: string;
  body: string;
  /** `sources:` paths from the entity page's frontmatter (under raw/...). */
  sources: string[];
}

export interface SourceSummary {
  slug: string;
  title: string;
  oneLine: string;
}

/**
 * Compute a deterministic hash over all entity bodies and source frontmatter
 * hashes. If this matches the previously-stored value, no entity or source has
 * changed since last cross run, so we can skip the (expensive) LLM call.
 */
async function computeCrossInputHash(entities: EntitySummary[]): Promise<string> {
  const fingerprints: string[] = [];

  // Per entity: hash of body content (frontmatter could change for non-meaningful
  // reasons like an updated timestamp; body is the substantive content).
  for (const e of entities) {
    fingerprints.push(`entity:${e.slug}:${sha256(e.body)}`);
  }

  // Per source: read source_hash from frontmatter (already a stable hash of the
  // input content, written by the synthesise:sources pass).
  const sourcesDir = resolve(WIKI_DIR, "sources");
  let names: string[];
  try {
    names = await readdir(sourcesDir);
  } catch {
    names = [];
  }
  const sourceFingerprints: string[] = [];
  for (const name of names) {
    if (!name.endsWith(".md")) continue;
    const text = await readFile(join(sourcesDir, name), "utf8");
    const fm = matter(text).data as { slug?: string; source_hash?: string };
    const slug = fm.slug ?? name.replace(/\.md$/, "");
    const hash = typeof fm.source_hash === "string" ? fm.source_hash : "no-hash";
    sourceFingerprints.push(`source:${slug}:${hash}`);
  }

  // Sort for determinism (filesystem order isn't guaranteed stable).
  const combined = [...fingerprints, ...sourceFingerprints].sort().join("\n");
  return sha256(combined);
}

export async function loadEntities(): Promise<EntitySummary[]> {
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
    const fm = parsed.data as { slug?: string; title?: string; sources?: unknown };
    const sources = Array.isArray(fm.sources)
      ? fm.sources.filter((s): s is string => typeof s === "string")
      : [];
    out.push({
      slug: fm.slug ?? name.replace(/\.md$/, ""),
      title: fm.title ?? name,
      filepath: fp,
      body: parsed.content,
      sources,
    });
  }
  return out;
}

function extractOneLineSummary(body: string): string {
  // Source pages have a `## Summary` section per the schema in CLAUDE.md.
  // Take the first paragraph of that section, condensed to one line.
  const idx = body.indexOf("## Summary");
  if (idx < 0) {
    // Fallback: first non-heading paragraph anywhere.
    for (const para of body.trim().split(/\n\s*\n/)) {
      const cleaned = para.replace(/^#+\s.*$/m, "").replace(/\s+/g, " ").trim();
      if (cleaned.length > 20) return cleaned.length > 250 ? `${cleaned.slice(0, 247)}…` : cleaned;
    }
    return "";
  }
  const after = body.slice(idx + "## Summary".length);
  const next = after.search(/^##\s/m);
  const block = (next >= 0 ? after.slice(0, next) : after).trim();
  const firstPara = block.split(/\n\s*\n/)[0] ?? "";
  const oneLine = firstPara.replace(/\s+/g, " ").trim();
  return oneLine.length > 250 ? `${oneLine.slice(0, 247)}…` : oneLine;
}

export async function loadSources(): Promise<SourceSummary[]> {
  const dir = resolve(WIKI_DIR, "sources");
  let names: string[];
  try {
    names = await readdir(dir);
  } catch {
    return [];
  }

  const out: SourceSummary[] = [];
  for (const name of names) {
    if (!name.endsWith(".md")) continue;
    const fp = join(dir, name);
    const text = await readFile(fp, "utf8");
    const parsed = matter(text);
    const fm = parsed.data as { slug?: string; title?: string };
    out.push({
      slug: fm.slug ?? name.replace(/\.md$/, ""),
      title: fm.title ?? name,
      oneLine: extractOneLineSummary(parsed.content),
    });
  }
  return out;
}

function buildEntityCorpus(entities: EntitySummary[], charBudget: number): string {
  const parts: string[] = [];
  let used = 0;
  for (const e of entities) {
    const sourcesLine =
      e.sources.length > 0
        ? `Canonical raw/ paths for this entity (use these EXACT strings if you cite them in your output's \`sources:\` frontmatter — do not invent or rewrite them):\n${e.sources.map((s) => `  - ${s}`).join("\n")}\n`
        : "";
    const block = `\n--- ENTITY slug=${e.slug} title="${e.title}" ---\nWhen referencing this entity in a wiki-link, use exactly: [[${e.slug}]]\n${sourcesLine}\n${e.body.slice(0, 6000)}${e.body.length > 6000 ? "\n... [truncated]" : ""}\n`;
    if (used + block.length > charBudget) break;
    parts.push(block);
    used += block.length;
  }
  return parts.join("\n");
}

function buildSourceCorpus(sources: SourceSummary[], charBudget: number): string {
  const parts: string[] = [];
  let used = 0;
  let included = 0;
  for (const s of sources) {
    const block = `- [[${s.slug}]] **${s.title}** — ${s.oneLine}\n`;
    if (used + block.length > charBudget) break;
    parts.push(block);
    used += block.length;
    included++;
  }
  if (included < sources.length) {
    parts.push(`\n_(${sources.length - included} additional source pages omitted to fit context budget.)_\n`);
  }
  return parts.join("");
}

function splitIntoFiles(output: string): string[] {
  return output
    .split(/^===END-OF-FILE===\s*$/m)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
}

/**
 * Parse one cross-page output, compute `source_urls` parallel to `sources`,
 * inject into frontmatter. See util/sourceUrls.ts for the URL formula.
 */
async function injectSourceUrls(fileText: string): Promise<string> {
  const parsed = matter(fileText);
  const fmIn = parsed.data as Record<string, unknown>;
  const sourcesRaw = fmIn.sources;
  const sources = Array.isArray(sourcesRaw)
    ? sourcesRaw.filter((s): s is string => typeof s === "string")
    : [];
  const source_urls = await sourceUrlsFor(sources);
  const fm = { ...fmIn, source_urls };
  return matter.stringify(parsed.content.trimStart(), fm);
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
  const sources = await loadSources();

  if (entities.length === 0 && sources.length === 0) {
    warn("No entity or source pages found. Run synthesise:entities and/or synthesise:sources first.");
    return;
  }

  info(`Cross synthesis over ${entities.length} entities and ${sources.length} source pages.`);

  // Skip if no entity body or source hash has changed since last successful run.
  const inputHash = await computeCrossInputHash(entities);
  const priorState = await readCrossState();
  if (priorState && priorState.inputHash === inputHash) {
    info(
      `Cross synthesis: inputs unchanged since ${priorState.generated} ` +
        `(${priorState.entityCount} entities, ${priorState.sourceCount} sources). Skipping.`,
    );
    await logEvent("synthesise", `cross → skipped (inputs unchanged since last run)`);
    return;
  }

  // Allocate context budget: rich detail for entities (full bodies),
  // compact one-liners for sources (volume is much higher).
  const entityCorpus = buildEntityCorpus(entities, 80_000);
  const sourceCorpus = buildSourceCorpus(sources, 60_000);

  const system = await buildSystemPrompt(PASS_DIRECTIVE);

  const userPrompt = [
    `Produce concept and comparison pages that synthesise across all OpenG2P knowledge — both code (entities) and documentation (sources).`,
    "",
    `You have ${entities.length} entity pages (full bodies below) and ${sources.length} source-page summaries.`,
    "",
    "================ ENTITY PAGES (full body) ================",
    entityCorpus,
    "",
    "================ SOURCE-PAGE SUMMARIES ================",
    sourceCorpus,
  ].join("\n");

  let output: string;
  try {
    output = stripFences(await generate({ system, user: userPrompt, maxTokens: 16000 }));
  } catch (e) {
    warn(`Cross synthesis failed: ${(e as Error).message}`);
    return;
  }

  const files = splitIntoFiles(output);
  let written = 0;
  let skipped = 0;
  // Track every target path the LLM produced this run, for stale cleanup below.
  const expectedFiles = new Set<string>();

  for (const rawFileText of files) {
    // Each chunk may have its own preamble or fence wrapping; clean before parsing.
    const fileText = stripFences(rawFileText);
    if (!fileText.startsWith("---")) {
      warn("Skipping a chunk that does not begin with frontmatter.");
      skipped++;
      continue;
    }

    let target: string | null;
    try {
      target = inferTargetPath(fileText);
    } catch (e) {
      warn(`Skipping a chunk with malformed frontmatter: ${(e as Error).message.split("\n")[0]}`);
      skipped++;
      continue;
    }

    if (!target) {
      warn("Skipping a chunk with missing type or slug in frontmatter.");
      skipped++;
      continue;
    }

    const withUrls = await injectSourceUrls(fileText);
    const finalText = withUrls.endsWith("\n") ? withUrls : `${withUrls}\n`;
    await writeFileEnsured(target, finalText);
    expectedFiles.add(target);
    info(`cross-page → ${relative(WIKI_DIR, target)}`);
    written++;
  }
  if (skipped > 0) {
    warn(`Cross synthesis skipped ${skipped} malformed chunk(s) of ${files.length} total.`);
  }

  // Stale cleanup: any concept/comparison page on disk that was NOT generated
  // in this run is stale (LLM no longer considers it relevant, or its slug
  // changed). Remove it so wiki/concepts/ and wiki/comparisons/ stay in sync
  // with the current cross output. Mirrors the pattern in synthesise:sources.
  //
  // Important: this only runs after a successful generation. The early-skip
  // path above (`inputs unchanged → return`) bypasses this entirely, so a
  // skipped run never deletes anything.
  const staleRemoved: string[] = [];
  if (written > 0) {
    // Collect candidates first; apply a safety threshold BEFORE deleting.
    const staleCandidates: string[] = [];
    let existingTotal = 0;
    for (const dir of ["concepts", "comparisons"] as const) {
      const dirPath = resolve(WIKI_DIR, dir);
      let entries: string[];
      try {
        entries = await readdir(dirPath);
      } catch {
        continue;
      }
      for (const name of entries) {
        if (!name.endsWith(".md")) continue;
        existingTotal++;
        const fp = join(dirPath, name);
        if (!expectedFiles.has(fp)) staleCandidates.push(fp);
      }
    }

    // Cross is ONE monolithic LLM call, so its page set varies run to run. A
    // short response would otherwise delete every page it merely failed to
    // regenerate — this has wiped 10+ established concept pages in practice.
    // Treat a large "stale" set as LLM under-production, not intentional
    // removal: report it and keep the pages. Small cleanups (a renamed slug)
    // still auto-remove.
    const maxAuto = Math.max(CROSS_STALE_MIN_AUTO, Math.floor(existingTotal * CROSS_STALE_MAX_RATIO));
    if (staleCandidates.length > maxAuto) {
      warn(
        `Cross synthesis wrote ${written} page(s), leaving ${staleCandidates.length} existing page(s) ` +
          `unregenerated (auto-remove limit ${maxAuto} of ${existingTotal}). This looks like LLM ` +
          `under-production, not intentional removal — KEEPING them. Review and delete by hand if truly stale:`,
      );
      for (const fp of staleCandidates) warn(`  kept (would have removed): ${relative(WIKI_DIR, fp)}`);
    } else {
      for (const fp of staleCandidates) {
        await rm(fp);
        info(`stale page removed: ${relative(WIKI_DIR, fp)}`);
        staleRemoved.push(relative(WIKI_DIR, fp));
      }
      if (staleRemoved.length > 0) {
        info(`Cross synthesis: ${staleRemoved.length} stale page(s) removed.`);
      }
    }
  }

  await logEvent(
    "synthesise",
    `cross → ${written} concept/comparison pages, ${staleRemoved.length} stale removed (from ${entities.length} entities + ${sources.length} sources)`,
  );

  // Contradiction-detection pass — implements Karpathy's "flag for review"
  // pattern. Reuses the entities + sources we already loaded. Runs only when
  // cross actually produced output (skipped path above bypasses this).
  // Failures here are non-fatal; we still want the cross pages persisted.
  try {
    await detectContradictions({ entities, sources });
  } catch (e) {
    warn(`Contradiction-detection pass failed: ${(e as Error).message}. Cross pages were still written.`);
  }

  // Persist input hash so the next run can detect "nothing changed" and skip —
  // but ONLY when this run actually produced pages. A run that wrote 0 pages
  // means the generation failed/returned empty (e.g. CLI auth/limit); caching
  // its state would make every subsequent run skip and never recover.
  if (written > 0) {
    await writeCrossState({
      inputHash,
      generated: new Date().toISOString(),
      entityCount: entities.length,
      sourceCount: sources.length,
    });
  } else {
    warn("Cross produced 0 pages — not persisting cross-state so the next run retries.");
  }

  await rebuildIndex();
}
