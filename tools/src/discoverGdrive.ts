import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { RAW_DIR, SYNTHESISE_INCLUDE_PREFIX } from "./config.js";
import { rel, walk, writeFileEnsured } from "./util/files.js";
import { info, logEvent } from "./util/log.js";

type DriveKind = "document" | "spreadsheet" | "presentation" | "file" | "folder";

// Capture set includes `\` so we can also match URLs where gitbook/markdown
// has escaped underscores (e.g., `\_`) inside the ID. Backslashes are stripped
// from the captured string before use — Drive IDs themselves never contain `\`.
const PATTERNS: ReadonlyArray<[DriveKind, RegExp]> = [
  ["document", /https?:\/\/docs\.google\.com\/document\/d\/([a-zA-Z0-9_\-\\]{10,})/g],
  ["spreadsheet", /https?:\/\/docs\.google\.com\/spreadsheets\/d\/([a-zA-Z0-9_\-\\]{10,})/g],
  ["presentation", /https?:\/\/docs\.google\.com\/presentation\/d\/([a-zA-Z0-9_\-\\]{10,})/g],
  ["file", /https?:\/\/drive\.google\.com\/file\/d\/([a-zA-Z0-9_\-\\]{10,})/g],
  ["folder", /https?:\/\/drive\.google\.com\/drive\/folders\/([a-zA-Z0-9_\-\\]{10,})/g],
];

function cleanId(captured: string): string {
  return captured.replace(/\\/g, "");
}

const KIND_LABEL: Record<DriveKind, string> = {
  document: "Documents",
  spreadsheet: "Spreadsheets",
  presentation: "Presentations",
  file: "Generic Drive files",
  folder: "Folders",
};

interface Reference {
  id: string;
  kind: DriveKind;
  referenced_from: Set<string>;
  example_url: string;
}

function urlFor(kind: DriveKind, id: string): string {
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

export async function discoverGdrive(): Promise<void> {
  const gitbookRoot = resolve(RAW_DIR, "gitbook");
  const refs = new Map<string, Reference>(); // key = `${kind}:${id}` to avoid same id across kinds
  const prefix = SYNTHESISE_INCLUDE_PREFIX;
  let scannedFiles = 0;
  let inScopeFiles = 0;

  for await (const f of walk(gitbookRoot, (p) => p.endsWith("manifest.yaml"))) {
    if (!f.endsWith(".md")) continue;
    scannedFiles++;
    const relPath = rel(RAW_DIR, f);
    if (prefix && !relPath.startsWith(prefix)) continue;
    inScopeFiles++;
    const text = await readFile(f, "utf8");

    for (const [kind, re] of PATTERNS) {
      // RegExp.prototype.matchAll requires the global flag — we set /g above.
      for (const match of text.matchAll(re)) {
        const id = cleanId(match[1]);
        if (id.length < 10) continue; // post-strip sanity check
        const key = `${kind}:${id}`;
        let ref = refs.get(key);
        if (!ref) {
          ref = { id, kind, referenced_from: new Set(), example_url: urlFor(kind, id) };
          refs.set(key, ref);
        }
        ref.referenced_from.add(relPath);
      }
    }
  }

  // Group by kind for the report.
  const byKind: Record<DriveKind, Reference[]> = {
    document: [],
    spreadsheet: [],
    presentation: [],
    file: [],
    folder: [],
  };
  for (const ref of refs.values()) {
    byKind[ref.kind].push(ref);
  }
  for (const k of Object.keys(byKind) as DriveKind[]) {
    byKind[k].sort((a, b) => a.id.localeCompare(b.id));
  }

  const total = refs.size;
  const counts = (Object.keys(byKind) as DriveKind[]).map((k) => `${KIND_LABEL[k]}: ${byKind[k].length}`).join(", ");

  // Build the report.
  const lines: string[] = [];
  lines.push(`# Google Drive Discovery Report`);
  lines.push("");
  lines.push(`Generated: ${new Date().toISOString()}`);
  if (prefix) {
    lines.push(`Scanned: ${inScopeFiles}/${scannedFiles} markdown files under raw/gitbook/ (filter: SYNTHESISE_INCLUDE_PREFIX='${prefix}')`);
  } else {
    lines.push(`Scanned: ${scannedFiles} markdown files under raw/gitbook/`);
  }
  lines.push(`Found: ${total} unique Google Drive references — ${counts}.`);
  lines.push("");
  lines.push(
    `> This is an inventory only. Nothing has been ingested. ` +
      `Once you decide which kinds to ingest by default and which (if any) to deny, ` +
      `the next step is to run an ingest pass that fetches each via its public export URL.`,
  );
  lines.push("");

  for (const kind of Object.keys(byKind) as DriveKind[]) {
    const items = byKind[kind];
    if (items.length === 0) continue;
    lines.push(`## ${KIND_LABEL[kind]} (${items.length})`);
    lines.push("");
    for (const ref of items) {
      lines.push(`### \`${ref.id}\``);
      lines.push(`- **URL:** ${ref.example_url}`);
      lines.push(`- **Referenced from (${ref.referenced_from.size}):**`);
      for (const src of [...ref.referenced_from].sort()) {
        lines.push(`  - \`${src}\``);
      }
      lines.push("");
    }
  }

  const reportPath = resolve(RAW_DIR, "gdrive-discovery.md");
  await writeFileEnsured(reportPath, lines.join("\n"));

  info(`Discovery complete. Scanned ${scannedFiles} files. Found ${total} unique Drive refs.`);
  info(`Report written to: ${rel(RAW_DIR, reportPath)} (under raw/, gitignored)`);
  await logEvent("ingest", `discover:gdrive — ${total} unique refs across ${scannedFiles} gitbook files`, [
    counts,
    `report: raw/gdrive-discovery.md`,
  ]);
}
