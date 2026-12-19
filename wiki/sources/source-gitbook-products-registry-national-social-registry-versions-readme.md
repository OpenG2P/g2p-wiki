---
title: 'National Social Registry: Versions'
type: source
slug: source-gitbook-products-registry-national-social-registry-versions-readme
sources:
  - gitbook/products/registry/national-social-registry/versions/README.md
related: []
tags:
  - registry
  - nsr
  - versioning
  - helm
  - docker
  - changelog
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: f87a7e4836079ce7e2b1a51854072d0f91f26ba3a6b3600f1919f4d8ded10264
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/national-social-registry/versions
---
## Origin

GitBook page at `gitbook/products/registry/national-social-registry/versions/README.md`, part of the National Social Registry product documentation.

## Summary

This page documents where to find version information for the National Social Registry (NSR) and explains its two independent version lines. The NSR publishes a Helm chart (`openg2p-nsr`) to `openg2p-helm` and Docker images to Docker Hub under the `openg2p/openg2p-nsr-<name>` namespace, with chart and image versions locked together per commit. NSR versioning is independent from the underlying Registry Platform versioning: the platform version is pinned deliberately via `RP_VERSION` in each Dockerfile and the chart dependency, while the NSR wrapper chart is stamped by CI on every commit. Historical changelogs exist in three catalogues spanning a GitLab period, an earlier GitHub period, and the current GitHub catalogue.

## Key claims

- The NSR Helm chart is named `openg2p-nsr` and is hosted at `openg2p-helm` (GitHub Pages).
- Docker images are published to Docker Hub under the prefix `openg2p/openg2p-nsr-<name>`.
- Chart version and image versions are locked together — a single chart version identifies exactly which images it deploys.
- There are two independent version lines: the NSR wrapper chart/images versioned per CI commit, and the Registry Platform (`openg2p-registry`) versioned separately and pinned in `RP_VERSION` env var and chart dependency.
- The Registry Platform version must be changed as a coordinated pair (Dockerfile `RP_VERSION` + chart dependency).
- Three historical changelogs exist: current GitHub, an older GitHub catalogue (`openg2p-packaging`), and a GitLab catalogue.
- Full versioning strategy (derivation, freezing, promotion) is documented in `../../../../releases/helm-docker-versioning-and-ci/README.md`.

## Terminology introduced

- **NSR** — National Social Registry, the specific registry product built on top of the Registry Platform.
- **openg2p-nsr** — the Helm chart name for the National Social Registry deployment artifact.
- **RP_VERSION** — environment variable used in NSR Dockerfiles to pin the Registry Platform version.
- **Registry Platform** — the underlying `openg2p-registry` chart and images that NSR extends; versioned independently from NSR itself.

## Cross-references

- Registry Platform (the base chart NSR extends)
- OpenG2P Helm repository (`openg2p-helm`)
- Helm and Docker versioning strategy and CI documentation
- National Social Registry changelog (external URL)
- OpenG2P versions index (`openg2p.github.io/versions`)

## Notes for synthesis

- The two-version-line pattern (product wrapper vs platform base) is architecturally significant and should be surfaced in any entity page for the NSR — it explains why a consumer must track two separate changelogs.
- The `RP_VERSION` pinning mechanism in Dockerfiles is a load-bearing detail for anyone doing upgrades; the entity synthesis pass should note it exists and point here.
- No semver policy or release cadence is stated in this source; the linked changelog and versioning strategy doc are the authoritative sources for that detail.
