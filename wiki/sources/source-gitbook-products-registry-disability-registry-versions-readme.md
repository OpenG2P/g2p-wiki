---
title: Disability Registry — Versions README
type: source
slug: source-gitbook-products-registry-disability-registry-versions-readme
sources:
  - gitbook/products/registry/disability-registry/versions/README.md
related: []
tags:
  - disability-registry
  - versioning
  - releases
  - helm
  - changelog
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 30a805bcf623f02d9143241673b1c7da2c9ddf405f06ad668cd7284d8072782b
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/disability-registry/versions
---
## Origin

GitBook page at `gitbook/products/registry/disability-registry/versions/README.md`, part of the OpenG2P Registry product documentation.

## Summary

This page documents the release and versioning structure for the Disability Registry component. The registry currently has no frozen (stable) release; only pre-release `0.0.0-develop.N` versions are published. Versioning follows a dual-track model: the registry's own wrapper chart and its five images are locked together and stamped by CI on every commit, while the underlying Registry Platform chart and images version independently and are updated deliberately as a pair. Every image and Helm chart produced from a commit share the same version string, making the chart version an exact manifest of which images it deploys.

## Key claims

- The Disability Registry has no frozen release; all published versions are of the form `0.0.0-develop.N`.
- Two independent version lines exist: the Disability Registry version (wrapper chart + five images, CI-stamped per commit) and the Platform version (`openg2p-registry` chart and its images, pinned deliberately).
- Every image and Helm chart built from a given commit carry the same version identifier.
- A chart version uniquely identifies which image versions it deploys.
- All OpenG2P component changelogs are indexed at `openg2p.github.io/versions`.
- The Disability Registry changelog is published at `openg2p.github.io/versions/disability-registry/CHANGELOG.html`.

## Terminology introduced

- **Wrapper chart** — the Disability Registry's own Helm chart that bundles its five images; versioned separately from the platform chart it extends.
- **Platform version** — the version of the `openg2p-registry` base chart and images that the Disability Registry wrapper extends; changed deliberately as a pair, not on every commit.
- **Two version lines** — the design pattern where the Disability Registry's own chart/images and the shared platform chart/images advance on independent schedules.

## Cross-references

- Disability Registry (product)
- Registry Platform (`openg2p-registry` chart)
- Helm & Docker Versioning Strategy and CI (linked doc at `releases/helm-docker-versioning-and-ci/README.md`)
- OpenG2P versions index (`openg2p.github.io/versions`)

## Notes for synthesis

The page does not describe what the five images in the wrapper chart are — synthesis of the Disability Registry entity page should seek that list elsewhere. The absence of a stable release (`0.0.0-develop.N` only) is a notable operational fact worth surfacing on the entity page.
