---
title: Helm & Docker Versioning Strategy and CI
type: source
slug: source-gitbook-releases-helm-docker-versioning-and-ci-readme
sources:
  - gitbook/releases/helm-docker-versioning-and-ci/README.md
related: []
tags:
  - versioning
  - ci
  - helm
  - docker
  - releases
  - semver
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 6e18940deee4b653335a90f38f29344edd6c91b94571467fdce554353e86aea6
source_urls:
  - https://docs.openg2p.org/operations/deployment/helm-docker-versioning-and-ci
---
## Origin

GitBook page at `gitbook/releases/helm-docker-versioning-and-ci/README.md`, part of the OpenG2P releases section describing the automated Helm and Docker versioning scheme used across all service repositories.

## Summary

OpenG2P derives artifact versions purely from git state — specifically the branch or tag name and the commit ordinal (`git rev-list --count HEAD`) — so the working tree never contains a canonical version string. Every commit on a tracked branch produces exactly one version shared by every Docker image and Helm chart that commit builds, ensuring the chart version alone pins the entire deployment. Two variant forms exist for each build: an immutable versioned reference (e.g., `0.0.0-develop.39`) that is never overwritten, and a moving alias (e.g., `develop`) for human convenience that deployments must never pin. Releases are cut by pushing an annotated git tag; the pipeline promotes the already-tested image digest to the release version rather than rebuilding, making the tag act as a traceability peg rather than a build trigger. The scheme is strict SemVer: a bare `X.Y.Z` is a stable release, any `-suffix` is a pre-release that sorts below it, and the pipeline enforces this — including rejecting `v1.0.0`-style tags.

## Key claims

- One version per commit, shared by all artifacts (Docker images + Helm chart) the repo produces; versions are never stored in source files.
- Version is derived from: branch/tag name + `git rev-list --count HEAD` (commit ordinal `N`), injected at build time via `helm package --version` and image labels.
- `develop` branch produces `0.0.0-develop.N`; release-line branch `1.0` produces `1.0.0-rc.N`; annotated tag `1.0.0` produces `1.0.0`; any other branch produces `0.0.0-<branch>.N` (images only, no Helm chart published).
- All versioned references are immutable once published; only moving aliases (e.g., the `develop` Docker tag) are overwritten.
- Release tagging promotes the existing image digest without rebuilding (`frozen=true` internal flag); the tag commit must already have a successful CI build.
- `Chart.yaml` keeps a static placeholder `version: 0.0.0-develop`; CI overrides it at package time. `values.yaml` image tags are similarly overwritten. Code-level version strings (e.g., `__init__.py`) do not control the artifact version.
- After tagging `1.0.0`, the same `1.0` branch automatically targets `1.0.1-rc.N` on the next push — the pipeline reads the highest reachable `1.0.x` tag and advances the patch target. Nothing needs to be configured.
- One `1.0` branch serves the entire `1.0.x` maintenance series; patch releases are additional annotated tags on the same branch, never new branches.
- The `1.0` release-line branch is optional; for one-off releases, tagging directly on `develop` is supported.
- Pipeline rejects a branch named `1.0.0` (mutable ref cannot be a release source) and rejects tags with a `v` prefix.
- Annotated tag message is rendered verbatim as a "Release notes" block in the changelog; lightweight tags produce no release notes.
- Published Docker images carry OCI labels `org.opencontainers.image.revision` (exact commit SHA), `org.opencontainers.image.source` (repo URL), and `org.openg2p.pin.*` (resolved commit of any external ref compiled in). Published Helm charts carry the same annotations.
- Given a version `0.0.0-develop.39`, the source commit is recoverable via `git rev-list --reverse origin/develop | sed -n '39p'`.

## Terminology introduced

- **commit ordinal (`N`)** — `git rev-list --count HEAD`; the monotonically increasing integer embedded in pre-release version strings; one-to-one with a commit on a given branch.
- **immutable version** — a versioned build reference (e.g., `0.0.0-develop.39`, `1.0.0-rc.5`, `1.0.0`) that once published is never overwritten.
- **moving alias** — a Docker tag or Helm chart reference (e.g., `develop`) that always points at the newest build; never safe to pin in a deployment.
- **release line branch** — a branch named `X.Y` (e.g., `1.0`) that produces release candidates for the `X.Y.z` series and from which releases are tagged.
- **`frozen=true`** — internal CI pipeline flag set when the version is a bare `X.Y.Z`; signals "promote existing digest, do not rebuild."
- **promote** — the CI action of retagging an existing tested image digest to a new version label without rebuilding layers.

## Cross-references

- OpenG2P Versioning policy (org-wide rules, Odoo repos; sibling page `versioning-policy.md`)
- CI pipeline (reusable workflow internals, `@v1` rollout model; `ci-pipeline.md`)
- Cutting a release (step-by-step tagging instructions; `cutting-a-release.md`)
- Withdrawing a version (deleting bad develop builds; `withdrawing-a-version.md`)
- Changelogs (how release notes are published, AI role; `changelogs.md`)
- Onboarding a new repo (`onboarding-a-new-repo.md`)
- SemVer specification (external; enforced by tooling)

## Notes for synthesis

- This page covers the versioning scheme and release workflow conceptually; the actual CI pipeline mechanics, the `@v1` reusable-workflow rollout model, and a build diagram are deferred to `ci-pipeline.md` — that page should be ingested as a companion source.
- The claim that "image repos require a prior CI build before tagging" but "chart-only repos like commons repackage fresh" is a subtle asymmetry worth surfacing in any entity page covering the commons deployment repo.
- The scheme applies to all service repos but the page does not enumerate which repos are onboarded; `onboarding-a-new-repo.md` is the definitive list.
