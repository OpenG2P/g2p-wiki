---
title: OpenG2P GitLab Repositories
type: source
slug: source-gitbook-operations-deployment-gitlab-repositories
sources:
  - gitbook/operations/deployment/gitlab-repositories.md
related: []
tags:
  - gitlab
  - deployment
  - ci-cd
  - repositories
  - migration
  - air-gap
  - helm
  - docker
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: high
source_hash: 57a2d6bb24269b2cf31f0041c3bba1d8c35f81666e820d49dafc31e17cbc5b46
source_urls:
  - 'https://docs.openg2p.org/latest/operations/deployment/gitlab-repositories'
---
## Origin

GitBook page at `gitbook/operations/deployment/gitlab-repositories.md` — the canonical map of OpenG2P's GitLab presence: what lives there, why, how artifacts are published, and how to migrate a repository from GitHub.

## Summary

OpenG2P's core codebase remains on GitHub, but a growing set of private and customer/implementation-specific repositories live on GitLab, with more being migrated over time. GitLab was chosen because it co-locates source, CI, container registry, and Helm Package Registry in a single system, enabling true tenant isolation per project and one-login access to all artifact types — requirements that GHCR and Docker Hub do not satisfy together. A shared `openg2p` group holds public building-block projects (`packaging`, `charts`, `versions`), while each customer or implementation gets its own private group with scoped membership. Artifacts are published at one immutable version per commit via a central CI pipeline included from `openg2p/packaging`; a migration script (`ci/migrate/github-to-gitlab.sh`) mechanically translates repos already on the central pipeline. Because GitLab is a self-contained platform driven by `CI_*` variables, a customer group can be exported and imported into an air-gapped, customer-hosted GitLab instance and run unchanged without any public internet access at deploy time.

## Key claims

- OpenG2P's core codebase stays on GitHub; GitLab hosts private and customer-specific repositories, and more repos are moving there over time.
- GitLab satisfies four requirements in one system: chart + images co-located and versioned together; one Rancher repo URL browses all charts; any artifact can be private with per-project tokens; and one login covers images, charts, source, and CI.
- Images publish to each project's own Container Registry; Helm charts publish to a shared `openg2p/charts` Helm Package Registry so Rancher needs only one repo URL.
- The central CI pipeline lives in `openg2p/packaging` and is included by all repositories; customer repos reference it across the group boundary — there is no per-customer copy of CI logic.
- The `openg2p` top-level group contains: `packaging` (CI pipeline + versioning scripts), `charts` (shared Helm catalogue), `versions` (published changelogs), and per-product repos.
- Each customer gets a private group (e.g. `cus1`) containing a `<product>` project and a private `charts` project for their own Rancher repo.
- Migration script `ci/migrate/github-to-gitlab.sh` from `openg2p/packaging` handles repos already on the central pipeline: creates the project, transplants branch with history and tags, translates the GitHub caller to `.gitlab-ci.yml`, and repoints `values.yaml` image paths.
- The script refuses repos not on the central pipeline (old-style `docker-build*.yml` / `helm-publish.yml` workflows); those must be onboarded first or hand-migrated using a provided manual prompt.
- Retiring the GitHub source deletes `build-publish.yml` in the same commit as the "moved" README note — this prevents that push from triggering a build — then archives the repo.
- A customer group can be handed over to a customer-hosted (including air-gapped) GitLab via group export/import; container images and Helm charts do not move via the export and must be copied separately using `skopeo` and the Helm API.
- Group export/import moves subgroups, repos (all branches and tags), issues, MRs, labels, and members, but NOT container images, Helm charts, CI/CD variables, tokens, or Pages.
- For air-gapped handover, build-time internet dependencies that must be mirrored in include: `openg2p-fastapi-common` (GitHub pin), Dockerfile base images, `common` and `postgres-init` charts, `yq`/`marked` downloads, and OpenRouter (can be skipped with `CHANGELOG_SKIP_AI=true`).
- Rancher must be repointed after handover because the `charts` project gets a new numeric project ID on the destination host.
- The migration is portable because `.gitlab-ci.yml` uses GitLab's predefined `CI_*` variables (registry host, API URL, server host), so the same file resolves correctly on any GitLab host without edits.

## Terminology introduced

- **`openg2p/packaging`** — the central GitLab project holding the shared CI pipeline and versioning/changelog scripts, included by all repositories at `@v1`.
- **`openg2p/charts`** — the shared Helm Package Registry project; adding its URL to Rancher exposes all charts and versions in one catalogue.
- **`openg2p/versions`** — the project where published changelogs (`.md` files) are pushed.
- **customer group** — a private GitLab group (e.g. `cus1`) scoped to one customer or implementation, containing their own product repos and a private `charts` project.
- **group deploy token** — a GitLab deploy token scoped to a customer group that governs who can pull artifacts from that group's registries.
- **air-gapped GitLab** — a fully self-hosted GitLab instance inside a customer's network with no public internet access at deploy time.
- **`CHANGELOG_SKIP_AI=true`** — CI/CD variable that disables the AI-generated changelog step when OpenRouter is unavailable, falling back to human-authored notes.
- **`ci/migrate/github-to-gitlab.sh`** — migration script in `openg2p/packaging` that mechanically translates a GitHub repo (already on the central pipeline) to GitLab.

## Cross-references

- Publishing to GitLab (detailed CI mechanics, registries, tokens, Rancher URL)
- Helm and Docker Versioning Strategy and CI (one-version-per-commit scheme)
- CI pipeline (central pipeline documentation)
- Onboarding a new repo (prerequisite for repos not yet on the central pipeline)
- `openg2p/consent-manager` — named as the working exemplar of a completed GitHub-to-GitLab migration
- Rancher (used as the Helm chart browser, must be repointed after group handover)
- `skopeo` (tool used to copy container images during group handover)

## Notes for synthesis

- This page deliberately defers the "how" to a sibling page (`publishing-to-gitlab.md`) — the entity or source page for that sibling should be treated as the authoritative technical complement to this one; together they form a complete picture of the GitLab artifact pipeline.
- The distinction between what group export/import moves and what it does not (images, charts, variables, tokens) is operationally critical and worth surfacing in any entity page covering GitLab deployment or air-gap handover.
- The script's caveats (refuses old-style workflows, force-pushes on `--apply`, leaves non-build GitHub workflows inert on GitLab) are failure-mode details worth preserving in synthesis to prevent operator mistakes during migrations.
- No version numbers or SHAs are given for `openg2p/packaging`; `v1` is the only reference tag mentioned. The stability contract of `@v1` (whether it is a moving tag or a pinned release) is not stated here and may need clarification from the sibling page.
