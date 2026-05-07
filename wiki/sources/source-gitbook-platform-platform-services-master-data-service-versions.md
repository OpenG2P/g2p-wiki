---
title: 'Master Data Service: Versions'
type: source
slug: source-gitbook-platform-platform-services-master-data-service-versions
sources:
  - gitbook/platform/platform-services/master-data-service/versions.md
related: []
tags:
  - master-data
  - versioning
  - helm
  - deployment
created: 2026-05-07T00:00:00.000Z
updated: 2026-05-07T00:00:00.000Z
confidence: high
source_hash: 445da4a7ecef4e967060b894f3126166c72d15e6a4eb1006f904f3f8e8efd4af
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/master-data-service/versions
---
## Origin

GitBook page at `gitbook/platform/platform-services/master-data-service/versions.md`, part of the OpenG2P platform documentation for the Master Data Service.

## Summary

This page is a version table for the Master Data Service, recording the correspondence between Helm chart versions and Docker image versions of the master-data-api runtime. As of the table, only one release exists: Helm 1.0.0 paired with master-data-api:v1.0.0, published 17 April 2026. The initial release contains Partners and Geo Lookup data support. Each row links to the GitHub release tag for the Helm chart and the Docker Hub image layer for the runtime.

## Key claims

- Helm chart version 1.0.0 is hosted at `github.com/OpenG2P/openg2p-gen2-master-data-deployment` under tag `1.0.0`.
- The corresponding runtime image is `openg2p/openg2p-gen2-master-data-api:1.0.0` on Docker Hub (SHA256 `4739fd732e051c0102bea6245a01e3cfc479f00e71729a5e1640e27d475406a9`).
- Version 1.0.0 was released on 17 April 2026.
- The initial release scope covers Partners data and Geo Lookup data.

## Terminology introduced

- **Master Data API** — the runtime service component of the Master Data Service, distributed as a Docker image under `openg2p/openg2p-gen2-master-data-api`.
- **Master Data Runtimes** — the column label used for Docker image versions paired with each Helm release.
- **openg2p-gen2-master-data-deployment** — the GitHub repository holding the Helm chart for the Master Data Service.

## Cross-references

- OpenG2P Master Data Service (platform service)
- openg2p-gen2-master-data-deployment (Helm chart repository)
- Docker Hub image: openg2p/openg2p-gen2-master-data-api

## Notes for synthesis

- Only one version exists as of this document; the table has an empty second row, suggesting it is a living document intended for future entries.
- The release note contains a typo ("dat" instead of "data") — the intended scope is Partners and Geo Lookup data.
- The repository name uses the prefix `gen2`, suggesting this is a second-generation implementation; synthesis passes should note this distinction if an older Master Data Service exists in the codebase.
