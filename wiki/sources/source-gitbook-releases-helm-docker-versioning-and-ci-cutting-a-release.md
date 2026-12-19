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
  - tagging
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 68a39d99f966bff8bdf30123cc8fa27db3670184fb2f184a539438aee7a682f8
source_urls:
  - >-
    https://docs.openg2p.org/latest/releases/helm-docker-versioning-and-ci/cutting-a-release
---
## Origin

GitBook page at `releases/helm-docker-versioning-and-ci/cutting-a-release.md` in the OpenG2P documentation repository.

## Summary

This page provides step-by-step instructions for tagging and publishing a release in an OpenG2P repository. It covers three scenarios: standard releases from a release line branch, one-off releases straight from `develop`, and patch releases. The core pattern is a promote-not-rebuild model: a CI pipeline must run green on the branch commit first, then a tag pipeline promotes the already-built RC image to the final version rather than rebuilding it. Tag names are bare semver (e.g., `1.1.0`, not `v1.1.0`), must be annotated, and must follow a no-gaps rule for patch numbers. The page also documents common failure modes and recovery procedures.

## Key claims

- Tags must be pushed only after the branch pipeline goes green; pushing a branch and tag simultaneously causes the tag pipeline's promote step to fail with "nothing to promote."
- Tag names are bare semver (`1.1.0`), never prefixed with `v`; a `v` prefix causes the pipeline to stop.
- Tags must be annotated (`git tag -a … -m "…"`); lightweight tags result in no Release notes section on the changelog page.
- Release lines use a `1.1` branch; a tag `1.1.0` is never a branch name. The same `1.1` branch is reused for all patches (`1.1.1`, `1.1.2`).
- Patch numbers must have no gaps; skipping a patch (e.g., `1.1.3` after `1.1.1`) causes the pipeline to stop.
- Tags must not be moved after the pipeline has published; a fix must be released as the next patch version.
- A failed tag pipeline publishes nothing — no image, no chart, no changelog entry — leaving no half-released state to clean up.
- Libraries (`openg2p-fastapi-common`, `notifications`, `openg2p-data`) are tagged directly on `develop` with no release line branch; a library tag does not automatically update services — services must be pinned to the library tag and rebuilt separately.
- When several repositories are tagged simultaneously, pushing tags ~90 seconds apart avoids race conditions on the shared `gh-pages` Helm repository branch.
- Recovery for a "nothing to promote" error: if the branch pipeline is now green, simply re-run the failed tag pipeline; if the commit was never built, delete the tag, push the branch, wait for green, then re-tag.
- `git push origin refs/tags/1.1.0` (using the full ref path) is preferred over `git push origin 1.1.0` to avoid ambiguity in repos that have a branch with the same name.

## Terminology introduced

- **Release line** — a maintenance branch named after the minor version (e.g., `1.1`) from which one or more patch tags are cut.
- **Promote-not-rebuild** — the tag pipeline's model: it re-tags an existing RC image digest to the final version rather than building a new image.
- **RC image** — a release-candidate image published by the branch pipeline, named `1.1.0-rc.<n>` or `0.0.0-develop.<n>`; promoted to the final version tag by the tag pipeline.
- **Annotated tag** — a git tag created with `git tag -a`, which carries a message that becomes the release notes on the changelog page.
- **No-gaps rule** — the pipeline enforces that patch numbers are sequential; any skip causes a pipeline stop.

## Cross-references

- Helm & Docker Versioning Strategy and CI (conceptual companion page explaining immutable versions, promote-not-rebuild, and release lines)
- Changelogs page (release notes structure, editing release notes without moving the tag)
- CI pipeline page (what each job does)
- Creating a Release - Skills for AI (multi-repository release order and checks)
- OpenG2P Versions site (`openg2p.github.io/versions`) where changelog pages appear
- Libraries: `openg2p-fastapi-common`, `notifications`, `openg2p-data`

## Notes for synthesis

- This page is strictly procedural; the rationale and versioning strategy live in the sibling README (`releases/helm-docker-versioning-and-ci/README.md`). Entity and concept pages for the CI/release system should source both.
- The library tagging convention allows an optional `v` prefix (`v1.3.0`) whereas service tags explicitly forbid it — this inconsistency is documented in the source and should be surfaced if a concept page on versioning is written.
- The `open-agri-stack` repository is mentioned as an example of a repo with path-filter CI that skips builds on empty trigger commits; this is a named variant that may warrant a note in any entity page covering that repo.
