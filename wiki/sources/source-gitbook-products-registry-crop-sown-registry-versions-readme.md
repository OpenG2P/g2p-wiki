---
title: Crop Sown Registry — Versions
type: source
slug: source-gitbook-products-registry-crop-sown-registry-versions-readme
sources:
  - gitbook/products/registry/crop-sown-registry/versions/README.md
related: []
tags:
  - registry
  - crop-sown-registry
  - versioning
  - releases
  - helm
  - docker
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: b55dbcb29778d874bea75b21c88f5007cdefe7b86f790928770411d88fdb185e
source_urls:
  - https://docs.openg2p.org/products/registry/crop-sown-registry/versions
---
## Origin

GitBook page at `products/registry/crop-sown-registry/versions/README.md` in the OpenG2P documentation repo.

## Summary

This page documents where Crop Sown Registry releases and changelogs are published. Releases are tagged `N.N.N` in the `crop-sown-registry` GitHub repository; pre-release candidates (`N.N.N-rc.N`) and develop builds (`0.0.0-develop.N`) are also published and visible in Rancher when "Show pre-release versions" is enabled. Each release produces a Helm chart (`openg2p-crop-sown-registry`) published to `openg2p-helm` and Docker images on Docker Hub under the `openg2p/openg2p-crop-sown-registry-<name>` namespace (variants: `staff-api`, `partner-api`, `celery`, `db-seed`, `staff-ui`). Every image and Helm chart built from the same commit carry the same version, ensuring the chart version uniquely identifies the deployed images. The Crop Sown Registry extends a pinned Registry Platform version tracked in three places: Dockerfiles, the chart dependency, and the Staff Portal UI source; `scripts/bump-rp-version.sh` synchronises the first two and CI enforces their parity.

## Key claims

- Releases are tagged `N.N.N` in the GitHub repo `OpenG2P/crop-sown-registry`; rc and develop builds are also published.
- The Helm chart is named `openg2p-crop-sown-registry` and is published to `openg2p-helm`.
- Docker images are published to Docker Hub as `openg2p/openg2p-crop-sown-registry-<name>`, with five named images: `staff-api`, `partner-api`, `celery`, `db-seed`, `staff-ui`.
- Chart version and image versions are always in sync — the chart version identifies the exact image set.
- The Registry Platform version is pinned in three places: Dockerfiles (`ARG RP_VERSION`), the chart's `openg2p-registry` dependency, and `ui/staff-ui/deps.json`.
- `scripts/bump-rp-version.sh` moves the Dockerfile and chart pins together; CI fails if they differ.
- The Staff Portal UI source pin (`deps.json`) is updated by hand, not by the script.
- All OpenG2P component changelogs are indexed at `openg2p.github.io/versions`.
- OAS (OpenAgriStack) release-to-registry-version mapping is documented in the OAS versions page.

## Terminology introduced

- **Registry Platform** — a shared platform layer that domain registries (like Crop Sown Registry) extend; versioned independently and pinned per registry.
- **OAS (OpenAgriStack)** — the umbrella release that bundles multiple OpenG2P registry components; versioned separately from individual registries.
- `0.0.0-develop.N` — the version scheme for unstable develop builds published between releases.
- `N.N.N-rc.N` — release candidate version scheme used before a stable tag is cut.

## Cross-references

- Crop Sown Registry GitHub repository (`OpenG2P/crop-sown-registry`)
- Registry Platform (shared base layer for domain registries)
- OpenAgriStack (OAS) — umbrella release bundling multiple registries
- `openg2p-helm` Helm chart repository
- Helm & Docker Versioning Strategy and CI documentation
- Domain registry charts deployment documentation

## Notes for synthesis

- The three-location pin pattern for Registry Platform version (Dockerfiles, chart dependency, UI deps.json) is a notable operational constraint — the script only automates two of the three, leaving the UI pin as a manual step prone to drift.
- The `staff-ui` Docker image variant implies a UI component distinct from an API-only deployment; synthesis of a Crop Sown Registry entity page should note this multi-image deployment shape.
- No version numbers are given in this source; it describes the versioning scheme, not the current version.

## Links in the source

- [crop-sown-registry](https://github.com/OpenG2P/crop-sown-registry)
