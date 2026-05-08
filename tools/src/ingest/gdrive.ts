import { readdir, readFile, rm } from "node:fs/promises";
import { join, resolve } from "node:path";
import yaml from "js-yaml";
import { PDFParse } from "pdf-parse";
import { getSource, GOOGLE_API_KEY, RAW_DIR, SYNTHESISE_INCLUDE_PREFIX, type GdriveKind } from "../config.js";
import { ensureDir, fileExists, rel, sha256, walk, writeFileEnsured } from "../util/files.js";
import { info, logEvent, warn } from "../util/log.js";

const MAX_FOLDER_DEPTH = 6;

/** Mime types Google reports for native Workspace types and PDFs. */
const MIME_TO_KIND: Record<string, GdriveKind> = {
  "application/vnd.google-apps.document": "document",
  "application/vnd.google-apps.spreadsheet": "spreadsheet",
  "application/vnd.google-apps.presentation": "presentation",
  "application/vnd.google-apps.folder": "folder",
  "application/pdf": "pdf",
};

interface DriveFileMeta {
  id: string;
  name: string;
  mimeType: string;
}

// Capture set includes `\` so we can also match URLs where gitbook/markdown
// has escaped underscores (e.g., `\_`) inside the ID. Backslashes are stripped
// from the captured string before use — Drive IDs themselves never contain `\`.
const PATTERNS: ReadonlyArray<[GdriveKind, RegExp]> = [
  ["document", /https?:\/\/docs\.google\.com\/document\/d\/([a-zA-Z0-9_\-\\]{10,})/g],
  ["spreadsheet", /https?:\/\/docs\.google\.com\/spreadsheets\/d\/([a-zA-Z0-9_\-\\]{10,})/g],
  ["presentation", /https?:\/\/docs\.google\.com\/presentation\/d\/([a-zA-Z0-9_\-\\]{10,})/g],
  ["file", /https?:\/\/drive\.google\.com\/file\/d\/([a-zA-Z0-9_\-\\]{10,})/g],
  ["folder", /https?:\/\/drive\.google\.com\/drive\/folders\/([a-zA-Z0-9_\-\\]{10,})/g],
];

/** Drive IDs can never contain `\`. Strip any markdown-escape backslashes. */
function cleanId(captured: string): string {
  return captured.replace(/\\/g, "");
}

interface DiscoveredRef {
  id: string;
  kind: GdriveKind;
  referenced_from: string[]; // gitbook rel paths
  url: string;
}

function viewUrl(kind: GdriveKind, id: string): string {
  switch (kind) {
    case "document":
      return `https://docs.google.com/document/d/${id}/edit`;
    case "spreadsheet":
      return `https://docs.google.com/spreadsheets/d/${id}/edit`;
    case "presentation":
      return `https://docs.google.com/presentation/d/${id}/edit`;
    case "pdf":
      // PDFs hosted on Drive use the generic file viewer — same URL shape as `file`.
      return `https://drive.google.com/file/d/${id}/view`;
    case "file":
      return `https://drive.google.com/file/d/${id}/view`;
    case "folder":
      return `https://drive.google.com/drive/folders/${id}`;
  }
}

function exportUrl(kind: GdriveKind, id: string): string | null {
  switch (kind) {
    case "document":
      return `https://docs.google.com/document/d/${id}/export?format=md`;
    case "spreadsheet":
      return `https://docs.google.com/spreadsheets/d/${id}/export?format=csv`;
    case "presentation":
      return `https://docs.google.com/presentation/d/${id}/export?format=txt`;
    default:
      return null; // file and folder are not directly exportable here
  }
}

async function scanForRefs(scanRoot: string): Promise<DiscoveredRef[]> {
  const root = resolve(RAW_DIR, scanRoot);
  const byKey = new Map<string, DiscoveredRef>();

  // Honour SYNTHESISE_INCLUDE_PREFIX so gdrive ingest stays in sync with
  // synthesis scope. If only registry pages are being synthesised, only the
  // Drive content referenced from those pages should be ingested.
  const prefix = SYNTHESISE_INCLUDE_PREFIX;
  let scanned = 0;
  let inScope = 0;

  for await (const f of walk(root, (p) => p.endsWith("manifest.yaml"))) {
    if (!f.endsWith(".md")) continue;
    scanned++;
    const relPath = rel(RAW_DIR, f);
    if (prefix && !relPath.startsWith(prefix)) continue;
    inScope++;
    const text = await readFile(f, "utf8");
    for (const [kind, re] of PATTERNS) {
      for (const match of text.matchAll(re)) {
        const id = cleanId(match[1]);
        if (id.length < 10) continue;
        const key = `${kind}:${id}`;
        let ref = byKey.get(key);
        if (!ref) {
          ref = { id, kind, referenced_from: [], url: viewUrl(kind, id) };
          byKey.set(key, ref);
        }
        if (!ref.referenced_from.includes(relPath)) {
          ref.referenced_from.push(relPath);
        }
      }
    }
  }

  if (prefix) {
    info(`Scope filter SYNTHESISE_INCLUDE_PREFIX='${prefix}': ${inScope}/${scanned} files in scope.`);
  } else {
    info(`Scanned ${scanned} files (no scope filter).`);
  }
  return [...byKey.values()];
}

type FetchOutcome =
  | { ok: true; body: string; bytes: number; contentType: string | null }
  | { ok: false; reason: string };

/**
 * Detects Google's "you must sign in" interstitial. When a non-public doc is
 * fetched anonymously, Google often returns 200 OK with an HTML login page
 * rather than a 401 — so HTTP status alone is insufficient.
 */
function looksLikeSignInPage(body: string, contentType: string | null): boolean {
  if (contentType && contentType.includes("text/html")) {
    const lower = body.slice(0, 4000).toLowerCase();
    if (lower.includes("accounts.google.com")) return true;
    if (lower.includes("sign in") && lower.includes("google")) return true;
    if (lower.includes("you need access")) return true;
    if (lower.includes("request access")) return true;
  }
  return false;
}

async function fetchExport(url: string, expectFormat: "md" | "csv" | "txt"): Promise<FetchOutcome> {
  let resp: Response;
  try {
    resp = await fetch(url, { redirect: "follow" });
  } catch (e) {
    return { ok: false, reason: `network error: ${(e as Error).message}` };
  }

  const ct = resp.headers.get("content-type");

  if (resp.status === 404) return { ok: false, reason: "404 not found" };
  if (resp.status === 401 || resp.status === 403) {
    return { ok: false, reason: `${resp.status} not public` };
  }
  if (!resp.ok) {
    return { ok: false, reason: `HTTP ${resp.status}` };
  }

  let body: string;
  try {
    body = await resp.text();
  } catch (e) {
    return { ok: false, reason: `failed to read body: ${(e as Error).message}` };
  }

  if (looksLikeSignInPage(body, ct)) {
    return { ok: false, reason: "not public (received sign-in interstitial)" };
  }

  // For markdown / csv / txt expected formats, an HTML response is also wrong.
  if (ct && ct.includes("text/html") && expectFormat !== "md") {
    return { ok: false, reason: `unexpected content-type ${ct}` };
  }

  if (body.length === 0) {
    return { ok: false, reason: "empty body" };
  }

  return { ok: true, body, bytes: body.length, contentType: ct };
}

function metadataHeader(ref: DiscoveredRef, fetchedAt: string): string {
  return [
    `<!--`,
    `gdrive_id: ${ref.id}`,
    `gdrive_kind: ${ref.kind}`,
    `source_url: ${ref.url}`,
    `fetched_at: ${fetchedAt}`,
    `referenced_from:`,
    ...ref.referenced_from.map((p) => `  - ${p}`),
    `-->`,
    ``,
  ].join("\n");
}

function csvToMarkdownWrapper(csv: string): string {
  return ["```csv", csv.trim(), "```", ""].join("\n");
}

function txtToMarkdownWrapper(txt: string): string {
  return [txt.trim(), ""].join("\n");
}

function targetPath(target: string, ref: DiscoveredRef): string {
  const prefix =
    ref.kind === "document"
      ? "doc"
      : ref.kind === "spreadsheet"
        ? "sheet"
        : ref.kind === "presentation"
          ? "slide"
          : ref.kind === "pdf"
            ? "pdf"
            : "file";
  return resolve(target, `${prefix}-${ref.id}.md`);
}

/**
 * Download a PDF binary from Drive via the API (alt=media) and extract its
 * text content via pdf-parse. Returns plain text suitable for wrapping into
 * the standard raw/gdrive/<id>.md envelope.
 *
 * Requires GOOGLE_API_KEY (the public CSV-export trick used for native docs
 * doesn't work for PDFs — they need the binary stream from the API).
 *
 * Caps the extracted text at 200K chars; PDFs can be huge and the synthesis
 * pass truncates inputs at 60K anyway. Keeps raw/ files reviewable.
 */
async function fetchPdfAsText(
  id: string,
  apiKey: string,
): Promise<{ ok: true; body: string; bytes: number } | { ok: false; reason: string }> {
  const params = new URLSearchParams({
    alt: "media",
    key: apiKey,
    supportsAllDrives: "true",
  });
  let resp: Response;
  try {
    resp = await fetch(`https://www.googleapis.com/drive/v3/files/${id}?${params}`);
  } catch (e) {
    return { ok: false, reason: `network error: ${(e as Error).message}` };
  }
  if (!resp.ok) {
    const body = await resp.text().catch(() => "");
    return { ok: false, reason: `Drive API ${resp.status}: ${body.slice(0, 200)}` };
  }
  let buf: Buffer;
  try {
    const ab = await resp.arrayBuffer();
    buf = Buffer.from(ab);
  } catch (e) {
    return { ok: false, reason: `read body: ${(e as Error).message}` };
  }
  if (buf.length === 0) return { ok: false, reason: "empty body" };

  let text: string;
  try {
    // pdf-parse v2 takes a Uint8Array via the LoadParameters.data field, not
    // a Buffer directly. Buffer is a Uint8Array subclass so the cast is safe.
    const parser = new PDFParse({ data: new Uint8Array(buf) });
    const result = await parser.getText();
    await parser.destroy();
    // TextResult.text is the concatenated whole-document string in v2.
    text = ((result as { text?: string }).text ?? "").trim();
  } catch (e) {
    return { ok: false, reason: `pdf-parse failed: ${(e as Error).message}` };
  }
  if (!text) return { ok: false, reason: "pdf yielded no extractable text (scanned image?)" };
  if (text.length > 200_000) text = `${text.slice(0, 200_000)}\n\n... [PDF text truncated at 200,000 chars]`;
  return { ok: true, body: text, bytes: buf.length };
}

function pdfToMarkdownWrapper(text: string): string {
  return [text.trim(), ""].join("\n");
}

interface IngestedRecord {
  id: string;
  kind: GdriveKind;
  target: string;
  modifiedTime?: string;
  fetched_at?: string;
}

interface PriorManifest {
  ingested?: IngestedRecord[];
}

interface RunSummary {
  scanned_files: number;
  total_refs: number;
  by_kind: Record<GdriveKind, number>;
  ingested: IngestedRecord[];
  unchanged: { id: string; kind: GdriveKind; modifiedTime: string }[];
  skipped_kind: { id: string; kind: GdriveKind; url: string; referenced_from: string[] }[];
  skipped_deny: { id: string; kind: GdriveKind }[];
  failed: { id: string; kind: GdriveKind; url: string; reason: string; referenced_from: string[] }[];
  /** Items found inside folders that we couldn't ingest (binaries, PDFs, etc). */
  skipped_binary: { id: string; mimeType: string; name: string; folder_id: string }[];
  /** Files removed because they correspond to refs no longer in scope. */
  removed_orphans: string[];
}

async function readPriorManifest(target: string): Promise<PriorManifest | null> {
  try {
    const text = await readFile(join(target, "manifest.yaml"), "utf8");
    return yaml.load(text) as PriorManifest;
  } catch {
    return null;
  }
}

interface DriveFileMetadata {
  modifiedTime: string;
  mimeType: string;
  name: string;
}

/**
 * Get just the metadata for a Drive file (modifiedTime, name, mimeType).
 * Used to skip fetches when the file hasn't changed since last ingest.
 * Returns null on any error (caller will fall back to fetching).
 */
async function getFileMetadata(id: string, apiKey: string): Promise<DriveFileMetadata | null> {
  const params = new URLSearchParams({
    fields: "modifiedTime,mimeType,name",
    key: apiKey,
    supportsAllDrives: "true",
  });
  try {
    const resp = await fetch(`https://www.googleapis.com/drive/v3/files/${id}?${params}`);
    if (!resp.ok) return null;
    const data = (await resp.json()) as DriveFileMetadata;
    return data;
  } catch {
    return null;
  }
}

/**
 * List the contents of a Drive folder via Drive API. Requires GOOGLE_API_KEY.
 * Throws on auth or permission errors so the caller can flag the folder.
 */
async function listFolderContents(folderId: string, apiKey: string): Promise<DriveFileMeta[]> {
  const out: DriveFileMeta[] = [];
  let pageToken: string | undefined = undefined;

  do {
    const params = new URLSearchParams({
      q: `'${folderId}' in parents and trashed = false`,
      key: apiKey,
      fields: "nextPageToken, files(id, name, mimeType)",
      pageSize: "1000",
      supportsAllDrives: "true",
      includeItemsFromAllDrives: "true",
    });
    if (pageToken) params.set("pageToken", pageToken);

    const url = `https://www.googleapis.com/drive/v3/files?${params}`;
    const resp = await fetch(url);

    if (!resp.ok) {
      const body = await resp.text().catch(() => "");
      throw new Error(`Drive API ${resp.status} for folder ${folderId}: ${body.slice(0, 300)}`);
    }

    const data = (await resp.json()) as { files?: DriveFileMeta[]; nextPageToken?: string };
    if (data.files) out.push(...data.files);
    pageToken = data.nextPageToken;
  } while (pageToken);

  return out;
}

/**
 * Walk a folder tree and add any docs/sheets/slides found to the ref map.
 * Skips binaries and other non-native types — those are recorded in skipped_binary.
 */
async function expandFolder(
  folderRef: DiscoveredRef,
  byKey: Map<string, DiscoveredRef>,
  skippedBinary: RunSummary["skipped_binary"],
  apiKey: string,
  visitedFolders: Set<string>,
  depth: number,
): Promise<void> {
  if (depth > MAX_FOLDER_DEPTH) {
    warn(`folder ${folderRef.id}: max depth ${MAX_FOLDER_DEPTH} reached, not recursing further`);
    return;
  }
  if (visitedFolders.has(folderRef.id)) return;
  visitedFolders.add(folderRef.id);

  let contents: DriveFileMeta[];
  try {
    contents = await listFolderContents(folderRef.id, apiKey);
  } catch (e) {
    warn(`folder ${folderRef.id}: ${(e as Error).message}`);
    throw e; // bubble up so caller can flag in failed[]
  }

  info(`  folder ${folderRef.id}: ${contents.length} item(s)`);

  for (const item of contents) {
    const itemKind = MIME_TO_KIND[item.mimeType];

    if (itemKind === "folder") {
      // Recurse into sub-folder.
      const subRef: DiscoveredRef = {
        id: item.id,
        kind: "folder",
        referenced_from: [`(inside folder ${folderRef.id})`],
        url: viewUrl("folder", item.id),
      };
      try {
        await expandFolder(subRef, byKey, skippedBinary, apiKey, visitedFolders, depth + 1);
      } catch {
        // already warned; keep going
      }
      continue;
    }

    if (
      itemKind === "document" ||
      itemKind === "spreadsheet" ||
      itemKind === "presentation" ||
      itemKind === "pdf"
    ) {
      const key = `${itemKind}:${item.id}`;
      let ref = byKey.get(key);
      if (!ref) {
        ref = {
          id: item.id,
          kind: itemKind,
          referenced_from: [`(inside folder ${folderRef.id})`],
          url: viewUrl(itemKind, item.id),
        };
        byKey.set(key, ref);
      } else {
        const tag = `(inside folder ${folderRef.id})`;
        if (!ref.referenced_from.includes(tag)) ref.referenced_from.push(tag);
      }
      continue;
    }

    // Anything else — docx/xlsx/pptx, APKs, images, videos, etc. — skipped as binary.
    skippedBinary.push({
      id: item.id,
      mimeType: item.mimeType,
      name: item.name,
      folder_id: folderRef.id,
    });
  }
}

export async function ingestGdrive(): Promise<void> {
  const cfg = await getSource("gdrive");
  const target = resolve(RAW_DIR, "gdrive");
  await ensureDir(target);

  // Read prior manifest so we can do modifiedTime-based skip on unchanged docs.
  // First-ever run has no prior; in that case everything fetches as before.
  const prior = await readPriorManifest(target);
  const priorById = new Map<string, IngestedRecord>();
  if (prior?.ingested) {
    for (const entry of prior.ingested) priorById.set(entry.id, entry);
  }
  if (priorById.size > 0) {
    info(`Prior ingest had ${priorById.size} entries; will skip-if-unchanged via modifiedTime.`);
  }

  info(`Scanning raw/${cfg.scan_root}/ for Google Drive references...`);
  const initialRefs = await scanForRefs(cfg.scan_root);
  const ingestKinds = new Set(cfg.ingest_kinds);
  const denySet = new Set(cfg.deny);

  const summary: RunSummary = {
    scanned_files: 0,
    total_refs: 0,
    by_kind: { document: 0, spreadsheet: 0, presentation: 0, pdf: 0, file: 0, folder: 0 },
    ingested: [],
    unchanged: [],
    skipped_kind: [],
    skipped_deny: [],
    failed: [],
    skipped_binary: [],
    removed_orphans: [],
  };

  // Start with the refs found by scanning gitbook content.
  const refMap = new Map<string, DiscoveredRef>();
  for (const r of initialRefs) refMap.set(`${r.kind}:${r.id}`, r);

  info(`Initial scan: ${initialRefs.length} unique Drive refs.`);

  // If folder ingest is enabled, expand each folder via Drive API to find
  // contained docs/sheets/slides. Requires GOOGLE_API_KEY.
  if (ingestKinds.has("folder")) {
    if (!GOOGLE_API_KEY) {
      warn(
        `'folder' is in ingest_kinds but GOOGLE_API_KEY is not set. ` +
          `Folders will be flagged as failed; their contents won't be discovered. ` +
          `See tools/.env.example for setup instructions.`,
      );
      for (const folderRef of initialRefs.filter((r) => r.kind === "folder")) {
        summary.failed.push({
          id: folderRef.id,
          kind: "folder",
          url: folderRef.url,
          reason: "folder ingest enabled in MANIFEST but GOOGLE_API_KEY is not set",
          referenced_from: folderRef.referenced_from,
        });
      }
    } else {
      const folderRefs = initialRefs.filter((r) => r.kind === "folder" && !denySet.has(r.id));
      info(`Expanding ${folderRefs.length} folder(s) via Drive API...`);
      const visitedFolders = new Set<string>();
      for (const folderRef of folderRefs) {
        try {
          await expandFolder(folderRef, refMap, summary.skipped_binary, GOOGLE_API_KEY, visitedFolders, 0);
        } catch (e) {
          summary.failed.push({
            id: folderRef.id,
            kind: "folder",
            url: folderRef.url,
            reason: `folder listing failed: ${(e as Error).message.slice(0, 200)}`,
            referenced_from: folderRef.referenced_from,
          });
        }
      }
    }
  }

  const allRefs = [...refMap.values()];
  summary.total_refs = allRefs.length;
  for (const r of allRefs) summary.by_kind[r.kind]++;

  info(`Total refs after folder expansion: ${allRefs.length}. By kind: ${JSON.stringify(summary.by_kind)}.`);
  info(`Items skipped inside folders (binaries/PDFs/images/etc.): ${summary.skipped_binary.length}`);
  info(`Ingest kinds (per MANIFEST): ${[...ingestKinds].join(", ")}`);

  const fetchedAt = new Date().toISOString();

  // Track which target files we expect to exist after this run, for orphan cleanup.
  const expectedFiles = new Set<string>();

  for (const ref of allRefs) {
    // Folders themselves are not ingested as content; only their listing was used above.
    if (ref.kind === "folder") continue;

    if (!ingestKinds.has(ref.kind)) {
      summary.skipped_kind.push({ id: ref.id, kind: ref.kind, url: ref.url, referenced_from: ref.referenced_from });
      continue;
    }
    if (denySet.has(ref.id)) {
      summary.skipped_deny.push({ id: ref.id, kind: ref.kind });
      continue;
    }

    const dst = targetPath(target, ref);
    expectedFiles.add(dst);

    // Skip-if-unchanged check: if API key available, query Drive for the
    // current modifiedTime; if it matches what we recorded last run AND the
    // existing target file is still on disk, no need to re-fetch.
    let currentModifiedTime: string | null = null;
    if (GOOGLE_API_KEY) {
      const meta = await getFileMetadata(ref.id, GOOGLE_API_KEY);
      if (meta) currentModifiedTime = meta.modifiedTime;
    }
    const priorRecord = priorById.get(ref.id);
    if (
      priorRecord &&
      currentModifiedTime &&
      priorRecord.modifiedTime === currentModifiedTime &&
      (await fileExists(dst))
    ) {
      summary.unchanged.push({ id: ref.id, kind: ref.kind, modifiedTime: currentModifiedTime });
      // Carry the prior record forward so the manifest records it too.
      summary.ingested.push({
        id: ref.id,
        kind: ref.kind,
        target: rel(RAW_DIR, dst),
        modifiedTime: currentModifiedTime,
        fetched_at: priorRecord.fetched_at,
      });
      continue;
    }

    // PDFs go through the Drive API binary-download path with pdf-parse.
    // Native docs (document/spreadsheet/presentation) use the public export
    // URL — no API key needed for those.
    if (ref.kind === "pdf") {
      if (!GOOGLE_API_KEY) {
        summary.failed.push({
          id: ref.id,
          kind: ref.kind,
          url: ref.url,
          reason: "PDF ingest requires GOOGLE_API_KEY (binary download via Drive API)",
          referenced_from: ref.referenced_from,
        });
        expectedFiles.delete(dst);
        continue;
      }
      info(`fetching pdf ${ref.id} ...`);
      const pdfOutcome = await fetchPdfAsText(ref.id, GOOGLE_API_KEY);
      if (!pdfOutcome.ok) {
        warn(`  failed: ${pdfOutcome.reason}`);
        summary.failed.push({
          id: ref.id,
          kind: ref.kind,
          url: ref.url,
          reason: pdfOutcome.reason,
          referenced_from: ref.referenced_from,
        });
        expectedFiles.delete(dst);
        continue;
      }
      const header = metadataHeader(ref, fetchedAt);
      const body = pdfToMarkdownWrapper(pdfOutcome.body);
      const finalContent = `${header}${body.endsWith("\n") ? body : `${body}\n`}`;
      await writeFileEnsured(dst, finalContent);
      summary.ingested.push({
        id: ref.id,
        kind: ref.kind,
        target: rel(RAW_DIR, dst),
        modifiedTime: currentModifiedTime ?? undefined,
        fetched_at: fetchedAt,
      });
      continue;
    }

    const exportU = exportUrl(ref.kind, ref.id);
    if (!exportU) {
      summary.failed.push({
        id: ref.id,
        kind: ref.kind,
        url: ref.url,
        reason: "no public export URL for this kind",
        referenced_from: ref.referenced_from,
      });
      expectedFiles.delete(dst); // failed: file shouldn't exist
      continue;
    }

    const expectFormat: "md" | "csv" | "txt" =
      ref.kind === "document" ? "md" : ref.kind === "spreadsheet" ? "csv" : "txt";

    info(`fetching ${ref.kind} ${ref.id} ...`);
    const outcome = await fetchExport(exportU, expectFormat);

    if (!outcome.ok) {
      warn(`  failed: ${outcome.reason}`);
      summary.failed.push({
        id: ref.id,
        kind: ref.kind,
        url: ref.url,
        reason: outcome.reason,
        referenced_from: ref.referenced_from,
      });
      expectedFiles.delete(dst);
      continue;
    }

    const header = metadataHeader(ref, fetchedAt);
    const body =
      ref.kind === "document"
        ? outcome.body
        : ref.kind === "spreadsheet"
          ? csvToMarkdownWrapper(outcome.body)
          : txtToMarkdownWrapper(outcome.body);
    const finalContent = `${header}${body.endsWith("\n") ? body : `${body}\n`}`;
    await writeFileEnsured(dst, finalContent);
    summary.ingested.push({
      id: ref.id,
      kind: ref.kind,
      target: rel(RAW_DIR, dst),
      modifiedTime: currentModifiedTime ?? undefined,
      fetched_at: fetchedAt,
    });
  }

  // Orphan cleanup: any content .md file in raw/gdrive/ that doesn't correspond
  // to a current ref (e.g., previously ingested doc no longer linked from any
  // in-scope gitbook page) should be removed. Skip tool-meta files.
  const META_FILES = new Set(["manifest.yaml", "_failures.md"]);
  try {
    const entries = await readdir(target);
    for (const name of entries) {
      if (META_FILES.has(name)) continue;
      if (!name.endsWith(".md")) continue;
      const fp = join(target, name);
      if (!expectedFiles.has(fp)) {
        await rm(fp);
        summary.removed_orphans.push(name);
      }
    }
  } catch {
    // Empty target dir; nothing to clean.
  }

  // Write the manifest of what's in raw/gdrive/.
  const manifest = {
    source_id: cfg.id,
    source_kind: cfg.kind,
    scan_root: cfg.scan_root,
    pulled_at: fetchedAt,
    ingest_kinds: cfg.ingest_kinds,
    counts: {
      total_refs: summary.total_refs,
      ingested: summary.ingested.length,
      unchanged: summary.unchanged.length,
      skipped_kind: summary.skipped_kind.length,
      skipped_deny: summary.skipped_deny.length,
      failed: summary.failed.length,
      removed_orphans: summary.removed_orphans.length,
    },
    by_kind: summary.by_kind,
    // Persist modifiedTime + fetched_at so the next run can do incremental skip.
    ingested: summary.ingested.map((x) => ({
      id: x.id,
      kind: x.kind,
      target: x.target,
      modifiedTime: x.modifiedTime,
      fetched_at: x.fetched_at,
    })),
  };
  await writeFileEnsured(resolve(target, "manifest.yaml"), yaml.dump(manifest, { lineWidth: 120 }));

  // Write a human-readable failures + skips report.
  const lines: string[] = [];
  lines.push(`# Google Drive Ingest — Failures and Skips`);
  lines.push("");
  lines.push(`Generated: ${fetchedAt}`);
  lines.push(`Total refs: ${summary.total_refs}`);
  lines.push(`Ingested: ${summary.ingested.length}`);
  lines.push(`Failed: ${summary.failed.length}`);
  lines.push(`Skipped (kind not in ingest_kinds): ${summary.skipped_kind.length}`);
  lines.push(`Skipped (in deny list): ${summary.skipped_deny.length}`);
  lines.push("");

  if (summary.failed.length > 0) {
    lines.push(`## Failed (broken or non-public) — needs human attention`);
    lines.push("");
    for (const f of summary.failed) {
      lines.push(`### \`${f.id}\` (${f.kind})`);
      lines.push(`- **URL:** ${f.url}`);
      lines.push(`- **Reason:** ${f.reason}`);
      lines.push(`- **Referenced from:**`);
      for (const r of f.referenced_from) lines.push(`  - \`${r}\``);
      lines.push("");
    }
  }

  if (summary.skipped_kind.length > 0) {
    lines.push(`## Skipped — kind not in ingest_kinds`);
    lines.push("");
    lines.push(`These are kinds (typically \`file\` for generic Drive files like .apk binaries, or \`folder\`) that we don't auto-ingest. To opt in to a specific one, add its ID to a future explicit-include mechanism — for now they're listed for reference only.`);
    lines.push("");
    for (const s of summary.skipped_kind) {
      lines.push(`- \`${s.id}\` (${s.kind}) — ${s.url}`);
      for (const r of s.referenced_from) lines.push(`  - referenced from: \`${r}\``);
    }
    lines.push("");
  }

  if (summary.skipped_deny.length > 0) {
    lines.push(`## Skipped — in deny list`);
    lines.push("");
    for (const s of summary.skipped_deny) lines.push(`- \`${s.id}\` (${s.kind})`);
    lines.push("");
  }

  if (summary.skipped_binary.length > 0) {
    lines.push(`## Skipped — non-native types found inside folders`);
    lines.push("");
    lines.push(
      `These items were enumerated from folder contents but skipped because they are not native Google Workspace types ` +
        `(documents/sheets/slides). Includes PDFs, Office files, images, APKs, archives, etc. ` +
        `Listed for reference; not ingested.`,
    );
    lines.push("");
    // Group by parent folder for readability.
    const byFolder = new Map<string, RunSummary["skipped_binary"]>();
    for (const item of summary.skipped_binary) {
      if (!byFolder.has(item.folder_id)) byFolder.set(item.folder_id, []);
      byFolder.get(item.folder_id)!.push(item);
    }
    for (const [folderId, items] of byFolder) {
      lines.push(`### Folder \`${folderId}\` (${items.length} item(s))`);
      for (const item of items) {
        lines.push(`- \`${item.id}\` — **${item.name}** (\`${item.mimeType}\`)`);
      }
      lines.push("");
    }
  }

  await writeFileEnsured(resolve(target, "_failures.md"), lines.join("\n"));

  // Compact stdout summary.
  const fetchedCount = summary.ingested.length - summary.unchanged.length;
  info(
    `gdrive ingest: ${fetchedCount} fetched, ` +
      `${summary.unchanged.length} unchanged (skipped via modifiedTime), ` +
      `${summary.failed.length} failed, ` +
      `${summary.skipped_kind.length} skipped (kind), ` +
      `${summary.skipped_deny.length} skipped (deny), ` +
      `${summary.removed_orphans.length} orphans removed.`,
  );
  if (summary.failed.length > 0) {
    warn(`See raw/gdrive/_failures.md for details on broken/non-public links.`);
  }

  await logEvent(
    "ingest",
    `gdrive → raw/gdrive/ (${fetchedCount} fetched, ${summary.unchanged.length} unchanged, ${summary.failed.length} failed, ${summary.removed_orphans.length} orphans removed)`,
    [
      `total refs: ${summary.total_refs}`,
      `kinds ingested: ${cfg.ingest_kinds.join(", ")}`,
    ],
  );

  // Defensive: ensure sha256 import isn't unused — used by other ingesters; keep import for symmetry.
  void sha256;
}
