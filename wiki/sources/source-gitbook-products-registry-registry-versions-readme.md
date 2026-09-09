---
title: 'Registry Platform: Versions README'
type: source
slug: source-gitbook-products-registry-registry-versions-readme
sources:
  - gitbook/products/registry/registry/versions/README.md
related: []
tags:
  - registry
  - versioning
  - helm
  - docker
  - changelog
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: e508956b6f03d3d2bc2c7ec7c1b6ee9b8a5a35ded261c311c403b31dd5e7a88b
source_urls:
  - 'https://docs.openg2p.org/latest/products/registry/registry/versions'
---
## Origin

GitBook page at `gitbook/products/registry/registry/versions/README.md`, part of the Registry Platform product documentation.

## Summary

The Registry Platform publishes a Helm chart (`openg2p-registry`) and Docker images (`openg2p/openg2p-registry-<name>` on Docker Hub) that share a single version string derived from git by the CI pipeline, so the chart version unambiguously identifies the images it deploys. The canonical changelog and version list live at `openg2p.github.io/versions/registry-platform/CHANGELOG.html`; versions are not enumerated in the GitBook docs themselves. An org-wide versioning strategy document covers how versions are derived, frozen, and promoted. Two earlier catalogues (GitLab-period and a previous GitHub catalogue) exist for development builds and release candidates that predate the current GitHub publishing location; only stable released versions were migrated forward.

## Key claims

- Every Docker image and Helm chart built from the same commit carry the same version, derived from git by the central CI pipeline.
- The Helm chart is named `openg2p-registry` and is hosted on `openg2p-helm` (GitHub Pages).
- Docker images follow the naming pattern `openg2p/openg2p-registry-<name>` on Docker Hub.
- The single source of truth for released versions is `openg2p.github.io/versions/registry-platform/CHANGELOG.html`; versions are not listed on the GitBook site.
- All OpenG2P components' changelogs are indexed at `openg2p.github.io/versions`.
- Development builds (`0.0.0-develop.N`) and release candidates from earlier periods were not migrated and remain in the GitLab catalogue or the previous GitHub catalogue.
- The org-wide versioning strategy is documented separately in a "Helm & Docker Versioning Strategy and CI" document at `docs.openg2p.org`.

## Terminology introduced

- **Registry Platform** — the OpenG2P registry product, which publishes a versioned Helm chart and Docker images as a unit.
- `openg2p-registry` — the Helm chart name for the Registry Platform.
- `0.0.0-develop.N` — the naming convention for development/pre-release builds that are not promoted to stable releases.

## Cross-references

- Registry Platform Deployment and Extension documentation (referenced for how a domain registry extends the base artifacts)
- OpenG2P Helm & Docker Versioning Strategy and CI (org-wide versioning policy)
- `openg2p-helm` Helm chart repository
- Docker Hub under `openg2p` organisation

## Notes for synthesis

- The page explicitly defers all version enumeration to the external changelog URL rather than listing versions inline; synthesis passes should not expect version numbers here.
- Two historical catalogues exist with partial coverage (develop builds and RCs only); this distinction matters if an operator is looking for a pre-release artifact that predates the GitHub migration.
- The relationship between the Registry Platform base chart/images and "domain registry" extensions is referenced but not explained here — that detail lives in the Deployment and Extension page.
