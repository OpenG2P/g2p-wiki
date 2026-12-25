import { readdir, readFile, rm, writeFile } from "node:fs/promises";
import { join, relative, resolve } from "node:path";
import matter from "gray-matter";
import { WIKI_DIR } from "../config.js";
import { sha256, writeFileEnsured } from "../util/files.js";
import { info, logEvent, warn } from "../util/log.js";
import { generate, stripFences } from "../util/llm.js";
import { buildSystemPrompt } from "../util/claudeMd.js";
import { linkPages } from "../linkPages.js";
import { stripCodeLinks } from "../util/codeLinks.js";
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
  /** inputHash the contradiction scan last succeeded for; absent → re-run it. */
  contradictionsHash?: string;
}

/**
 * Refresh pass. The main cross call has to emit every concept/comparison page
 * in one response and runs out after ~10 pages, so the rest silently go
 * stale (15 of 26 on 2026-12-19). Every page cross writes is stamped with
 * `cross_input_hash`; any page whose stamp differs from the current inputs is
 * regenerated afterwards in small batches. This also runs when the main pass
 * is skipped, so leftovers from a previous run get picked up.
 * CROSS_REFRESH=0 disables it; CROSS_REFRESH_BATCH sets pages per call.
 */
const CROSS_REFRESH = process.env.CROSS_REFRESH !== "0";
const CROSS_REFRESH_BATCH = Math.max(1, Number(process.env.CROSS_REFRESH_BATCH ?? 5) || 5);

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
export async function computeCrossInputHash(entities: EntitySummary[]): Promise<string> {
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
      // Without generated links, so they never change the input hash or the prompt.
      body: stripCodeLinks(parsed.content),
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
      oneLine: extractOneLineSummary(stripCodeLinks(parsed.content)),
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
async function injectSourceUrls(fileText: string, crossInputHash: string): Promise<string> {
  const parsed = matter(fileText);
  const fmIn = parsed.data as Record<string, unknown>;
  const sourcesRaw = fmIn.sources;
  const sources = Array.isArray(sourcesRaw)
    ? sourcesRaw.filter((s): s is string => typeof s === "string")
    : [];
  const source_urls = await sourceUrlsFor(sources);
  const fm = { ...fmIn, source_urls, cross_input_hash: crossInputHash };
  return matter.stringify(parsed.content.trimStart(), fm);
}

/** Slugs that appear as [[wiki-links]] in some page other than their own. */
async function slugsLinkedFromOtherPages(): Promise<Set<string>> {
  const linked = new Set<string>();
  async function walk(dir: string): Promise<void> {
    for (const e of await readdir(dir, { withFileTypes: true })) {
      const fp = join(dir, e.name);
      if (e.isDirectory()) await walk(fp);
      else if (e.name.endsWith(".md")) {
        const self = e.name.replace(/\.md$/, "");
        for (const m of (await readFile(fp, "utf8")).matchAll(/\[\[([a-z0-9-]+)\]\]/g)) {
          if (m[1] !== self) linked.add(m[1]);
        }
      }
    }
  }
  await walk(WIKI_DIR);
  return linked;
}

/** Concept/comparison pages on disk whose cross_input_hash != current inputs. */
async function pagesBehind(inputHash: string): Promise<string[]> {
  const out: string[] = [];
  for (const dir of ["concepts", "comparisons"] as const) {
    const dirPath = resolve(WIKI_DIR, dir);
    let entries: string[];
    try {
      entries = await readdir(dirPath);
    } catch {
      continue;
    }
    for (const name of entries.sort()) {
      if (!name.endsWith(".md")) continue;
      const fp = join(dirPath, name);
      const fm = matter(await readFile(fp, "utf8")).data as { cross_input_hash?: string };
      if (fm.cross_input_hash !== inputHash) out.push(fp);
    }
  }
  return out;
}

/**
 * Split LLM output into pages and write them. `allowed`, when given, limits
 * writes to those target paths (refresh batches must not sprawl into new pages).
 */
async function writeChunks(
  output: string,
  inputHash: string,
  allowed?: Set<string>,
): Promise<{ written: string[]; skipped: number; total: number }> {
  const files = splitIntoFiles(output);
  const written: string[] = [];
  let skipped = 0;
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
    if (allowed && !allowed.has(target)) {
      warn(`Refresh produced a page outside its batch, ignoring: ${relative(WIKI_DIR, target)}`);
      skipped++;
      continue;
    }
    const withUrls = await injectSourceUrls(fileText, inputHash);
    await writeFileEnsured(target, withUrls.endsWith("\n") ? withUrls : `${withUrls}\n`);
    info(`cross-page → ${relative(WIKI_DIR, target)}`);
    written.push(target);
  }
  if (skipped > 0) warn(`Cross synthesis skipped ${skipped} chunk(s) of ${files.length} total.`);
  return { written, skipped, total: files.length };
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

  const inputHash = await computeCrossInputHash(entities);
  const priorState = await readCrossState();
  const inputsUnchanged = priorState?.inputHash === inputHash;
  const contradictionsCurrent = priorState?.contradictionsHash === inputHash;
  const behindAtStart = inputsUnchanged ? await pagesBehind(inputHash) : [];

  // Nothing to do: inputs unchanged, every page already reflects them, and the
  // contradiction scan already succeeded for them.
  if (inputsUnchanged && (behindAtStart.length === 0 || !CROSS_REFRESH) && contradictionsCurrent) {
    info(
      `Cross synthesis: inputs unchanged since ${priorState!.generated} ` +
        `(${priorState!.entityCount} entities, ${priorState!.sourceCount} sources). Skipping.`,
    );
    await logEvent("synthesise", `cross → skipped (inputs unchanged since last run)`);
    return;
  }

  // Allocate context budget: rich detail for entities (full bodies),
  // compact one-liners for sources (volume is much higher).
  const entityCorpus = buildEntityCorpus(entities, 80_000);
  const sourceCorpus = buildSourceCorpus(sources, 60_000);
  const corpusBlock = [
    "================ ENTITY PAGES (full body) ================",
    entityCorpus,
    "",
    "================ SOURCE-PAGE SUMMARIES ================",
    sourceCorpus,
  ].join("\n");

  const system = await buildSystemPrompt(PASS_DIRECTIVE);
  let mainWritten = 0;
  let refreshed = 0;
  /** Pages whose refresh call failed — never stale-removed; retried next run. */
  const failedRefresh = new Set<string>();

  // ---- Main pass: only when the inputs changed. ----
  if (!inputsUnchanged) {
    const userPrompt = [
      `Produce concept and comparison pages that synthesise across all OpenG2P knowledge — both code (entities) and documentation (sources).`,
      "",
      `You have ${entities.length} entity pages (full bodies below) and ${sources.length} source-page summaries.`,
      "",
      corpusBlock,
    ].join("\n");
    let output: string;
    try {
      output = stripFences(await generate({ system, user: userPrompt, maxTokens: 16000, label: "cross:main" }));
    } catch (e) {
      warn(`Cross synthesis failed: ${(e as Error).message}`);
      return;
    }
    mainWritten = (await writeChunks(output, inputHash)).written.length;
    if (mainWritten === 0) {
      // Generation failed/returned empty (e.g. CLI auth/limit). Don't refresh,
      // delete or persist state, so the next run retries cleanly.
      warn("Cross produced 0 pages — not persisting cross-state so the next run retries.");
      return;
    }
  }

  // ---- Refresh pass: regenerate pages the main pass didn't reach. ----
  const behind = inputsUnchanged ? behindAtStart : await pagesBehind(inputHash);
  if (CROSS_REFRESH && behind.length > 0) {
    const batches: string[][] = [];
    for (let i = 0; i < behind.length; i += CROSS_REFRESH_BATCH) batches.push(behind.slice(i, i + CROSS_REFRESH_BATCH));
    info(`Cross refresh: ${behind.length} page(s) not regenerated from current inputs → ${batches.length} batch(es).`);
    for (const [bi, batch] of batches.entries()) {
      const current: string[] = [];
      for (const fp of batch) {
        const text = stripCodeLinks(await readFile(fp, "utf8"));
        current.push(
          `--- CURRENT PAGE ${relative(WIKI_DIR, fp)} ---\n${text.slice(0, 5000)}${text.length > 5000 ? "\n... [truncated]" : ""}`,
        );
      }
      const userPrompt = [
        `REFRESH MODE. Regenerate exactly the ${batch.length} existing page(s) listed below — no other pages.`,
        "For each: keep the same `slug` and `type`; rewrite the body against the CURRENT entity and source inputs that follow.",
        "Keep content the inputs still support; correct or drop claims they no longer support; update [[wiki-links]] to slugs that exist in the inputs.",
        "If a page's topic is no longer supported by ANY input, omit it entirely (that marks it for removal).",
        "",
        ...current,
        "",
        corpusBlock,
      ].join("\n");
      try {
        const output = stripFences(
          await generate({ system, user: userPrompt, maxTokens: 16000, label: `cross:refresh-${bi + 1}` }),
        );
        refreshed += (await writeChunks(output, inputHash, new Set(batch))).written.length;
      } catch (e) {
        warn(`Cross refresh batch ${bi + 1}/${batches.length} failed: ${(e as Error).message.split("\n")[0]}`);
        for (const fp of batch) failedRefresh.add(fp);
      }
    }
  }

  // ---- Stale guard: pages that are STILL not regenerated from current inputs. ----
  // After the refresh pass these are pages the model chose to omit (or batches
  // that failed). Small sets auto-remove; a large set looks like failure, not
  // intent, so keep the pages. The main pass is a single monolithic call whose
  // output varies run to run — this has wiped 10+ established pages before.
  const staleRemoved: string[] = [];
  const stillBehind: string[] =
    mainWritten + refreshed > 0 ? (await pagesBehind(inputHash)).filter((fp) => !failedRefresh.has(fp)) : [];
  // Never auto-remove a page other pages still link to: the refresh model can
  // omit a page while the comparisons it just rewrote still cite it (seen
  // 2026-12-19 with concept-partner-signing). Those stay for a human to judge.
  if (stillBehind.length > 0) {
    const linked = await slugsLinkedFromOtherPages();
    for (const fp of [...stillBehind]) {
      const slug = fp.split("/").pop()!.replace(/\.md$/, "");
      if (linked.has(slug)) {
        warn(`Cross refresh omitted ${relative(WIKI_DIR, fp)} but other pages still link to it — keeping it.`);
        stillBehind.splice(stillBehind.indexOf(fp), 1);
      }
    }
  }
  if (failedRefresh.size > 0) {
    warn(`Cross refresh: ${failedRefresh.size} page(s) kept unrefreshed after a failed call; the next run retries them.`);
  }
  if (stillBehind.length > 0) {
    let existingTotal = 0;
    for (const dir of ["concepts", "comparisons"] as const) {
      try {
        existingTotal += (await readdir(resolve(WIKI_DIR, dir))).filter((n) => n.endsWith(".md")).length;
      } catch {
        /* dir missing */
      }
    }
    const maxAuto = Math.max(CROSS_STALE_MIN_AUTO, Math.floor(existingTotal * CROSS_STALE_MAX_RATIO));
    if (stillBehind.length > maxAuto) {
      warn(
        `Cross synthesis left ${stillBehind.length} existing page(s) not regenerated from current inputs ` +
          `(auto-remove limit ${maxAuto} of ${existingTotal}). This looks like LLM under-production, ` +
          `not intentional removal — KEEPING them; the next run's refresh pass retries them:`,
      );
      for (const fp of stillBehind) warn(`  kept (not regenerated): ${relative(WIKI_DIR, fp)}`);
    } else {
      for (const fp of stillBehind) {
        await rm(fp);
        info(`stale page removed: ${relative(WIKI_DIR, fp)}`);
        staleRemoved.push(relative(WIKI_DIR, fp));
      }
    }
  }

  await logEvent(
    "synthesise",
    `cross → ${mainWritten} main + ${refreshed} refreshed concept/comparison pages, ${staleRemoved.length} stale removed (from ${entities.length} entities + ${sources.length} sources)`,
  );

  // Contradiction-detection pass — Karpathy's "flag for review" pattern. Runs
  // whenever it hasn't yet succeeded for the current inputs. Non-fatal.
  let contradictionsHash = priorState?.contradictionsHash;
  if (!contradictionsCurrent || !inputsUnchanged) {
    try {
      const r = await detectContradictions({ entities, sources });
      if (r.ok) contradictionsHash = inputHash;
    } catch (e) {
      warn(`Contradiction-detection pass failed: ${(e as Error).message}. Cross pages were still written.`);
    }
  }

  await writeCrossState({
    inputHash,
    generated: inputsUnchanged ? priorState!.generated : new Date().toISOString(),
    entityCount: entities.length,
    sourceCount: sources.length,
    contradictionsHash,
  });

  await linkPages();
  await rebuildIndex();
}
