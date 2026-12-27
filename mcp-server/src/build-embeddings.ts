/**
 * Build the wiki embedding index for semantic search (Stage 2).
 *
 * Embeds every wiki page (its opening, then the rest in sections) with bge-small-en-v1.5 via
 * Transformers.js and writes data/wiki-embeddings.json. Incremental: pages
 * whose content hash is unchanged since the last build keep their existing
 * vector, so re-runs after a small wiki change are cheap.
 *
 * Run this after the wiki content changes (e.g. after ./update.sh). The model
 * (~130 MB) downloads once on first run and is cached under node_modules.
 *
 * Usage:  npm run build:embeddings
 *   WIKI_PATH             folder holding wiki/ (default .., the repo root)
 *   WIKI_EMBEDDINGS_PATH  output file (default data/wiki-embeddings.json)
 */

import "dotenv/config";
import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { getAllSearchablePages, LEAD_CHARS, searchText, splitSections } from "./wiki";
import { embedText, embeddingsPath, EMBED_DIM, EMBED_MODEL } from "./embeddings";

interface EmbeddingFile {
  model: string;
  dim: number;
  built_at: string;
  // `vector` is the page's opening; `sections` the rest, in splitSections()
  // order. Servers that predate `sections` read only `vector`.
  pages: { slug: string; hash: string; vector: number[]; sections: number[][] }[];
}

/** Five decimals are plenty for ranking and halve the file. */
const round = (v: number[]): number[] => v.map((x) => Math.round(x * 1e5) / 1e5);

function contentHash(title: string, body: string): string {
  return createHash("sha256").update(`${title}\n${body}`).digest("hex").slice(0, 16);
}

async function loadPrior(path: string): Promise<Map<string, EmbeddingFile["pages"][number]>> {
  const prior = new Map<string, EmbeddingFile["pages"][number]>();
  try {
    const file = JSON.parse(await readFile(path, "utf8")) as EmbeddingFile;
    if (file.model === EMBED_MODEL) {
      for (const p of file.pages) if (p.sections) prior.set(p.slug, p); // else: built before sections
    }
  } catch {
    // no prior index — build fresh
  }
  return prior;
}

async function main(): Promise<void> {
  const outPath = embeddingsPath();
  const pages = await getAllSearchablePages();
  console.error(`[embeddings] ${pages.length} pages | model=${EMBED_MODEL} | out=${outPath}`);

  const prior = await loadPrior(outPath);
  const outPages: EmbeddingFile["pages"] = [];
  let embedded = 0;
  let reused = 0;

  for (let i = 0; i < pages.length; i++) {
    const page = pages[i];
    if (!page.slug) continue;
    // bge reads ~512 tokens (~2000 chars) at a time, so longer pages take
    // several vectors: the opening, which carries the topic, then each section.
    const body = searchText(page.body);
    const text = `${page.title}\n\n${body.slice(0, LEAD_CHARS)}`;
    const hash = contentHash(page.title, body);
    const cached = prior.get(page.slug);
    if (cached && cached.hash === hash) {
      outPages.push(cached);
      reused++;
      continue;
    }
    const vector = round(await embedText(text, false));
    const sections: number[][] = [];
    for (const s of splitSections(body)) sections.push(round(await embedText(`${page.title}\n\n${s}`, false)));
    outPages.push({ slug: page.slug, hash, vector, sections });
    embedded++;
    if (embedded % 25 === 0) console.error(`  embedded ${embedded} (reused ${reused}) …`);
  }

  const file: EmbeddingFile = {
    model: EMBED_MODEL,
    dim: EMBED_DIM,
    built_at: new Date().toISOString(),
    pages: outPages,
  };
  await mkdir(dirname(outPath), { recursive: true });
  await writeFile(outPath, JSON.stringify(file));
  console.error(`[embeddings] done — ${embedded} embedded, ${reused} reused, ${outPages.length} total → ${outPath}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
