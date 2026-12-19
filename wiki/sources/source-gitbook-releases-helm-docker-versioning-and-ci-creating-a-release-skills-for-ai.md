---
title: Creating a Release - Skills for AI
type: source
slug: >-
  source-gitbook-releases-helm-docker-versioning-and-ci-creating-a-release-skills-for-ai
sources:
  - >-
    gitbook/releases/helm-docker-versioning-and-ci/creating-a-release-skills-for-ai.md
related: []
tags:
  - release
  - helm
  - docker
  - ci
  - versioning
  - multi-repo
  - ai-agent
  - skills
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 0538fbc503b18038ee9f2298ad2eef95d3ea05b8b5067ae77df5ff1c5502be0e
source_urls:
  - >-
    https://docs.openg2p.org/latest/releases/helm-docker-versioning-and-ci/creating-a-release-skills-for-ai
---
## Origin

GitBook page at `releases/helm-docker-versioning-and-ci/creating-a-release-skills-for-ai.md` in the OpenG2P documentation repository; written while cutting the OAS 1.0.0 release.

## Summary

This page is a formal "skill" — a structured set of instructions an AI coding agent (such as Claude Code) loads to cut a multi-repository OpenG2P release in the correct bottom-up dependency order. It defines nine inviolable rules (foremost: never move or overwrite a published version), a Step 0 version-mapping phase that must be approved before any change is made, a layered tagging order (libraries → services → platform → products → umbrella charts → clusters → docs), and a per-repository checklist covering re-pinning, version-string setting, chart rendering, build verification, tagging, and release verification. The page also documents pitfalls discovered during OAS 1.0.0 (parallel chart publish races, catalogue page lag, default `develop` image tags in subcharts, UI `deps.json` as an unpinned dependency) and supplies two Python helper scripts for comparing Docker image digests and reading OCI label pins from Docker Hub without a daemon.

## Key claims

- A published version (tag, chart, image) must never be moved, deleted, or overwritten; a fix always becomes a new patch version.
- The release order is strictly bottom-up: libraries → IAM and other consumer services → shared services (Consent Manager, Partner Management, Master Data, AWE) → Registry Platform → product registries and Composite → umbrella charts (Commons Base, Commons Services) → optionally clusters → docs.
- Step 0 requires building a full version map — covering chart dependencies, Dockerfile `ARG` refs, pipeline `images.pins`, UI `deps.json` refs, and npm/PyPI OpenG2P library deps — and getting explicit person approval before any change.
- Tags are bare annotated `N.N.N`; a new release of a repo raises the second digit (`1.4.4 → 1.5.0`); a first release is `1.0.0`; a fix within the same release raises the patch (`1.3.0 → 1.3.1`).
- Commit messages include what was pinned (was → now) but must not name the target version or the product release, because a commit may end up tagged as a different version.
- Pipeline pins must use `<tag>^{}` for annotated tags (resolves to the commit); `git ls-remote <repo> '<tag>^{}'` returning nothing indicates a lightweight tag that must be pinned by its plain name.
- Before publishing docs, every top-level chart must be downloaded as published, rendered, and checked: every OpenG2P image must carry a version tag — no `develop`, `latest`, or branch names — in the rendered output, not just `Chart.yaml`.
- Cluster upgrades use `helm upgrade --reset-then-reuse-values`; plain `--reuse-values` retains old image tags.
- Parallel chart publishes race on the shared `gh-pages` branch; tags should be pushed ~90 seconds apart.
- Release images must carry the same digest as the build they promote (retagged, not rebuilt); the two Python scripts verify digest equality and read OCI label pins directly from Docker Hub.
- A subchart's default image tag may be `develop`; only a full render reveals this.
- The page doubles as a Claude Code skill saved at `.claude/skills/cut-release/SKILL.md` in the working repository.

## Terminology introduced

- **Skill** — a structured instruction set an AI agent loads to perform a repeatable, multi-step task; usable both as a pasted chat prompt and as a persistent file-based skill.
- **Version map (Step 0)** — the pre-release artefact listing every repository's current pin, last tag, latest green build, and proposed new version; must be approved before changes begin.
- **Bottom-up order** — the tagging sequence that ensures every dependency is released before the parent that pins it.
- **Audit** — the working record kept per release step (repo, old tag, new tag, tagged commit, what changed, checks performed); not published.
- **`changelog_kind: library`** — a repository classification indicating it is tagged only, with no build artefact; services that use it are pinned to it next.
- **`deps.json`** — a UI source-clone manifest whose `ref` field must be pinned to a tag, not a branch, to avoid an unpinned UI dependency.
- **`org.opencontainers.image.revision`** / **`org.openg2p.pin.<arg>`** — OCI image labels carrying the source commit SHA and the commit SHAs of pinned library builds; the Python helper scripts surface these.

## Cross-references

- OAS (OpenAgriStack) release, specifically version 1.0.0, used as the driving example throughout.
- Companion page "Cutting a release" (`cutting-a-release.md`) covering single-repository tagging and version-build mechanics.
- Companion page "Changelogs" (`changelogs.md`) explaining changelog baseline behaviour.
- Registry Platform (`scripts/bump-rp-version.sh`) as an example of a repository-specific bump script.
- Commons Base and Commons Services as the umbrella charts at the top of the dependency order.
- Consent Manager, Partner Management, Master Data, and AWE as the shared services layer.
- Postgres Init charts (before 1.2.0) as a known subchart with a defaulting `develop` image tag.
- OpenG2P versions catalogue (`openg2p.github.io/versions/index.html`) as the public release index.
- Helm and Rancher chart indexes as the distribution targets for published charts.
- Docker Hub as the image registry; `registry-1.docker.io` API used by the helper scripts.

## Notes for synthesis

- This page is both documentation and an executable agent skill; synthesis passes for entity or concept pages should note that the OpenG2P release process is intentionally AI-agent-aware.
- The pitfalls section is a dense, empirically-derived list from OAS 1.0.0; several items (Registry Widgets workflow, Postgres Init default tag, `helm dependency update` hang) describe known defects in the pipeline and tooling that may still be open — worth flagging as candidates for the research queue.
- The page references a companion "Cutting a release" page for single-repo mechanics; a source page for that document would complement this one and together they form the complete release-process knowledge.
- No contradiction with other known sources detected, but the page is self-contained and does not cross-reference wiki pages, so link resolution is deferred to the cross-repo synthesis pass.
