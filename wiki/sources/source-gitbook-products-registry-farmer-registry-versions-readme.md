---
title: 'Farmer Registry: Versions'
type: source
slug: source-gitbook-products-registry-farmer-registry-versions-readme
sources:
  - gitbook/products/registry/farmer-registry/versions/README.md
related: []
tags:
  - farmer-registry
  - versioning
  - helm
  - docker
  - ci
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: cc296b517a6f7878ff294663e6242a458e859b839d35b4024684c1b5573d847e
source_urls:
  - 'https://docs.openg2p.org/latest/products/registry/farmer-registry/versions'
---
## Origin

GitBook page at `gitbook/products/registry/farmer-registry/versions/README.md`, part of the OpenG2P Farmer Registry product documentation.

## Summary

The Farmer Registry publishes Docker images and a Helm chart (`openg2p-farmer-registry`) under a single version number derived from git by CI — chart version and image versions are always identical and locked together. The authoritative changelog lives at `openg2p.github.io/versions/farmer-registry/CHANGELOG.html`; versions are not listed in the documentation site itself. The Farmer Registry version line moves independently of the underlying Registry Platform version, which is pinned deliberately via `RP_VERSION` in each Dockerfile and the chart dependency. Historical builds from earlier GitLab and GitHub catalogue periods are preserved in their original locations; only released `N.N.N` versions were migrated to the current GitHub catalogue.

## Key claims

- Chart version and Docker image versions are always identical; both are stamped by CI on every commit from the git-derived version.
- Helm chart is published to the `openg2p-helm` repo; Docker images are published to Docker Hub under `openg2p/openg2p-farmer-registry-<name>`.
- The Farmer Registry version line and the Registry Platform version line are independent; the platform version is pinned via `RP_VERSION` in Dockerfiles and the chart dependency and updated as a pair.
- The canonical changelog (all released versions and what changed) is at `openg2p.github.io/versions/farmer-registry/CHANGELOG.html`.
- All OpenG2P component version changelogs are indexed at `openg2p.github.io/versions`.
- Development builds (`0.0.0-develop.N`) and release candidates from the GitLab period remain in the GitLab catalogue and were not migrated.
- The org-wide versioning strategy is documented in "Helm & Docker Versioning Strategy and CI" at `docs.openg2p.org/operations/deployment/helm-docker-versioning-and-ci`.

## Terminology introduced

- **RP_VERSION** — the environment variable in each Farmer Registry Dockerfile that pins the Registry Platform version the image is built on.
- **Registry Platform** — the underlying `openg2p-registry` chart and images that the Farmer Registry extends; versioned independently of the Farmer Registry itself.
- **openg2p-helm** — the GitHub-hosted Helm repository where OpenG2P charts are published.

## Cross-references

- Registry Platform (the base chart and images the Farmer Registry extends)
- OpenG2P Helm repository (`openg2p-helm`)
- Helm & Docker Versioning Strategy and CI (org-wide versioning documentation)
- GitLab catalogue (historical develop builds and release candidates)

## Notes for synthesis

- The source explicitly states versions are NOT listed in the documentation site — the changelog URL is the single source of truth. Entity pages for Farmer Registry should point at the changelog URL rather than enumerating versions.
- The two-version-line pattern (registry-specific vs platform) is a meaningful design decision worth capturing in an entity page: operators upgrading Farmer Registry must separately assess whether the pinned `RP_VERSION` also needs a bump.
