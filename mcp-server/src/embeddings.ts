/**
 * Local semantic-search embeddings for the wiki (Stage 2 of the qmd-style
 * retrieval layer). Uses bge-small-en-v1.5 via Transformers.js — pure npm,
 * runs on CPU, no API and no per-query cost. The model (~130 MB) downloads
 * once on first use and is cached under node_modules/@xenova.
 *
 * Flow:
 *   - `npm run build:embeddings` embeds every wiki page and writes an index
 *     file (default data/wiki-embeddings.json).
 *   - At query time, wiki_search embeds the query and cosine-ranks pages,
 *     then fuses that with BM25 (see wiki.ts). If the index file is absent,
 *     search silently falls back to BM25-only.
 */

import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import ort from "onnxruntime-node";
import { pipeline, env } from "@xenova/transformers";

// Cache downloaded models inside node_modules (default) and never hit a remote
// host at query time once cached.
env.allowLocalModels = true;
// In containers the model is baked into the image at build time:
// TRANSFORMERS_CACHE points at it and TRANSFORMERS_OFFLINE=1 forbids downloads.
if (process.env.TRANSFORMERS_CACHE) env.cacheDir = process.env.TRANSFORMERS_CACHE;
if (process.env.TRANSFORMERS_OFFLINE === "1") env.allowRemoteModels = false;

export const EMBED_MODEL = "Xenova/bge-small-en-v1.5";
export const EMBED_DIM = 384;

// bge models are asymmetric: queries get an instruction prefix, passages don't.
const QUERY_PREFIX = "Represent this sentence for searching relevant passages: ";

/** Absolute path to the embedding index file (override via WIKI_EMBEDDINGS_PATH). */
export function embeddingsPath(): string {
  const p = process.env.WIKI_EMBEDDINGS_PATH ?? "data/wiki-embeddings.json";
  return resolve(process.cwd(), p);
}

type FeatureExtractor = (
  text: string,
  opts: { pooling: "mean"; normalize: boolean },
) => Promise<{ data: Float32Array }>;

const globalForEmbed = globalThis as unknown as {
  _embedder?: Promise<FeatureExtractor>;
  _embedIndex?: EmbeddingIndex | null;
};

/**
 * ONNX Runtime starts one busy thread per CPU of the machine, whatever CPU limit
 * the pod has. MCP_SEARCH_THREADS sets the number instead (unset = its default).
 * It ignores the setting for a model passed as a buffer, which is how
 * transformers.js passes it, so the model goes through a temporary file.
 */
const SEARCH_THREADS = Number(process.env.MCP_SEARCH_THREADS ?? 0);
if (SEARCH_THREADS > 0) {
  const { InferenceSession } = ort;
  const create = InferenceSession.create.bind(InferenceSession) as (path: string, opts?: object) => Promise<unknown>;
  (InferenceSession as { create: unknown }).create = async (model: Uint8Array, opts?: object) => {
    const dir = await mkdtemp(join(tmpdir(), "mcp-model-"));
    try {
      const path = join(dir, "model.onnx");
      await writeFile(path, model);
      return await create(path, { ...opts, executionProviders: ["cpu"], intraOpNumThreads: SEARCH_THREADS, interOpNumThreads: 1 });
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  };
}

function getEmbedder(): Promise<FeatureExtractor> {
  if (!globalForEmbed._embedder) {
    globalForEmbed._embedder = pipeline("feature-extraction", EMBED_MODEL) as unknown as Promise<FeatureExtractor>;
  }
  return globalForEmbed._embedder;
}

/** Embed one text → unit-normalised vector. `isQuery` adds the bge query prefix. */
export async function embedText(text: string, isQuery: boolean): Promise<number[]> {
  const extractor = await getEmbedder();
  const input = isQuery ? QUERY_PREFIX + text : text;
  const out = await extractor(input, { pooling: "mean", normalize: true });
  return Array.from(out.data);
}

export interface EmbeddingIndex {
  model: string;
  dim: number;
  /** slug → unit vectors: the page's opening, then its sections (if indexed). */
  vectors: Map<string, number[][]>;
  /** slug → content hash the vector was built from (for staleness checks). */
  hashes: Map<string, string>;
}

interface EmbeddingFile {
  model: string;
  dim: number;
  pages: { slug: string; hash: string; vector: number[]; sections?: number[][] }[];
}

/** Load the on-disk embedding index (memoised). Returns null if absent — the
 *  caller then falls back to BM25-only. */
export async function loadEmbeddingIndex(): Promise<EmbeddingIndex | null> {
  if (globalForEmbed._embedIndex !== undefined) return globalForEmbed._embedIndex;
  try {
    const raw = await readFile(embeddingsPath(), "utf8");
    const file = JSON.parse(raw) as EmbeddingFile;
    const vectors = new Map<string, number[][]>();
    const hashes = new Map<string, string>();
    for (const p of file.pages) {
      vectors.set(p.slug, [p.vector, ...(p.sections ?? [])]);
      hashes.set(p.slug, p.hash);
    }
    const index: EmbeddingIndex = { model: file.model, dim: file.dim, vectors, hashes };
    globalForEmbed._embedIndex = index;
    return index;
  } catch {
    globalForEmbed._embedIndex = null;
    return null;
  }
}

/** Cosine similarity of two unit vectors (bge output is already normalised,
 *  so this is just the dot product — but we compute cosine defensively). */
export function cosine(a: number[], b: number[]): number {
  let dot = 0;
  let na = 0;
  let nb = 0;
  const n = Math.min(a.length, b.length);
  for (let i = 0; i < n; i++) {
    dot += a[i] * b[i];
    na += a[i] * a[i];
    nb += b[i] * b[i];
  }
  if (na === 0 || nb === 0) return 0;
  return dot / (Math.sqrt(na) * Math.sqrt(nb));
}
