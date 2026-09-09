---
title: CI Pipeline — OpenG2P Centralised Build/Publish Workflow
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
  - openg2p-packaging
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: d0af77b4f7e96eaccb88ae3676ca8b0fb18ad1df2b6f82638d7cc0073b09d384
source_urls:
  - >-
    https://docs.openg2p.org/latest/releases/helm-docker-versioning-and-ci/ci-pipeline
---
## Origin

GitBook page at `gitbook/releases/helm-docker-versioning-and-ci/ci-pipeline.md`, part of the OpenG2P releases / CI-versioning documentation section.

## Summary

All build, versioning, promotion, and publish logic for OpenG2P services is centralised in a single reusable GitHub Actions workflow inside the `openg2p-packaging` repository. Each service repo carries only a thin (~40-line) caller stub that declares the images and chart it owns; the stub contains no versioning logic. The pipeline runs four jobs in sequence: `version` (derive one version from the git ref), `images` (build-or-promote per image in a matrix), `chart` (inject version and tags, package and publish the Helm chart), and `changelog` (AI-summarised release notes). On a release tag, images are promoted by digest retag rather than rebuilt, guaranteeing the shipped artefact is bit-for-bit identical to the tested one. Policy changes are distributed to every repo and every branch by moving the `@v1` moving tag in `openg2p-packaging`, with no PRs required in service repos.

## Key claims

- All CI logic lives once in `openg2p-packaging` as a reusable GitHub Actions workflow; service repos hold only a stub that `uses: openg2p/openg2p-packaging/.github/workflows/build-publish.yml@v1`.
- The `version` job runs `derive-version.sh` and emits a single version string consumed by all subsequent jobs.
- The `images` job is a matrix (one job per declared Docker image); on develop/RC/feature it builds and pushes with an immutable tag plus a moving alias (e.g. `develop`); on a release tag it promotes the existing digest via `docker buildx imagetools create` without rebuilding.
- The `chart` job injects the version via `helm package --version/--app-version` and image tags via `yq`, stamps the commit into chart annotations, and publishes to `openg2p-helm` gh-pages.
- Immutable version artefacts (image or chart) are never overwritten — both jobs check for an existing artefact and fail rather than clobber.
- Build-args that are git refs are resolved to commit SHAs before the build and recorded as OCI labels (`org.openg2p.pin.<arg>`), making builds reproducible from the same commit.
- The workflow has no per-artifact path filters — every push produces the full set (images + chart + changelog) at one version, preventing image/chart drift.
- `v1` is a moving major tag; advancing it in `openg2p-packaging` rolls new policy to every repo and branch on their next push without PRs.
- Immutable pegs (`v1.x.y`) are kept forever to allow rollback or selective pinning.
- The caller stub exists per-branch but is effectively static; structural changes (new image, moved chart) are the only reason to update it.

## Terminology introduced

- **Reusable workflow** — a GitHub Actions workflow in `openg2p-packaging` that is called by stubs in service repos via `uses:`.
- **Caller stub** — the thin per-service-repo workflow file that declares images, chart, and pins but contains no logic.
- **Promote (image)** — a retag of an existing digest via `docker buildx imagetools create`, used on release tags to ship exactly what was tested.
- **Moving major tag (`@v1`)** — a mutable git tag in `openg2p-packaging` that points to the latest compatible pipeline version; advancing it propagates policy to all callers.
- **Immutable peg (`v1.x.y`)** — a permanent point-in-time tag for rollback or selective pinning.
- **`org.openg2p.pin.<arg>` label** — OCI image label recording the resolved SHA of a build-arg that was a git ref.

## Cross-references

- `openg2p-packaging` repository (GitHub) — hosts the reusable workflow, `derive-version.sh`, changelog scripts, and `ci/changelog/config.yml`.
- `openg2p-helm` gh-pages — Helm chart repository receiving packaged `.tgz` files.
- Docker Hub (`openg2p/*`) — image registry receiving built and promoted images.
- Versioning strategy page (`README.md` in the same GitBook section) — describes how `derive-version.sh` maps git refs to version strings.
- Changelogs page (`changelogs.md` in the same section) — details the AI changelog job.
- Onboarding page (`onboarding-a-new-repo.md`) — covers the procedure for moving the `v1` tag and the compatibility rule.

## Notes for synthesis

- The "release is a retag, not a rebuild" guarantee is architecturally significant: it means tagging an un-built commit is a hard failure, not a silent risk. Entity or concept pages covering the release process should surface this constraint prominently.
- The deliberate absence of path filters is a design decision worth capturing in any CI/CD concept page — it trades build speed for artefact coherence.
- The `@v1` rolling-policy mechanism is an unusual pattern (policy changes without PRs to callers); any comparison or concept page on OpenG2P's CI should flag it as a key operational lever and risk point.
