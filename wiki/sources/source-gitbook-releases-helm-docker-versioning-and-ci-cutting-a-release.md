---
title: Cutting a Release (How to Tag a Version)
type: source
slug: source-gitbook-releases-helm-docker-versioning-and-ci-cutting-a-release
sources:
  - gitbook/releases/helm-docker-versioning-and-ci/cutting-a-release.md
related: []
tags:
  - releases
  - versioning
  - ci-cd
  - helm
  - docker
  - git
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: high
source_hash: 70f513d377e6593e82693ee39f4c139d4e04deec12bd624977ac4c7ce8870e3f
source_urls:
  - >-
    https://docs.openg2p.org/operations/deployment/helm-docker-versioning-and-ci/cutting-a-release
---
## Origin

GitBook documentation page at `gitbook/releases/helm-docker-versioning-and-ci/cutting-a-release.md`, part of the OpenG2P Helm & Docker versioning and CI section.

## Summary

This page provides step-by-step operational instructions for tagging and publishing a release in an OpenG2P repository. It covers three release scenarios: standard releases from a named release line branch (e.g., `1.1`), one-off releases tagged directly on `develop`, and patch releases on an existing release line. The core mechanism is "promote, don't rebuild" — a release tag pipeline promotes an already-tested release-candidate image digest to the final version, so the branch pipeline must go green before the tag is pushed. Libraries follow a simplified variant with no release-line branch. A "Do not do this" table codifies the most common failure modes and their consequences.

## Key claims

- The branch pipeline must complete successfully (green) **before** pushing the tag; pushing both simultaneously causes a race condition where the tag pipeline fails with "nothing to promote."
- Tags must be annotated (`git tag -a … -m "…"`); lightweight tags result in a release page with no Release notes section.
- Tag names must be bare semver (`1.1.0`), not prefixed with `v`; a `v` prefix causes the pipeline to stop.
- Release-line branches are named after the minor version (`1.1`), not the patch (`1.1.0`); creating a branch named `1.1.0` stops the pipeline.
- Patch numbers must be sequential with no gaps; skipping (e.g., `1.1.3` after `1.1.1`) stops the pipeline.
- Tags must never be moved after their pipeline has published; fixes are released as the next patch version.
- A failed tag pipeline publishes nothing — no image, no chart, no changelog entry — leaving no half-released state.
- Libraries (`openg2p-fastapi-common`, `notifications`, `openg2p-data`) are tagged on `develop` with no release-line branch; their workflow runs on tags only and publishes a release page under Libraries in OpenG2P Versions.
- A library tag does not update any service automatically; services must explicitly pin the library git ref in their Dockerfile and rebuild.
- Concurrent chart publishes to the `gh-pages` branch can race; the job retries five times, and tagging multiple repositories should be spaced ~90 seconds apart.
- Pushing `refs/tags/1.1.0` (full refspec) rather than `1.1.0` avoids ambiguity in repositories that have a same-named branch.
- The recovery path for a "nothing to promote" error is to re-run the failed tag pipeline if the branch build has since gone green; delete and re-create the tag only if the commit was never built.

## Terminology introduced

- **Release line branch** — a git branch named after the minor version (e.g., `1.1`) from which one or more patch tags are cut; contrasted with a tag, which is `1.1.0`.
- **Promote, don't rebuild** — the principle that a release tag pipeline re-tags and publishes an already-built release-candidate artefact rather than compiling from source again.
- **RC image** (`1.1.0-rc.<n>`) — the release-candidate image published by the branch pipeline, later promoted to the final version by the tag pipeline.
- **`[skip ci]` commit** — a commit whose message suppresses CI; tagging such a commit causes a "nothing to promote" failure because no image was ever built for it.
- **OpenG2P Versions** (`openg2p.github.io/versions`) — the changelog site where release pages appear after a successful tag pipeline.

## Cross-references

- Helm & Docker Versioning Strategy and CI (README) — the conceptual foundation for immutable versions, promote-vs-rebuild, and release lines
- Versioning policy — governs how to pick major/minor/patch based on what changed
- Changelogs — describes the release notes pages published to openg2p.github.io/versions
- CI pipeline — describes what each pipeline job does
- Creating a Release - Skills for AI — covers multi-repository release ordering and checks

## Notes for synthesis

- This page is explicitly scoped to *how* (operational steps), deferring *why* to the companion README and versioning policy pages; synthesis of the broader release strategy should draw from those sibling documents.
- The "Do not do this" table is a compact, high-value reference for failure modes; entity or playbook pages covering CI/CD should surface these constraints rather than reproduce the table.
- The library release variant (no release-line branch, tag on develop only) is a meaningful exception to the standard flow and should be noted distinctly in any entity page covering library repos.
- The 90-second spacing recommendation for concurrent repo tagging is a practical operational constraint worth capturing in any playbook for multi-repo releases.
