---
title: Withdrawing a Version (Helm/Docker CI)
type: source
slug: source-gitbook-releases-helm-docker-versioning-and-ci-withdrawing-a-version
sources:
  - gitbook/releases/helm-docker-versioning-and-ci/withdrawing-a-version.md
related: []
tags:
  - releases
  - helm
  - docker
  - ci-cd
  - versioning
  - packaging
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: high
source_hash: 5f84fa4ea4ebc2513d4c9a0f602f4077abb5a558dc575dc50cb3ab4590fb110e
source_urls:
  - >-
    https://docs.openg2p.org/operations/deployment/helm-docker-versioning-and-ci/withdrawing-a-version
---
## Origin

GitBook documentation page at `gitbook/releases/helm-docker-versioning-and-ci/withdrawing-a-version.md`, part of the OpenG2P Helm/Docker versioning and CI section.

## Summary

This page documents the process for withdrawing (deleting) a published develop build — both Helm chart and Docker images — from the OpenG2P packaging system. Only `0.0.0-develop.N` builds can be withdrawn; release versions (`N.N.N`) and release candidates (`N.N.N-rc.M`) are permanent. Withdrawal is irreversible, removes the artifact but preserves the changelog history, and writes a tombstone record so the same build number cannot be re-published. The operation is performed via a GitHub Actions workflow in the `openg2p-packaging` repository, with a mandatory dry-run step before actual deletion.

## Key claims

- Only `0.0.0-develop.N` builds can be withdrawn; releases and release candidates are permanent and cannot be withdrawn.
- The pipeline refuses to withdraw the newest develop build (since the moving `develop` tag points to it) and any build marked as known-good; a range/keep sweep skips marked builds rather than failing.
- Withdrawal deletes the chart `.tgz`, its entry in both the Helm index and the Rancher index, and all image tags equal to that version; the catalogue entry is preserved under "Withdrawn" with the user-supplied reason.
- The changelog page for a withdrawn build is intentionally kept, because each develop page documents "changes since previous build" and deleting it would break the chain.
- The Rancher index is built with `helm repo index --merge`, which only appends; the withdraw job edits the file directly because that is the only mechanism to remove entries from the Rancher catalogue.
- A tombstone record (`<repo>/.withdrawn` in the catalogue) is written so the build pipeline refuses to re-publish a withdrawn version number.
- The tombstone guard is necessary because `0.0.0-develop.N` is derived from commit count; after a force-push a different commit could land on the same withdrawn `N`, causing silent byte-swap if no tombstone existed.
- To recover from a "was WITHDRAWN and must not be republished" build failure, push an empty commit to get a fresh build number.
- The withdraw workflow lives in `openg2p-packaging` (not in service repos) because it requires deletion tokens that should be centralised in one place.
- Credentials used: `OPENG2P_BOT_GITHUB_PAT` for helm repo and catalogue, and a Docker Hub deletion token (`DOCKERHUB_DELETE_TOKEN`, falling back to `docker_hub_token`).

## Terminology introduced

- **Withdrawn** — a develop build that has been permanently deleted from artifact storage and listed in the catalogue's Withdrawn section with a reason.
- **Tombstone** — a record written to `<repo>/.withdrawn` in the catalogue that prevents re-publication of a withdrawn version number.
- **dry_run** — a workflow flag (on by default) that shows what would be deleted without making changes; must be explicitly disabled to perform actual deletion.
- **keep mode** — a sweep mode that withdraws all develop builds except the newest N, used for cleaning up Rancher catalogue clutter.
- **known-good build** — a build marked as stable; protected from withdrawal unless explicitly unmarked first.

## Cross-references

- `openg2p-packaging` repository — hosts the "Withdraw versions" GitHub Actions workflow
- Rancher catalogue — receives direct index file edits during withdrawal
- Helm repository index — updated directly to remove withdrawn chart entries
- Docker Hub — image tags deleted using a dedicated deletion token
- Known-good build marking process (referenced as `marking-a-known-good-build.md`)
- Cutting a release (`cutting-a-release.md`)
- Changelogs (`changelogs.md`)

## Notes for synthesis

- The tombstone mechanism for preventing re-publication is a non-obvious safety detail worth capturing in any entity page covering the OpenG2P packaging/CI pipeline.
- The Rancher index append-only limitation explains why a custom edit step is necessary; this is an architectural constraint worth noting.
- The analogy to `npm yank` / `PyPI yank` is a useful framing for the "remove artifact, keep history" design decision.
- No contradictions detected with other known sources.
