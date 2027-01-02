import { execFile } from "node:child_process";
import { copyFile, mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join, relative, resolve } from "node:path";
import { promisify } from "node:util";
import { globby } from "globby";
import yaml from "js-yaml";
import { getSource, RAW_DIR, unlistedRepos } from "../config.js";
import { ensureDir, writeFileEnsured } from "../util/files.js";
import { error, info, logEvent, warn } from "../util/log.js";

const execFileP = promisify(execFile);

interface RepoMeta {
  name: string;
  full_name: string;
  description: string | null;
  default_branch: string;
  archived: boolean;
  fork: boolean;
  private: boolean;
  language: string | null;
  license: { name: string } | null;
  pushed_at: string;
  ssh_url: string;
  clone_url: string;
}

async function listOrgRepos(org: string): Promise<RepoMeta[]> {
  // Use the gh CLI to list all repos in the org. Paginates automatically.
  const { stdout } = await execFileP(
    "gh",
    [
      "api",
      "--paginate",
      `orgs/${org}/repos?per_page=100&type=public`,
      "--jq",
      "[.[] | {name, full_name, description, default_branch, archived, fork, private, language, license, pushed_at, ssh_url, clone_url}]",
    ],
    { maxBuffer: 64 * 1024 * 1024 },
  );

  // gh emits one JSON array per page when --paginate is used with --jq. Concatenate them.
  const arrays = stdout
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0)
    .map((s) => JSON.parse(s) as RepoMeta[]);
  return arrays.flat();
}

export async function shallowClone(cloneUrl: string, branch: string, dest: string): Promise<string> {
  await execFileP("git", ["clone", "--depth", "1", "--single-branch", "--branch", branch, cloneUrl, dest], {
    maxBuffer: 64 * 1024 * 1024,
  });
  const { stdout } = await execFileP("git", ["-C", dest, "rev-parse", "HEAD"]);
  return stdout.trim();
}

export async function extractFiles(repoDir: string, globs: string[], destDir: string): Promise<string[]> {
  const matches = await globby(globs, {
    cwd: repoDir,
    dot: true,
    onlyFiles: true,
    ignore: ["node_modules/**", ".git/**"],
  });
  const written: string[] = [];
  for (const m of matches) {
    const src = join(repoDir, m);
    const dst = join(destDir, m);
    await ensureDir(dirname(dst));
    try {
      await copyFile(src, dst);
      written.push(m);
    } catch (e) {
      warn(`Failed to copy ${src}: ${(e as Error).message}`);
    }
  }
  return written;
}

export async function ingestRepos(): Promise<void> {
  const cfg = await getSource("repos");
  const target = resolve(RAW_DIR, "repos");
  await ensureDir(target);

  info(`Listing repos in org '${cfg.org}'...`);
  let repos: RepoMeta[];
  try {
    repos = await listOrgRepos(cfg.org);
  } catch (e) {
    error(`Failed to list repos via gh CLI: ${(e as Error).message}`);
    error(`Ensure 'gh' is installed and authenticated: 'gh auth status'.`);
    throw e;
  }

  const denySet = new Set(cfg.deny);
  const allowSet = cfg.allow.length === 0 ? null : new Set(cfg.allow);

  const eligible = repos.filter((r) => {
    if (r.archived || r.private || r.fork) return false;
    if (denySet.has(r.name)) return false;
    if (allowSet && !allowSet.has(r.name)) return false;
    return true;
  });

  info(`Eligible: ${eligible.length} of ${repos.length} repos.`);

  // Someone must decide about new repos. Lint repeats this warning at the end of
  // the update, where it is seen.
  const unlisted = unlistedRepos(cfg, repos.filter((r) => !r.archived && !r.private && !r.fork).map((r) => r.name));
  if (unlisted.length) warn(`New repositories, not in the wiki: ${unlisted.join(", ")}. Add each to allow or deny in raw/MANIFEST.yaml.`);

  const summary: { name: string; sha: string | null; file_count: number; error?: string }[] = [];

  for (const repo of eligible) {
    const repoTarget = join(target, repo.name);
    let tmp: string | null = null;
    try {
      info(`Processing ${repo.full_name}...`);
      tmp = await mkdtemp(join(tmpdir(), `g2pwiki-${repo.name}-`));
      const sha = await shallowClone(repo.clone_url, repo.default_branch, tmp);

      // Wipe and recreate the per-repo target.
      await rm(repoTarget, { recursive: true, force: true });
      await ensureDir(repoTarget);

      const extracted = await extractFiles(tmp, cfg.extract_globs, repoTarget);

      const manifest = {
        name: repo.name,
        full_name: repo.full_name,
        description: repo.description,
        url: `https://github.com/${repo.full_name}`,
        clone_url: repo.clone_url,
        default_branch: repo.default_branch,
        sha,
        pulled_at: new Date().toISOString(),
        license: repo.license?.name ?? null,
        language: repo.language,
        pushed_at: repo.pushed_at,
        file_count: extracted.length,
        files: extracted.sort(),
      };
      await writeFileEnsured(join(repoTarget, "manifest.yaml"), yaml.dump(manifest, { lineWidth: 120 }));

      summary.push({ name: repo.name, sha, file_count: extracted.length });
    } catch (e) {
      const msg = (e as Error).message;
      error(`Failed for ${repo.full_name}: ${msg}`);
      summary.push({ name: repo.name, sha: null, file_count: 0, error: msg });
    } finally {
      if (tmp) {
        await rm(tmp, { recursive: true, force: true }).catch(() => {});
      }
    }
  }

  // Top-level summary across all repos in this run.
  const summaryPath = join(target, "_summary.yaml");
  await writeFileEnsured(
    summaryPath,
    yaml.dump(
      {
        org: cfg.org,
        pulled_at: new Date().toISOString(),
        total_repos: repos.length,
        eligible_repos: eligible.length,
        unlisted_repos: unlisted,
        summary,
      },
      { lineWidth: 120 },
    ),
  );

  const successCount = summary.filter((s) => !s.error).length;
  info(`Ingested ${successCount}/${eligible.length} repos.`);
  await logEvent("ingest", `repos → raw/repos/ (${successCount}/${eligible.length} repos)`, [
    `org: ${cfg.org}`,
    `failed: ${summary.filter((s) => s.error).length}`,
  ]);
}

// Standalone helper for relative path computation if needed elsewhere
export function _relPath(from: string, to: string): string {
  return relative(from, to).split(/[\\/]/).join("/");
}
