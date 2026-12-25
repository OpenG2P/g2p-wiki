---
title: Master Data Service — Versions
type: source
slug: source-gitbook-platform-platform-services-master-data-service-versions
sources:
  - gitbook/platform/platform-services/master-data-service/versions.md
related: []
tags:
  - master-data-service
  - versioning
  - helm
  - docker
  - releases
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: medium
source_hash: 24f8485b93c86c03b435c61b9a1c9235312c57d15f9e0cba7ad7fd325e4b5c33
source_urls:
  - https://docs.openg2p.org/platform/platform-services/master-data-service/versions
---
## Origin

GitBook page at `gitbook/platform/platform-services/master-data-service/versions.md`, part of the OpenG2P platform services documentation.

## Summary

This page describes the versioning and release artefacts for the OpenG2P Master Data Service (MDS). All three artefacts — source code, Docker images, and the Helm chart — live in a single GitHub repository (`master-data-service`) and carry the same version number. Docker images are published to Docker Hub under the `openg2p/` namespace, and the Helm chart is published to `openg2p-helm`. The active changelog is hosted externally at `openg2p.github.io/versions/master-data-service/CHANGELOG.html`. The version pinned in a given deployment environment is determined by what `commons-services` declares.

## Key claims

- MDS source code, Docker images, and Helm chart (`openg2p-master-data`) are co-versioned and all live in the single repository `github.com/OpenG2P/master-data-service`.
- Three Docker images are published to Docker Hub: `openg2p/master-data-api`, `openg2p/master-data-ui`, and `openg2p/master-data-db-seed`.
- The Helm chart is published to `openg2p.github.io/openg2p-helm` (the `openg2p-helm` chart repository).
- The version deployed in an environment is the one pinned in `commons-services`; see the linked deployment page for details.
- All OpenG2P component versions are indexed at `openg2p.github.io/versions`.
- Versioning strategy (how version numbers are derived and CI handles them) is documented in `releases/helm-docker-versioning-and-ci/README.md`.

## Terminology introduced

- **MDS** — abbreviation for Master Data Service used in this documentation set.
- **`openg2p-master-data`** — the Helm chart name for the Master Data Service.
- **`commons-services`** — the shared deployment configuration that pins component versions across an environment.
- **`openg2p-helm`** — the centralised Helm chart repository for OpenG2P components, hosted at `openg2p.github.io/openg2p-helm`.

## Cross-references

- Master Data Service changelog (external: `openg2p.github.io/versions/master-data-service/CHANGELOG.html`)
- Helm & Docker Versioning Strategy and CI (`releases/helm-docker-versioning-and-ci/README.md`)
- Master Data Service deployment page (sibling gitbook page: `deployment.md`)
- `commons-services` deployment configuration (determines pinned version per environment)

## Notes for synthesis

- The page contains no actual version numbers — it only points to the external changelog. Any entity page for Master Data Service should not claim specific version numbers from this source.
- The three Docker image names (`master-data-api`, `master-data-ui`, `master-data-db-seed`) imply MDS ships as at least three separate containers: an API service, a UI, and a database seed job. This is non-obvious structural information worth capturing in an entity page.
- The `commons-services` pinning mechanism is a cross-cutting deployment pattern that likely applies to other OpenG2P platform services, not just MDS — worth noting in a broader deployment concept page.

## Links in the source

- [master-data-service](https://github.com/OpenG2P/master-data-service)
