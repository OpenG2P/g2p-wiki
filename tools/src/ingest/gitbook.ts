import { execFile } from "node:child_process";
import { copyFile, rm } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { promisify } from "node:util";
import yaml from "js-yaml";
import { getSource, RAW_DIR, WIKI_ROOT } from "../config.js";
import { ensureDir, rel, walk, writeFileEnsured } from "../util/files.js";
import { info, logEvent, warn } from "../util/log.js";

const execFileP = promisify(execFile);

interface FileEntry {
  source_path: string;
  rel_path: string;
  bytes: number;
}

export async function ingestGitbook(): Promise<void> {
  const cfg = await getSource("gitbook");
  const sourceRoot = resolve(WIKI_ROOT, process.env.OPENG2P_DOCS_PATH ?? cfg.path);
  const target = resolve(RAW_DIR, "gitbook");

  info(`Source: ${sourceRoot}`);
  info(`Target: ${target}`);

  // Capture the source's HEAD SHA if it is a git repo, for pinning.
  let sha: string | null = null;
  try {
    const { stdout } = await execFileP("git", ["-C", sourceRoot, "rev-parse", "HEAD"]);
    sha = stdout.trim();
  } catch {
    warn(`Source ${sourceRoot} is not a git repo or git is unavailable. Continuing without SHA.`);
  }

  // Clear and recreate target.
  await rm(target, { recursive: true, force: true });
  await ensureDir(target);

  const isExcluded = (full: string) => {
    const lower = full.toLowerCase();
    for (const pat of cfg.exclude_patterns) {
      if (lower.includes(`/${pat.toLowerCase()}/`) || lower.endsWith(`/${pat.toLowerCase()}`)) return true;
    }
    return false;
  };

  const files: FileEntry[] = [];
  for await (const file of walk(sourceRoot, isExcluded)) {
    const ext = file.slice(file.lastIndexOf("."));
    if (!cfg.include_extensions.includes(ext)) continue;

    const r = rel(sourceRoot, file);
    const dest = join(target, r);
    await ensureDir(dirname(dest));
    await copyFile(file, dest);

    files.push({
      source_path: file,
      rel_path: r,
      bytes: 0, // populated below if needed; skipped for speed
    });
  }

  const manifest = {
    source_id: cfg.id,
    source_kind: cfg.kind,
    source_path: sourceRoot,
    sha,
    pulled_at: new Date().toISOString(),
    file_count: files.length,
    excluded_patterns: cfg.exclude_patterns,
    files: files.map((f) => f.rel_path).sort(),
  };
  await writeFileEnsured(join(target, "manifest.yaml"), yaml.dump(manifest, { lineWidth: 120 }));

  info(`Ingested ${files.length} files from gitbook source.`);
  await logEvent("ingest", `gitbook → raw/gitbook/ (${files.length} files)`, [
    `source: ${sourceRoot}`,
    sha ? `sha: ${sha}` : "sha: (no git repo)",
  ]);
}
