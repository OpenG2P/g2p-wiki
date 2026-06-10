---
title: 'Master Data Service: Versions'
type: source
slug: source-gitbook-platform-platform-services-master-data-service-versions
sources:
  - gitbook/platform/platform-services/master-data-service/versions.md
related: []
tags:
  - master-data-service
  - versions
  - deployment
  - helm
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 22d6bbf6216b452b3eb17200d7e1128d0e0002cff55da96edfdbd8f3b9c0872f
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/master-data-service/versions
---
## Origin

GitBook page at `gitbook/platform/platform-services/master-data-service/versions.md`, part of the OpenG2P platform documentation for the Master Data Service.

## Summary

This page is a version compatibility table for the OpenG2P Gen2 Master Data Service. It maps Helm chart versions to Docker image tags, records modification dates, and flags known issues. Two versions are documented: the initial release (1.0.0, April 2026) and the active development build (develop, May 2026). The initial 1.0.0 release is explicitly marked as buggy and deprecated in favour of the develop track.

## Key claims

- The current recommended version is Helm `0.0.0-develop` with Docker image `openg2p-gen2-master-data-api:1.0.1`, last modified 21-May-2026.
- Helm version `1.0.0` (April 2026) is the initial release of the Master Data API containing Partners and Geo Lookup data.
- Version 1.0.0 is explicitly flagged as containing bugs; the documentation instructs users to use the `develop` version instead.
- The Helm deployment repository is `openg2p-gen2-master-data-deployment`, with a tagged release at `1.0.0`.
- The Docker image is published to Docker Hub under `openg2p/openg2p-gen2-master-data-api`.

## Terminology introduced

- **Master Data API** — the Gen2 service providing master data (Partners, Geo Lookup) to the OpenG2P platform.
- **Geo Lookup data** — one of the two initial data domains served by the Master Data API alongside Partners.

## Cross-references

- openg2p-gen2-master-data-deployment (Helm deployment repository)
- openg2p-gen2-master-data-api (Docker image / service)
- OpenG2P platform platform-services layer

## Notes for synthesis

- Version 1.0.0 is present in the table but explicitly deprecated due to bugs — entity pages should not cite it as a stable reference.
- The `0.0.0-develop` Helm version string is non-standard semver, indicating this is a rolling development build rather than a released artefact; synthesis should note this when characterising deployment maturity.
- The source is a pure version table with no architectural or functional detail beyond the initial feature scope (Partners and Geo Lookup); deeper content is presumably in sibling pages.
