---
title: Livestock Registry – Versions and Release Artifacts
type: source
slug: source-gitbook-products-registry-livestock-registry-versions
sources:
  - gitbook/products/registry/livestock-registry/versions.md
related: []
tags:
  - livestock-registry
  - versioning
  - releases
  - helm
  - docker
  - openagristack
created: 2026-12-25T00:00:00.000Z
updated: 2026-12-25T00:00:00.000Z
confidence: high
source_hash: 1c0894c7657e7b1cf54f33d70026d0920037b5521e3f12e9c56f67f90e9f2621
source_urls:
  - 'https://docs.openg2p.org/products/registry/livestock-registry/versions'
---
## Origin

GitBook documentation page at `gitbook/products/registry/livestock-registry/versions.md`, describing where Livestock Registry releases and changelogs are published.

## Summary

This page describes the versioning and release artifact conventions for the Livestock Registry component. Releases are tagged `N.N.N` in the `live-stock-registry` GitHub repository, with release candidates and develop builds also available. Every Docker image and Helm chart built from a commit share the same version string, ensuring a chart version uniquely identifies the images it deploys. The Livestock Registry extends a pinned Registry Platform version, which is tracked in three places (Dockerfiles, Helm chart dependency, and Staff Portal UI source) and kept consistent via a bump script enforced by CI.

## Key claims

- Changelog is published at `https://openg2p.github.io/versions/live-stock-registry/CHANGELOG.html`; all OpenG2P component changelogs are indexed at `https://openg2p.github.io/versions/`
- Releases are tagged `N.N.N` in the `live-stock-registry` GitHub repository
- Pre-release versions include release candidates (`N.N.N-rc.N`) and develop builds (`0.0.0-develop.N`); visible in Rancher by enabling **Show pre-release versions**
- Every Docker image and the Helm chart produced from a commit carry the same version string — chart version → image version mapping is 1:1
- Helm chart is named `openg2p-livestock-registry` and published to `https://openg2p.github.io/openg2p-helm`
- Docker images are published to Docker Hub under `openg2p/openg2p-livestock-registry-<name>` with variants: `staff-api`, `partner-api`, `celery`, `db-seed`, `staff-ui`
- The Registry Platform version is pinned in three places: Dockerfiles (`ARG RP_VERSION`), the chart's `openg2p-registry` Helm dependency, and the Staff Portal UI source ([`ui/staff-ui/deps.json`](https://github.com/OpenG2P/live-stock-registry/blob/develop/ui/staff-ui/deps.json))
- [`scripts/bump-rp-version.sh`](https://github.com/OpenG2P/live-stock-registry/blob/develop/scripts/bump-rp-version.sh) moves the Dockerfile and chart pins together; CI fails if they differ
- The UI source pin is set by hand alongside the other two
- Which Livestock Registry version is in each OpenAgriStack (OAS) release is tracked at the OAS versions page

## Terminology introduced

- **Registry Platform** — a shared base platform that domain registries (like Livestock Registry) extend; versioned independently and pinned as a dependency
- **OpenAgriStack (OAS)** — an OpenG2P release bundle that includes one or more registry versions
- `0.0.0-develop.N` — develop build versioning scheme used between tagged releases
- `N.N.N-rc.N` — release candidate versioning scheme

## Cross-references

- Livestock Registry repository (`live-stock-registry` on GitHub)
- Registry Platform changelog
- OpenAgriStack (OAS) and OAS versions page
- Helm & Docker Versioning Strategy and CI documentation
- `openg2p-helm` Helm chart repository
- Domain registry charts deployment documentation

## Notes for synthesis

- This page is primarily a pointer/index page — it contains no architectural detail beyond the versioning and artifact publication conventions.
- The three-location Registry Platform pin and CI enforcement are worth capturing in any entity page for Livestock Registry or Registry Platform.
- The manual step (UI source pin set by hand) is a known gap in automation and worth flagging in a Livestock Registry entity page.

## Links in the source

- [live-stock-registry](https://github.com/OpenG2P/live-stock-registry)
