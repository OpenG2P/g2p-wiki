---
title: 'Cutting a Release: Step-by-Step Tagging Instructions'
type: source
slug: source-gitbook-releases-helm-docker-versioning-and-ci-cutting-a-release
sources:
  - gitbook/releases/helm-docker-versioning-and-ci/cutting-a-release.md
related: []
tags:
  - release
  - ci-cd
  - helm
  - docker
  - versioning
  - tagging
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: 0a8ad59c3ace8ffabfe58d4f2a2a909523a147bbe17898373e85fb71d3b79033
source_urls:
  - >-
    https://docs.openg2p.org/latest/releases/helm-docker-versioning-and-ci/cutting-a-release
---
## Origin

GitBook documentation page at `gitbook/releases/helm-docker-versioning-and-ci/cutting-a-release.md`, part of the Helm & Docker Versioning and CI section.

## Summary

This page provides step-by-step operational instructions for tagging and publishing a release in OpenG2P repositories. It covers three release paths: standard releases from a release line branch, one-off releases from `develop`, and patch releases on an existing line. The core constraint is that a tag pipeline *promotes* an already-built image digest rather than building one — so the branch pipeline must be green before the tag is pushed. The tag must be a bare version number (e.g., `1.1.0`, not `v1.1.0`), must be annotated, and must land on the exact commit that CI already built.

## Key claims

- A tag pipeline promotes an existing RC image digest to the release version; it does not rebuild anything.
- The branch pipeline must reach GREEN before the tag is pushed — pushing branch and tag together causes a race condition where the promote step fails with "nothing to promote".
- Tag names must be bare semver (`1.1.0`), not prefixed (`v1.1.0`); a `v`-prefixed tag causes the pipeline to stop with an error.
- Tags must be annotated (`git tag -a … -m "…"`); lightweight tags publish successfully but produce a release with no Release notes section.
- Release line branches are named without the patch component (`1.1`); tagging `1.1.0` as a branch name stops the pipeline.
- Patch numbers must be sequential with no gaps; skipping a patch number (e.g., `1.1.3` after `1.1.1`) causes the pipeline to stop.
- A failed tag pipeline publishes nothing — no image, no chart, no changelog entry — leaving no partial/half-released state to clean up.
- To recover from a tag pushed to an unbuilt commit: delete the tag, push the branch, wait for green, then re-tag that commit.
- Wrong release notes can be fixed by editing the Release description and re-running the pipeline — re-tagging is not needed or recommended.
- A verified release requires: green tag pipeline, image present at `…:1.1.0`, chart `1.1.0` in the Helm repo, and a changelog entry at openg2p.github.io/versions.

## Terminology introduced

- **Release line branch** — a branch named with major.minor only (e.g., `1.1`), used as the base for all patch releases on that line.
- **Annotated tag** — a git tag created with `git tag -a`, whose message becomes the release notes.
- **RC image** — a release-candidate image published by the branch pipeline (e.g., `1.1.0-rc.<n>`), promoted to the final tag by the tag pipeline.
- **Promote** — the tag pipeline action of re-tagging an existing RC image digest to the release version, without rebuilding.

## Cross-references

- Helm & Docker Versioning Strategy and CI (README) — rationale for immutable versions, promote-don't-rebuild, and release lines.
- Changelogs page — release notes content, editing release notes after tagging.
- CI pipeline page — per-job description of what each pipeline stage does.
- openg2p.github.io/versions — public changelog site for GitLab-hosted repos.

## Notes for synthesis

- This page is purely operational (the how); it explicitly defers the rationale to the README sibling page. An entity or concept page on the CI/CD release process should synthesise both together.
- The "nothing to promote" failure mode and its recovery steps are well-documented and worth capturing in any flow page about the release process.
- The verification checklist (image, chart, changelog) implies four distinct artefact registries are involved; their locations are not named in this page and would need the CI pipeline page or README to fill in.
