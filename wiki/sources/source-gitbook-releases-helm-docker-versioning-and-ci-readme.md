---
title: Helm & Docker Versioning Strategy and CI — README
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
  - releases
  - pipeline
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: cd737fef11fde21c2e8aa720cf20c3fc37ad623870bd8ac2359001d82944c972
source_urls:
  - 'https://docs.openg2p.org/latest/releases/helm-docker-versioning-and-ci'
---
## Origin

GitBook documentation page at `gitbook/releases/helm-docker-versioning-and-ci/README.md`, serving as the authoritative description of OpenG2P's automated Helm chart and Docker image versioning and publishing pipeline.

## Summary

OpenG2P applies a single version to every artifact (Docker image and Helm chart) produced from a given commit, with that version derived purely from git state (branch or tag name plus commit ordinal) rather than any file in the working tree. Two forms of every version exist: an immutable build identifier (e.g., `0.0.0-develop.39`) and a moving alias (e.g., the `develop` Docker tag) that always points at the newest build. The scheme separates two previously conflated ideas — immutability (all published versions are immutable by definition) and release status (whether a version is a develop build, release candidate, or stable release). Releases are cut by pushing an annotated git tag, which triggers a promote-not-rebuild step that retagges the already-tested image digest to the bare `X.Y.Z` form; no `v` prefix is used. Feature branch builds produce images only (no charts); develop and release-line branches produce both image and chart at the same derived version. Provenance is carried in OCI labels on every published image and chart, allowing any artifact to be traced back to an exact commit without pulling layers.

## Key claims

- One version per commit: every Docker image and Helm chart produced from the same commit share an identical version string.
- The version is derived from git (branch/tag name + `git rev-list --count HEAD`) and injected at build time; `Chart.yaml` in source keeps a static `version: 0.0.0-develop` placeholder that CI overrides with `helm package --version <derived> --app-version <derived>`.
- Every published version is immutable (never overwritten); the only moving reference is the `develop` Docker tag alias, which is a human convenience and must not be pinned by deployments.
- The commit ordinal `N` (`git rev-list --count HEAD`) maps one-to-one with a commit, making `git rev-list --reverse origin/develop | sed -n '39p'` sufficient to recover the exact source commit from a version suffix alone.
- Version forms by context: `develop` branch → `0.0.0-develop.N`; release-line branch (e.g., `1.0`) → `X.Y.Z-rc.N`; annotated tag `1.0.0` → `1.0.0` (promoted, not rebuilt); feature branch → `0.0.0-<branch-name>.N` (images only, no chart).
- Release tags must be bare `X.Y.Z` (no `v` prefix); the pipeline rejects `v1.0.0` and also rejects a branch named `1.0.0` (branch name must be `1.0`).
- Releases must be annotated tags (`git tag -a`); the annotated tag message is rendered verbatim as release notes in the changelog. Lightweight tags produce no release notes block.
- A tag build promotes the exact OCI digest of a prior CI-built image (retag); it does not rebuild. Therefore the commit to tag must have a completed CI build before the tag is pushed, otherwise the promote step fails with "nothing to promote".
- After tagging `1.0.0`, the next push to the `1.0` branch automatically targets `1.0.1-rc.N` — the pipeline reads the highest reachable `1.0.x` tag and increments the patch. No manual configuration is needed.
- A release-line branch (e.g., `1.0`) is optional for one-off releases; tagging directly on `develop` works identically for a single release.
- Published images carry OCI labels: `org.opencontainers.image.source` (repo URL), `org.opencontainers.image.revision` (exact commit SHA), and `org.openg2p.pin.*` (resolved commit of any external ref compiled in, e.g., `openg2p-fastapi-common`). Charts carry the same annotations.
- This scheme supersedes the older per-repo approach (dual path-filtered workflows, `GITHUB_RUN_NUMBER` suffixes, `v`-prefixed tags) for every repo that has adopted the central pipeline.
- The old approach had two failure modes: images tagged `develop` were overwritten on every push (moving target), and path-filtered workflows allowed images and charts to drift apart (chart pinned an old image digest).

## Terminology introduced

- **Immutable version** — a version string (e.g., `0.0.0-develop.39`) that resolves to the same bytes forever once published; never overwritten.
- **Moving alias** — a Docker tag (e.g., `develop`) that always points at the newest build; a human convenience, must not be pinned by deployments.
- **Release status** — whether a version is a develop build (`0.0.0-develop.N`), release candidate (`X.Y.Z-rc.N`), or stable release (`X.Y.Z`); distinct from immutability (all three are immutable).
- **Release line branch** — a mutable branch named `X.Y` (e.g., `1.0`) used to cut RCs for the entire `X.Y.z` series; never one branch per patch.
- **Promote / retag** — the tag-triggered CI step that copies an already-published OCI digest to a new tag (`1.0.0`) without rebuilding; the mechanism that makes a release traceable to a pre-tested artifact.
- **Commit ordinal (`N`)** — `git rev-list --count HEAD`; monotonically increasing, one-to-one with a commit on a given branch, used as the suffix in all version forms.
- **`frozen` flag** — an internal pipeline flag whose name is described as legacy; its actual meaning is "is a release" (triggers promote-not-rebuild), not "the moment content becomes immutable" (all builds are immutable).
- **`org.openg2p.pin.*`** — OCI label namespace recording the resolved commit SHA of external refs (e.g., shared libraries) compiled into a specific image build.

## Cross-references

- Versioning Conventions page (`operations/deployment/_archive/versioning.md`) — broader org-wide conventions covering Odoo modules and general git repos; this page explicitly limits itself to the automated Helm + Docker scheme.
- CI pipeline page (`ci-pipeline.md`) — reusable workflow implementation, build/promote/publish mechanics, `@v1` rollout model.
- Changelogs page (`changelogs.md`) — where change notes are published, AI summary role, annotated tag message rendering.
- Cutting a release guide (`cutting-a-release.md`) — step-by-step tagging instructions.
- Withdrawing a version guide (`withdrawing-a-version.md`) — deleting published develop builds.
- Onboarding a new repo guide (`onboarding-a-new-repo.md`) — adding the pipeline to a new repo.
- SemVer specification — the versioning scheme is valid SemVer; pre-release sorting (`X.Y.Z-rc.N < X.Y.Z`) is explicitly cited as a correctness constraint for `helm upgrade`.
- OCI image spec — source of the `org.opencontainers.image.*` label namespace used for provenance.

## Notes for synthesis

- The separation of "immutability" from "release status" is a design insight that entity pages on CI/release infrastructure should surface explicitly; the source takes care to correct the conflation that existed under the old scheme.
- The `frozen` flag name mismatch (legacy name, changed meaning) is a potential source of confusion for developers reading pipeline code; worth flagging in any entity page covering the CI pipeline.
- The source is explicit that this page supersedes the older per-repo workflow; any entity or source page covering the old workflow should be cross-referenced and marked as superseded.
- The optional release-line branch (one-off releases can tag directly on `develop`) is a nuance that could be missed; synthesis passes covering release operations should capture it.
- No version of the central reusable pipeline is identified in this README; the CI pipeline page is the canonical reference for that detail.
