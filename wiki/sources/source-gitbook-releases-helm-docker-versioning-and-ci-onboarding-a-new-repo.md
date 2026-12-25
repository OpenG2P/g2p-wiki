---
title: Onboarding a New Repo to the Central CI Pipeline
type: source
slug: source-gitbook-releases-helm-docker-versioning-and-ci-onboarding-a-new-repo
sources:
  - gitbook/releases/helm-docker-versioning-and-ci/onboarding-a-new-repo.md
related: []
tags:
  - ci
  - helm
  - docker
  - versioning
  - onboarding
  - github-actions
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: high
source_hash: f0ece546fb50740df5d2e277a174c9c6fd3b7b12e5cd85e0deab2203a8cc566c
source_urls:
  - https://docs.openg2p.org/operations/deployment/helm-docker-versioning-and-ci/onboarding-a-new-repo
---
## Origin

GitBook page at `releases/helm-docker-versioning-and-ci/onboarding-a-new-repo.md`, part of the OpenG2P Helm & Docker Versioning and CI documentation section.

## Summary

This document describes how to onboard any OpenG2P repository onto the central versioning, CI, and changelog pipeline hosted in `openg2p-packaging`. Onboarding consists of replacing a repo's existing CI workflows with a minimal caller stub ([`.github/workflows/build-publish.yml`](https://github.com/openg2p/consent-manager/blob/develop/.github/workflows/build-publish.yml)) that delegates all logic to the reusable workflow at `openg2p/openg2p-packaging/.github/workflows/build-publish.yml@v1`. The canonical exemplar is `consent-manager`; a template is available in [`ci/samples/caller-stub.yml`](https://github.com/openg2p/openg2p-packaging/blob/main/ci/samples/caller-stub.yml) within the packaging repo. The document also covers how pipeline-wide changes are rolled out: by moving the floating `v1` tag in `openg2p-packaging`, subject to a strict compatibility rule that prohibits changing the version string a given commit receives under `v1`.

## Key claims

- Onboarding is accomplished by creating a thin stub workflow in [`.github/workflows/build-publish.yml`](https://github.com/openg2p/consent-manager/blob/develop/.github/workflows/build-publish.yml) and deleting the old `docker-build*.yml` and `helm-publish.yml` files.
- The stub must call `uses: openg2p/openg2p-packaging/.github/workflows/build-publish.yml@v1` with `packaging-ref: v1`.
- Two `workflow_dispatch` inputs (`changelog_skip_ai` and `changelog_regenerate`) must be declared in every stub with byte-identical wording, because GitHub renders the "Run workflow" dialog from the calling repo's own workflow — reusable workflows cannot supply those inputs centrally.
- The `images` input is a JSON array where each entry describes a Docker image: `{ "name", "repo", "dockerfile", "context"?, "pins"? }`. The `pins` field is only needed when a Dockerfile declares an `ARG` that is a git ref.
- `chart-image-paths` should list only OpenG2P-owned image tag paths in `values.yaml`, not third-party images; discovered by grepping for `repository: openg2p/…`.
- Image tags in `values.yaml` should be set to a placeholder; `Chart.yaml` must keep `version: 0.0.0-develop`; real values are injected at publish time by CI.
- Feature branches build images at `0.0.0-<branch-name>.N` and skip chart/changelog publishing, so smoke-testing on a throwaway branch is safe.
- Three org-level prerequisites: `OPENROUTER_API_KEY` secret (for AI changelog summaries), GitHub Pages enabled on `openg2p-packaging/gh-pages`, and the bot PAT (`OPENG2P_BOT_GITHUB_PAT`) with push rights to `openg2p-helm` and `openg2p-packaging`.
- Pipeline changes reach all repos by moving the floating `v1` tag in `openg2p-packaging` (`git tag -f v1 && git push -f origin v1`).
- Recommended rollout sequence: cut an immutable peg tag (e.g. `v1.2.0`), canary on one repo by pinning its stub to `@v1.2.0`, then move `v1`.
- **Ordering constraint:** if a caller stub is pushed referencing a new input before `v1` exposes it, the run fails with `startup_failure`; `v1` must be moved first.
- **Compatibility rule:** `v1` changes may alter how artifacts are built but must never change the version string a given commit receives. Format changes (e.g., `-rc.` → `-alpha.`) require a `v2`.
- Every `v1.x.y` peg tag must be kept permanently as an audit trail and rollback point.

## Terminology introduced

- **Caller stub** — the minimal per-repo [`.github/workflows/build-publish.yml`](https://github.com/openg2p/consent-manager/blob/develop/.github/workflows/build-publish.yml) that calls the central reusable workflow; contains no versioning or path-filter logic.
- **Reusable workflow** — the central [`build-publish.yml`](https://github.com/openg2p/consent-manager/blob/develop/.github/workflows/build-publish.yml) in `openg2p-packaging` that holds all build, versioning, and changelog logic.
- **`v1` (floating tag)** — a mutable Git tag in `openg2p-packaging` that all stubs reference; moving it rolls out changes to every onboarded repo on their next run.
- **Peg tag** — an immutable versioned tag (e.g. `v1.2.0`) cut before moving `v1`, used for canary testing and rollback.
- **`startup_failure`** — the error that occurs when a caller stub references an input that the current `v1` does not yet expose.
- **`changelog_skip_ai`** — workflow dispatch boolean to publish a changelog from commit messages only, bypassing the AI summary.
- **`changelog_regenerate`** — workflow dispatch string to backfill an AI summary for a release that published without one.
- **`pins`** — per-image field listing `{ arg, repo, ref }` entries so CI can resolve a Dockerfile's git-ref ARGs to SHAs at build time.

## Cross-references

- `openg2p-packaging` repository — hosts the central reusable workflow and changelog infrastructure.
- `consent-manager` repository — the canonical working exemplar of an onboarded caller stub.
- `openg2p-helm` repository — receives chart publishes; the bot PAT requires push access to it.
- Helm & Docker Versioning Strategy and CI — the parent documentation section that this page is part of.
- `OPENG2P_BOT_GITHUB_PAT` — organisation-level GitHub Actions secret.
- `OPENROUTER_API_KEY` — organisation-level Actions secret for AI changelog generation.

## Notes for synthesis

- The byte-identical `workflow_dispatch` block requirement is a non-obvious coupling: any repo that drifts from the canonical wording will present a different UI to operators. The entity page for `openg2p-packaging` or a CI concept page should call this out explicitly.
- The `startup_failure` ordering constraint (move `v1` before pushing a stub that uses a new input) is an operational footgun worth surfacing in any deployment or onboarding runbook.
- The compatibility rule distinguishing safe `v1` changes from version-format changes requiring `v2` is a policy decision that should be captured in a concept or entity page for the versioning pipeline, not just this source.
- The source does not specify which repos are currently onboarded; that list would need to be derived from other sources or the `openg2p-packaging` repository itself.
