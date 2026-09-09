---
title: Withdrawing a Version (Helm/Docker Develop Builds)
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
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: 2aa3cdf821e147186a92d9779fd92da1ce55f9f8af2272e1b4155ff7ae1c20dd
source_urls:
  - >-
    https://docs.openg2p.org/latest/releases/helm-docker-versioning-and-ci/withdrawing-a-version
---
## Origin

GitBook page at `gitbook/releases/helm-docker-versioning-and-ci/withdrawing-a-version.md`, part of the OpenG2P Helm/Docker versioning and CI documentation.

## Summary

This page documents the process for withdrawing (deleting) published develop builds — specifically `0.0.0-develop.N` versions — from Helm charts, the Rancher index, and Docker image registries. Withdrawals are irreversible, restricted to develop builds only (releases and release candidates are permanent), and cannot target the newest develop build or any build marked known-good. A tombstone mechanism prevents re-publishing a withdrawn version number even if a different commit later produces the same build number. The withdrawal workflow lives in the `openg2p-packaging` (GitHub) or `openg2p/packaging` (GitLab) project and offers three modes: single, range, and keep-N.

## Key claims

- Only `0.0.0-develop.N` versions can be withdrawn; `N.N.N` releases and `N.N.N-rc.M` release candidates are permanent.
- The pipeline refuses to withdraw the newest develop build (the one pointed to by the moving `develop` tag) or any build marked known-good.
- Withdrawal deletes the Helm chart tarball, its entries in the Helm index and the Rancher index, and all Docker image tags equal to that version; it does not delete the changelog page.
- The Rancher index is built with `helm repo index --merge` (append-only); the withdraw job edits the file directly as the only way to remove entries from Rancher's catalogue.
- A withdrawn version is recorded under "Withdrawn" in the catalogue with a reason; a tombstone (`<repo>/.withdrawn`) prevents the build pipeline from republishing that version number.
- The tombstone guard exists because `0.0.0-develop.N` is derived from commit count — a force-push can land a different commit on a previously withdrawn `N`; without the tombstone, pinned consumers would silently receive different bytes.
- To recover from a "was WITHDRAWN and must not be republished" build failure, push an empty commit to generate a fresh version number.
- Three withdrawal modes: `single` (one specific build), `range` (inclusive range by build number), `keep` (trim to newest N builds; the recommended mode for Rancher clutter).
- Both GitHub and GitLab workflows default to dry-run; actual deletion requires a second run with dry-run off and a confirmation field filled in.
- Deletion credentials (tokens with delete rights) are intentionally centralised in the packaging project rather than per-service repos.

## Terminology introduced

- **Withdrawn** — a develop build that has had its artifacts deleted; recorded in the catalogue with a reason but with its changelog page preserved.
- **Tombstone** (`<repo>/.withdrawn`) — a catalogue entry that permanently blocks re-publication of a withdrawn version number.
- **keep mode** — withdrawal mode that retains the newest N develop builds and withdraws the rest; intended for clearing Rancher clutter.
- **dry_run** — workflow parameter (on by default) that shows what would be deleted without making any changes.
- **marked known-good build** — a develop build explicitly flagged as safe; skipped by range/keep sweeps rather than failing the pipeline.

## Cross-references

- `openg2p-packaging` GitHub project — hosts the "Withdraw versions" Actions workflow.
- `openg2p/packaging` GitLab project — hosts the equivalent pipeline with a manual `withdraw` job.
- Rancher catalogue / Rancher index — Helm repository index used by Rancher; updated by the withdraw job directly because `helm repo index --merge` is append-only.
- Marking a known-good build — referenced as a prerequisite step before withdrawing a build that has been marked.
- Cutting a release — related workflow for tagging releases.
- Changelogs — related documentation on what each changelog page shows and retention policy.

## Notes for synthesis

- The tombstone mechanism solving the force-push/commit-count collision is a non-obvious design decision worth capturing in any entity page covering the packaging or CI/CD pipeline.
- The Rancher index append-only limitation (and the direct-edit workaround) is operationally significant and should surface in any entity page covering deployment infrastructure or Helm chart management.
- The deliberate separation of deletion credentials into the packaging project (rather than per-service) is an explicit security/access-control design decision.
