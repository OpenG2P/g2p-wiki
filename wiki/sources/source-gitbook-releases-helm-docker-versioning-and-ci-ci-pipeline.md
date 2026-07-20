---
title: 'CI Pipeline: Central Reusable Workflow for Build, Version, and Publish'
type: source
slug: source-gitbook-releases-helm-docker-versioning-and-ci-ci-pipeline
sources:
  - gitbook/releases/helm-docker-versioning-and-ci/ci-pipeline.md
related: []
tags:
  - ci
  - github-actions
  - docker
  - helm
  - versioning
  - packaging
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: high
source_hash: fd797978e05004e3699fe88962f05ba69a4bbeaf7e1cc53cee1dd27fd5b8eada
source_urls:
  - >-
    https://docs.openg2p.org/latest/releases/helm-docker-versioning-and-ci/ci-pipeline
---
## Origin

GitBook page at `gitbook/releases/helm-docker-versioning-and-ci/ci-pipeline.md`, part of the OpenG2P releases and versioning documentation section.

## Summary

All CI logic for building, versioning, and publishing OpenG2P services lives in a single reusable GitHub Actions workflow in the `openg2p-packaging` repository. Each service repo keeps only a thin ~40-line caller stub that declares what the repo contains (images, chart, pins) but carries no versioning logic. The pipeline runs four jobs — version derivation, image build/promote (matrix), Helm chart packaging, and changelog generation — and publishes images to Docker Hub and charts to `openg2p-helm` gh-pages. Release builds do not rebuild from source; they promote the exact digest that was tested on the RC line. Pinning the stub to `@v1` (a moving major tag) means policy changes in `openg2p-packaging` propagate to every repo and every branch on the next run, without PRs.

## Key claims

- All CI versioning and publish logic lives once in `openg2p/openg2p-packaging` as a reusable GitHub Actions workflow; service repos hold only a thin caller stub.
- The pipeline has four jobs: `version` (runs `derive-version.sh`), `images` (matrix, one per declared image), `chart` (helm package + inject version/tags), and `changelog` (AI-generated from commit messages).
- On develop/RC/feature branches, images are built and pushed with an immutable version tag plus a moving `develop` alias; on a release tag, images are promoted by retag (`docker buildx imagetools create`) — never rebuilt.
- Immutable versions are never overwritten: both image and chart steps check for an existing artifact and fail rather than clobber.
- Build-args that are git refs are resolved to SHAs before the build and recorded as OCI labels (`org.openg2p.pin.<arg>`), so two builds of the same commit produce the same image.
- The workflow uses no per-artifact path filters: every push produces the complete set (images + chart + changelog) at one version, preventing image/chart drift.
- The stub pins to `@v1`, a moving major tag on `openg2p-packaging`; moving `v1` rolls new policy to all repos and all branches without any stub PRs.
- Immutable `v1.x.y` pegs are kept forever for rollback.
- The publish target is pluggable: the default publishes to Docker Hub and `openg2p-helm` gh-pages, but a repo can instead publish to GitLab (Container Registry + Helm Package Registry) via a few stub input overrides.
- The caller stub physically lives per-branch; it changes only when a repo's own structure changes (new image, moved chart), not when CI policy changes.

## Terminology introduced

- **reusable workflow** — a GitHub Actions workflow in `openg2p-packaging` that service repos call via `uses:`, carrying all build/version/publish logic.
- **caller stub** — the ~40-line `.github/workflows/build-publish.yml` in each service repo; declares structure but contains no logic.
- **promote / retag** — the release mechanism: `docker buildx imagetools create` retags the tested RC digest as the release version, producing a bit-for-bit identical image without rebuilding.
- **`@v1` (moving major tag)** — a git tag on `openg2p-packaging` that floats to the latest backward-compatible pipeline release; moving it instantly updates all callers.
- **`org.openg2p.pin.<arg>` label** — OCI image label recording the resolved SHA for each build-arg that was a git ref, enabling reproducibility auditing.
- **`derive-version.sh`** — the versioning script in `ci/version/` that emits the single version for a commit, shared by all jobs in the run.

## Cross-references

- `openg2p-packaging` repository — hosts the reusable workflow and all shared CI scripts
- `openg2p-helm` repository — gh-pages target for published Helm chart packages
- Docker Hub (`openg2p/*`) — image publish target for the default (classic) path
- GitLab Container Registry and Helm Package Registry — alternative publish target
- Changelogs page (`changelogs.md`) — describes the AI changelog generation job in detail
- Versioning strategy page (`README.md`) — describes `derive-version.sh` and the version scheme
- Publishing to GitLab page (`publishing-to-gitlab.md`) — describes the alternate publish target

## Notes for synthesis

- The "no path filters" design decision (all-or-nothing builds) is explicitly motivated by a past failure mode where image and chart versions drifted under independent triggers — worth capturing in entity or concept pages covering the packaging pipeline.
- The compatibility rule for moving `v1` is stated as: may change *how* things build, never *what version* a commit gets. This is a non-obvious invariant for operators managing release lines.
- The source references an onboarding page (`onboarding-a-new-repo.md`) for the `v1`-promotion procedure; that page is not summarised here and may warrant its own source page.
