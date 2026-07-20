import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import yaml from "js-yaml";
import { getSource, GITLAB_API_URL, GITLAB_TOKEN, RAW_DIR } from "../config.js";
import { ensureDir, writeFileEnsured } from "../util/files.js";
import { error, info, logEvent, warn } from "../util/log.js";
import { extractFiles, shallowClone } from "./repos.js";

/**
 * Ingest structural files from OpenG2P repositories hosted on GitLab.
 *
 * Parallel to the GitHub `repos` source but talks to the GitLab REST API
 * directly (no `glab` CLI dependency). Lists all projects under a group
 * (including subgroups), filters by allow/deny, shallow-clones the default
 * branch, and extracts the same structural globs into raw/repos/<name>/ —
 * the same target the GitHub ingest uses, so downstream synthesis treats
 * GitHub- and GitLab-hosted repos identically.
 *
 * Auth: public groups need no token. Set GITLAB_TOKEN only for private repos.
 */

interface GitlabProject {
  id: number;
  name: string;
  path: string; // last path segment — used as the raw/repos/<name> dir
  path_with_namespace: string; // e.g. "openg2p/g2p-bridge/g2p-bridge"
  description: string | null;
  default_branch: string | null;
  archived: boolean;
  http_url_to_repo: string;
  web_url: string;
}

async function listGroupProjects(group: string): Promise<GitlabProject[]> {
  const projects: GitlabProject[] = [];
  const headers: Record<string, string> = {};
  if (GITLAB_TOKEN) headers["PRIVATE-TOKEN"] = GITLAB_TOKEN;

  // Paginate via GitLab's keyset/offset pagination (x-next-page header).
  let page = 1;
  for (;;) {
    const params = new URLSearchParams({
      include_subgroups: "true",
      per_page: "100",
      page: String(page),
      archived: "false",
      // Only fields we need; GitLab returns the full object regardless, but
      // this documents intent.
      order_by: "path",
      sort: "asc",
    });
    const url = `${GITLAB_API_URL}/groups/${encodeURIComponent(group)}/projects?${params}`;
    const resp = await fetch(url, { headers });
    if (!resp.ok) {
      const body = await resp.text().catch(() => "");
      throw new Error(`GitLab API ${resp.status} for group '${group}': ${body.slice(0, 300)}`);
    }
    const batch = (await resp.json()) as GitlabProject[];
    projects.push(...batch);
    const nextPage = resp.headers.get("x-next-page");
    if (!nextPage) break;
    page = Number(nextPage);
    if (!Number.isFinite(page) || page <= 0) break;
  }
  return projects;
}

export async function ingestGitlabRepos(): Promise<void> {
  const cfg = await getSource("gitlab_repos");
  const target = resolve(RAW_DIR, "repos");
  await ensureDir(target);

  info(`Listing GitLab projects in group '${cfg.group}' (incl. subgroups)...`);
  let projects: GitlabProject[];
  try {
    projects = await listGroupProjects(cfg.group);
  } catch (e) {
    error(`Failed to list GitLab projects: ${(e as Error).message}`);
    error(`For private repos set GITLAB_TOKEN (scope read_api + read_repository).`);
    throw e;
  }

  const denySet = new Set(cfg.deny);
  const allowSet = cfg.allow.length === 0 ? null : new Set(cfg.allow);

  const eligible = projects.filter((p) => {
    if (p.archived) return false;
    if (!p.default_branch) return false; // empty repo
    if (denySet.has(p.path)) return false;
    if (allowSet && !allowSet.has(p.path)) return false;
    return true;
  });

  info(`Eligible: ${eligible.length} of ${projects.length} GitLab projects.`);

  const summary: { name: string; sha: string | null; file_count: number; error?: string }[] = [];

  for (const proj of eligible) {
    const repoTarget = join(target, proj.path);
    let tmp: string | null = null;
    try {
      info(`Processing ${proj.path_with_namespace}...`);
      tmp = await mkdtemp(join(tmpdir(), `g2pwiki-gl-${proj.path}-`));
      const sha = await shallowClone(proj.http_url_to_repo, proj.default_branch as string, tmp);

      await rm(repoTarget, { recursive: true, force: true });
      await ensureDir(repoTarget);

      const extracted = await extractFiles(tmp, cfg.extract_globs, repoTarget);

      const manifest = {
        name: proj.path,
        full_name: proj.path_with_namespace,
        description: proj.description,
        url: proj.web_url,
        clone_url: proj.http_url_to_repo,
        default_branch: proj.default_branch,
        sha,
        pulled_at: new Date().toISOString(),
        host: "gitlab",
        file_count: extracted.length,
        files: extracted.sort(),
      };
      await writeFileEnsured(join(repoTarget, "manifest.yaml"), yaml.dump(manifest, { lineWidth: 120 }));

      summary.push({ name: proj.path, sha, file_count: extracted.length });
    } catch (e) {
      const msg = (e as Error).message;
      error(`Failed for ${proj.path_with_namespace}: ${msg}`);
      summary.push({ name: proj.path, sha: null, file_count: 0, error: msg });
    } finally {
      if (tmp) await rm(tmp, { recursive: true, force: true }).catch(() => {});
    }
  }

  const successCount = summary.filter((s) => !s.error).length;
  await writeFileEnsured(
    join(target, "_gitlab_summary.yaml"),
    yaml.dump(
      {
        group: cfg.group,
        pulled_at: new Date().toISOString(),
        total_projects: projects.length,
        eligible_projects: eligible.length,
        summary,
      },
      { lineWidth: 120 },
    ),
  );

  info(`Ingested ${successCount}/${eligible.length} GitLab repos.`);
  await logEvent("ingest", `gitlab-repos → raw/repos/ (${successCount}/${eligible.length} repos)`, [
    `group: ${cfg.group}`,
    `failed: ${summary.filter((s) => s.error).length}`,
  ]);
}
