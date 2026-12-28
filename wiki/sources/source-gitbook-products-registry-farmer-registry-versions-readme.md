---
title: Farmer Registry – Versions
type: source
slug: source-gitbook-products-registry-farmer-registry-versions-readme
sources:
  - gitbook/products/registry/farmer-registry/versions/README.md
related: []
tags:
  - farmer-registry
  - versioning
  - releases
  - helm
  - docker
  - changelog
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: high
source_hash: 3e80c737d3a14c4d400ecea586e3eba86b075a9a22c6420f7cb435b0702e9efa
source_urls:
  - 'https://docs.openg2p.org/products/registry/farmer-registry/versions'
---
## Origin

GitBook documentation page at `gitbook/products/registry/farmer-registry/versions/README.md`, part of the OpenG2P Farmer Registry product docs.

## Summary

This page describes how Farmer Registry releases are versioned, tagged, and published. Releases follow semantic versioning (`N.N.N`) tagged in the `farmer-registry` GitHub repository, with release candidates (`N.N.N-rc.N`) and develop builds (`0.0.0-develop.N`) also available. Every release produces a matching Helm chart and set of Docker images that share the same version string, ensuring a chart version uniquely identifies its image set. The Farmer Registry extends the Registry Platform at a pinned version, controlled in three places: Dockerfiles, the Helm chart dependency, and the Staff Portal UI source.

## Key claims

- Releases are tagged `N.N.N` in the `github.com/OpenG2P/farmer-registry` repository.
- Pre-release versions (release candidates and develop builds) are visible in Rancher when **Show pre-release versions** is ticked.
- Helm chart and Docker images built from the same commit carry identical version strings.
- The Helm chart is named `openg2p-farmer-registry` and published to `openg2p.github.io/openg2p-helm`.
- Docker images are published to Docker Hub under `openg2p/openg2p-farmer-registry-<name>` with variants: `staff-api`, `partner-api`, `agent-portal-api`, `celery`, `db-seed`, `staff-ui`, `agent-ui`.
- The Registry Platform version is pinned in three places: Dockerfiles (`ARG RP_VERSION`), the chart's `openg2p-registry` dependency, and `ui/staff-ui/deps.json`.
- `scripts/bump-rp-version.sh` updates the first two together; CI fails if they diverge; the UI source is updated manually.
- The full changelog is at `https://openg2p.github.io/versions/farmer-registry/CHANGELOG.html`.
- All OpenG2P component changelogs are indexed at `openg2p.github.io/versions`.

## Terminology introduced

- **Registry Platform** — a shared base component that domain registries (e.g., Farmer Registry) extend; versioned independently and pinned as a dependency.
- **Develop builds** — pre-release builds versioned as `0.0.0-develop.N`, published between formal releases.
- **Release candidates** — versioned `N.N.N-rc.N`; intermediate staged releases before a final tag.
- **`openg2p-registry` dependency** — the Helm chart dependency name used to pin the Registry Platform version inside a domain registry chart.

## Cross-references

- Farmer Registry changelog (`openg2p.github.io/versions/farmer-registry/CHANGELOG.html`)
- OpenG2P versions index (`openg2p.github.io/versions`)
- OpenAgriStack (OAS) and its versions page
- Registry Platform changelog
- Helm & Docker Versioning Strategy and CI documentation
- Domain registry charts deployment documentation

## Notes for synthesis

- The three-location Registry Platform pin pattern (Dockerfiles, chart dependency, UI deps.json) is a notable operational constraint worth surfacing in any entity page for Farmer Registry or Registry Platform — a missed manual update to `deps.json` can cause a version skew that CI won't catch.
- The Docker image variant list (`staff-api`, `partner-api`, `agent-portal-api`, `celery`, `db-seed`, `staff-ui`, `agent-ui`) gives a concrete picture of the Farmer Registry's service decomposition, useful for any deployment or architecture entity page.
- No contradictions detected; page is self-consistent.

## Links in the source

- [farmer-registry](https://github.com/OpenG2P/farmer-registry)
