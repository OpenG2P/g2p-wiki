---
title: Registry Platform Versions README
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
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 003c70b61ee1d9acde43d62ef4eda8f8046b269783699805f5dfff591a7ccfed
source_urls:
  - 'https://docs.openg2p.org/latest/products/registry/registry/versions'
---
## Origin

GitBook page at `gitbook/products/registry/registry/versions/README.md`, part of the Registry Platform product documentation.

## Summary

This source is a navigation and reference page for Registry Platform release artefacts. It explains that the Registry Platform publishes both Docker images and a Helm chart (`openg2p-registry`) under a unified versioning scheme where chart version and image versions always match. The full changelog starts at version 1.2.0 and is hosted at `openg2p.github.io/versions/registry-platform/CHANGELOG.html`. Earlier releases (1.1.0, 1.0.0, and the legacy `Registry 4.x` chart line) are listed with links to individual release notes. The page also points to older build catalogues from the GitLab period and a previous GitHub packaging repo.

## Key claims

- The Registry Platform publishes a Helm chart (`openg2p-registry`) on `openg2p-helm` and Docker images on Docker Hub under `openg2p/openg2p-registry-<name>`.
- Every image and the Helm chart built from a single commit carry the same version string; a chart version precisely identifies which image versions it deploys.
- The authoritative changelog begins at version 1.2.0; earlier releases are documented separately.
- Registry Platform 1.1.0 was released 06-Jul-2026; 1.0.0 on 19-Jun-2026.
- The legacy chart line (`Registry 4.x`) predates the "Registry Platform" naming; 4.1.0 shipped 08-May-2026, 4.0.0 on 17-Apr-2026.
- Develop builds and release candidates from the GitLab era are catalogued at `openg2p.gitlab.io/versions/registry-registry-platform/CHANGELOG.html`.
- All OpenG2P component versions are indexed at `openg2p.github.io/versions/`.

## Terminology introduced

- **Registry Platform** — the current product name for the registry Helm chart and associated Docker images, superseding the older "Registry" chart name used in the 4.x line.
- **`openg2p-registry` (Helm chart)** — the Helm chart artifact name published to `openg2p-helm`.
- **Legacy chart** — the `Registry 4.x` chart line that preceded the Registry Platform naming convention.

## Cross-references

- Registry Platform changelog (`openg2p.github.io/versions/registry-platform/CHANGELOG.html`)
- OpenG2P versions index (`openg2p.github.io/versions/`)
- `openg2p-helm` Helm chart repository
- Registry Extension documentation (linked as `../extension/README.md` in the source)
- Helm & Docker Versioning Strategy and CI documentation

## Notes for synthesis

- The page does not describe what changed between versions — it only points to the changelog URL and individual release notes pages. Version content must be sourced from those linked pages.
- The rename from "Registry" to "Registry Platform" at the chart level (happening around the 1.0.0 release in June 2026) is a meaningful naming boundary that entity pages should track.
- The existence of three separate historical catalogues (GitLab, previous GitHub, current GitHub) suggests a migration history worth capturing in an entity page on the Registry Platform.
