---
title: 'Master Data Service: Version History'
type: source
slug: source-gitbook-platform-platform-services-master-data-service-versions
sources:
  - gitbook/platform/platform-services/master-data-service/versions.md
related: []
tags:
  - master-data-service
  - versions
  - helm
  - docker
created: 2026-09-13T00:00:00.000Z
updated: 2026-09-13T00:00:00.000Z
confidence: high
source_hash: df5fa4b97ceb74e8f36c342298f5b3cf70f81b5f4f00b590ee9730ce8c5bf0c6
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/master-data-service/versions
---
## Origin

GitBook page at `gitbook/platform/platform-services/master-data-service/versions.md` — the canonical version history for the OpenG2P Master Data Service (MDS).

## Summary

All MDS artefacts (source code, Docker images, Helm chart) live in the single `master-data-service` repository on GitHub. The 1.1.x line is the current stable series, with 1.1.3 the latest tagged release (04-Sep-2026) and `0.0.0-develop.69` the in-progress develop build. MDS is not installed standalone — it is deployed via the `commons-services` umbrella Helm chart, and the version pinned there is authoritative for what any given environment runs. Docker images publish to Docker Hub under three image names (`master-data-api`, `master-data-ui`, `master-data-db-seed`) and the chart publishes to the `openg2p-helm` Helm repository.

## Key claims

- MDS source, chart, and images all live in a single monorepo: `github.com/OpenG2P/master-data-service`.
- Develop-branch chart version scheme is `0.0.0-develop.<run-number>`; tagged releases use semantic versioning on both git tag and published artefacts.
- Three Docker images are published: `openg2p/master-data-api`, `openg2p/master-data-ui`, `openg2p/master-data-db-seed`.
- Helm chart is published to `openg2p.github.io/openg2p-helm`.
- Latest stable release is `1.1.3` (04-Sep-2026); latest in-progress is `0.0.0-develop.69` targeting `openg2p-fastapi-common 1.2.0`.
- `1.1.2` introduced DB connection pooling via shared `get_async_session_maker` and pinned `iam-core 1.4.2`.
- `1.1.1` added geo endpoints to CSRF-excluded paths to support registry ↔ MDS server-to-server validation calls.
- `1.1.0` was the first 1.1 tagged release: introduced Master Data API + UI + geo seeder, geo hierarchy with data-policy support, country-pack seeding, and the `get_all_g2p_geo_levels` API.
- MDS is deployed through the `commons-services` umbrella chart, not as a standalone install.

## Terminology introduced

- `master-data-db-seed` — Docker image responsible for seeding country-pack and geo hierarchy data into the MDS database.
- `commons-services` — umbrella Helm chart through which MDS is actually deployed in environments.
- `get_all_g2p_geo_levels` — MDS API endpoint introduced in 1.1.0 for retrieving geographic hierarchy levels.
- `data-policy` — a feature of the MDS geo hierarchy (introduced 1.1.0) that governs access or visibility rules on geographic data.

## Cross-references

- OpenG2P Master Data Service (MDS) repository (`master-data-service`)
- `openg2p-fastapi-common` library (version dependency tracked across releases)
- `iam-core` (IAM integration, pinned at 1.4.2 in 1.1.2)
- Social Registry (server-to-server geo validation calls added in 1.1.1)
- `commons-services` umbrella Helm chart (deployment vehicle for MDS)
- `openg2p-helm` Helm chart repository

## Notes for synthesis

- The consolidation of API, UI, chart, and seeder into a single repo is noted for `0.0.0-develop` (15-Jun-2026) — worth capturing as a architectural decision in the MDS entity page if one exists.
- The CSRF exclusion for geo endpoints in 1.1.1 signals that registry-to-MDS calls are server-side (not browser-initiated), which is a non-obvious cross-service flow detail.
- MDS deployment being exclusively through `commons-services` (not standalone) is an important operational constraint for any deployment playbook.
