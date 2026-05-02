import { readFile, rm } from "node:fs/promises";
import { resolve } from "node:path";
import yaml from "js-yaml";
import { getSource, RAW_DIR, type GdriveKind } from "../config.js";
import { ensureDir, rel, sha256, walk, writeFileEnsured } from "../util/files.js";
import { info, logEvent, warn } from "../util/log.js";

const PATTERNS: ReadonlyArray<[GdriveKind, RegExp]> = [
  ["document", /https?:\/\/docs\.google\.com\/document\/d\/([a-zA-Z0-9_-]{10,})/g],
  ["spreadsheet", /https?:\/\/docs\.google\.com\/spreadsheets\/d\/([a-zA-Z0-9_-]{10,})/g],
  ["presentation", /https?:\/\/docs\.google\.com\/presentation\/d\/([a-zA-Z0-9_-]{10,})/g],
  ["file", /https?:\/\/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]{10,})/g],
  ["folder", /https?:\/\/drive\.google\.com\/drive\/folders\/([a-zA-Z0-9_-]{10,})/g],
];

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

  for await (const f of walk(root, (p) => p.endsWith("manifest.yaml"))) {
    if (!f.endsWith(".md")) continue;
    const text = await readFile(f, "utf8");
    const relPath = rel(RAW_DIR, f);
    for (const [kind, re] of PATTERNS) {
      for (const match of text.matchAll(re)) {
        const id = match[1];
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
  const prefix = ref.kind === "document" ? "doc" : ref.kind === "spreadsheet" ? "sheet" : "slide";
  return resolve(target, `${prefix}-${ref.id}.md`);
}

interface RunSummary {
  scanned_files: number;
  total_refs: number;
  by_kind: Record<GdriveKind, number>;
  ingested: { id: string; kind: GdriveKind; bytes: number; target: string }[];
  skipped_kind: { id: string; kind: GdriveKind; url: string; referenced_from: string[] }[];
  skipped_deny: { id: string; kind: GdriveKind }[];
  failed: { id: string; kind: GdriveKind; url: string; reason: string; referenced_from: string[] }[];
}

export async function ingestGdrive(): Promise<void> {
  const cfg = await getSource("gdrive");
  const target = resolve(RAW_DIR, "gdrive");
  await rm(target, { recursive: true, force: true });
  await ensureDir(target);

  info(`Scanning raw/${cfg.scan_root}/ for Google Drive references...`);
  const refs = await scanForRefs(cfg.scan_root);
  const ingestKinds = new Set(cfg.ingest_kinds);
  const denySet = new Set(cfg.deny);

  const summary: RunSummary = {
    scanned_files: 0, // filled below by re-walking — but we don't strictly need it here
    total_refs: refs.length,
    by_kind: { document: 0, spreadsheet: 0, presentation: 0, file: 0, folder: 0 },
    ingested: [],
    skipped_kind: [],
    skipped_deny: [],
    failed: [],
  };
  for (const r of refs) summary.by_kind[r.kind]++;

  info(`Found ${refs.length} unique Drive refs across kinds: ${JSON.stringify(summary.by_kind)}`);
  info(`Ingest kinds (per MANIFEST): ${[...ingestKinds].join(", ")}`);

  const fetchedAt = new Date().toISOString();

  for (const ref of refs) {
    if (!ingestKinds.has(ref.kind)) {
      summary.skipped_kind.push({ id: ref.id, kind: ref.kind, url: ref.url, referenced_from: ref.referenced_from });
      continue;
    }
    if (denySet.has(ref.id)) {
      summary.skipped_deny.push({ id: ref.id, kind: ref.kind });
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
    const dst = targetPath(target, ref);
    await writeFileEnsured(dst, finalContent);
    summary.ingested.push({ id: ref.id, kind: ref.kind, bytes: outcome.bytes, target: rel(RAW_DIR, dst) });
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
      skipped_kind: summary.skipped_kind.length,
      skipped_deny: summary.skipped_deny.length,
      failed: summary.failed.length,
    },
    by_kind: summary.by_kind,
    ingested: summary.ingested.map((x) => ({ id: x.id, kind: x.kind, target: x.target })),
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

  await writeFileEnsured(resolve(target, "_failures.md"), lines.join("\n"));

  // Compact stdout summary.
  info(
    `gdrive ingest: ${summary.ingested.length} ingested, ` +
      `${summary.failed.length} failed, ` +
      `${summary.skipped_kind.length} skipped (kind), ` +
      `${summary.skipped_deny.length} skipped (deny).`,
  );
  if (summary.failed.length > 0) {
    warn(`See raw/gdrive/_failures.md for details on broken/non-public links.`);
  }

  await logEvent("ingest", `gdrive → raw/gdrive/ (${summary.ingested.length} ingested, ${summary.failed.length} failed)`, [
    `total refs: ${summary.total_refs}`,
    `kinds ingested: ${cfg.ingest_kinds.join(", ")}`,
  ]);

  // Defensive: ensure sha256 import isn't unused — used by other ingesters; keep import for symmetry.
  void sha256;
}
