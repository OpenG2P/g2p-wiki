---
title: Helm & Docker Versioning Strategy and CI
type: source
slug: source-gitbook-releases-helm-docker-versioning-and-ci-readme
sources:
  - gitbook/releases/helm-docker-versioning-and-ci/README.md
related: []
tags:
  - versioning
  - helm
  - docker
  - ci
  - release-management
  - semver
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: high
source_hash: 39b57d58bdf5ae2b577288811ebe6e45cacba817adfd50c2c759cfdb6090d6a2
source_urls:
  - 'https://docs.openg2p.org/latest/releases/helm-docker-versioning-and-ci'
---
## Origin

GitBook page at `gitbook/releases/helm-docker-versioning-and-ci/README.md` — the authoritative description of OpenG2P's automated Helm + Docker versioning and publishing scheme.

## Summary

OpenG2P derives artifact versions purely from git (branch/tag name plus `git rev-list --count HEAD`), never from files in the working tree. Every commit produces one immutable version shared by every Docker image and Helm chart the repo publishes, plus a moving alias (e.g. `develop`) as a human convenience. Versions follow SemVer: `develop` branch builds produce `0.0.0-develop.N`, release-line branches produce `X.Y.0-rc.N`, and release tags (`1.0.0`, annotated) promote the already-tested RC digest rather than rebuilding. The scheme replaces an older dual path-filtered workflow that allowed images and charts to drift apart, and it guarantees that pinning a chart version genuinely pins the entire artifact tree.

## Key claims

- One version per commit, shared by every image and chart that commit produces.
- The immutable version (`0.0.0-develop.39`) is always published alongside the moving alias (`develop` tag); deployments must pin the immutable form.
- A `git tag -a X.Y.Z` release **promotes** the already-published image digest — it is a retag, not a rebuild; tagging a commit CI never built fails with "nothing to promote."
- `Chart.yaml` stores a static placeholder `version: 0.0.0-develop`; CI overrides it with `helm package --version <derived>` at publish time, so a local `helm install` from the clone shows the placeholder.
- The `rc.N` counter is `git rev-list --count HEAD` and never resets per patch; after `1.0.0` is tagged the same branch immediately emits `1.0.1-rc.N`, not another `1.0.0-rc.N`, ensuring SemVer ordering is never violated.
- Release tags must be **annotated** (`git tag -a`) — the tag message is rendered verbatim as the "Release notes" block in the changelog; a lightweight tag falls back to the commit list only.
- No `v` prefix: release tags are bare `1.0.0`, not `v1.0.0`; the pipeline rejects `v`-prefixed release tags.
- A branch named `1.0.0` is rejected by the pipeline — branches are mutable, releases must come from tags.
- Feature/fix branches (e.g. `g2p-4567`) produce `0.0.0-g2p-4567.44` images but **no chart** is published for them.
- Published images carry OCI labels `org.opencontainers.image.revision` (exact commit) and `org.openg2p.pin.*` (resolved commits of external refs), enabling full provenance tracing without pulling layers.

## Terminology introduced

- **Immutable version** — a version string (e.g. `0.0.0-develop.39`) that resolves to the same bytes forever; never overwritten.
- **Moving alias** — a Docker tag (e.g. `develop`) that always points at the newest build of a given branch; a human convenience, not used by stable deployments.
- **Release** — SemVer bare `X.Y.Z`; a semantic status meaning "stable, supported"; not the moment content becomes immutable (it always was).
- **Release candidate (RC)** — a version with `-rc.N` suffix, produced on a release-line branch before a tag is applied.
- **Release-line branch** — a branch named `X.Y` (e.g. `1.0`) from which all `X.Y.*` RCs and releases are cut; one branch covers the whole patch series.
- **Promote / retag** — the act of retagging an existing image digest to a new version string without rebuilding; what `git tag -a X.Y.Z` triggers.
- **`frozen=true` flag** — internal pipeline flag meaning "this is a release build; promote existing digest"; the name is legacy, the semantics are "is a release."
- **Commit ordinal (`N`)** — `git rev-list --count HEAD`; monotonically increasing per branch, used as the suffix in immutable version strings.

## Cross-references

- Versioning Conventions (operations/deployment) — broader org-wide conventions for Odoo modules and git repos in general; this page explicitly supersedes those conventions for the automated Helm + Docker scheme.
- CI pipeline page (`ci-pipeline.md`) — details the reusable workflow, the `@v1` rollout model, and a diagram.
- Changelogs page (`changelogs.md`) — covers release notes, changelog publishing, and the role of AI summaries.
- Onboarding a new repo page (`onboarding-a-new-repo.md`) — step-by-step guide and copy-paste prompt for adopting the central pipeline.
- Publishing to GitLab page (`publishing-to-gitlab.md`) — covers GitLab Container Registry and Helm Package Registry as an alternative to Docker Hub + gh-pages.

## Notes for synthesis

- The source explicitly states this scheme supersedes an older per-repo approach involving dual path-filtered workflows, `GITHUB_RUN_NUMBER` suffixes, and `v`-prefixed tags; entity pages for individual repos may still reference the old approach if their source files pre-date adoption of the central pipeline.
- The `1.0` release-line branch is described as optional for one-off releases; synthesis passes should not assert it is required.
- The `org.openg2p.pin.*` OCI label convention for external refs (e.g. `openg2p-fastapi-common`) is a non-obvious traceability mechanism worth surfacing in entity pages for services that vendor external common libraries.
