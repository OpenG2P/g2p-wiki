---
title: Master Data Service — README
type: source
slug: source-gitbook-platform-platform-services-master-data-service-readme
sources:
  - gitbook/platform/platform-services/master-data-service/README.md
related: []
tags:
  - master-data
  - reference-data
  - geo
  - partner
  - pbms
  - registry
  - bridge
  - spar
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: high
source_hash: e04865e7f91f8a162f34e667e4beaf3f6329316dcee89f80fabd867d9efd3545
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/master-data-service
---
## Origin

GitBook page at `gitbook/platform/platform-services/master-data-service/README.md`, part of the OpenG2P platform-services documentation.

## Summary

The Master Data Service is OpenG2P's shared reference data service, providing geographic (administrative-area hierarchy) data and partner organisation data (mnemonics, key-manager reference IDs, active status) to PBMS, Registry, Bridge, and SPAR via simple read/lookup REST APIs. It is implemented as a FastAPI application and was recently consolidated from three separate repositories (code, Docker image, Helm chart) into a single `master-data-service` repo. The current recommended version is `0.0.0-develop.8` (July 2026), which added registry-DB integration, IAM auth for geo data-policy resolution, and new geo-level APIs. Version 1.0.0 (April 2026) is explicitly flagged as having known bugs and should not be used.

## Key claims

- The two primary data domains are **geographic data** (location/administrative-area hierarchy used to qualify addresses and target programs) and **partner data** (registry of partner organisations with mnemonics, key-manager reference IDs, and active status).
- Consumed by PBMS, Registry, Bridge, and SPAR — master data is defined once and reused consistently everywhere.
- Exposes **Geo** and **Partner** lookup APIs only (read/lookup, not write).
- The service was consolidated from three separate repositories (one each for code, Docker, and Helm) into a single `master-data-service` repository as of the `0.0.0-develop` release (June 2026).
- Docker image tag always matches the repository ref (branch name or git tag); on `develop` the image is tagged `develop`.
- Helm chart versioning on `develop` appends the CI run number (`0.0.0-develop.<N>`) to prevent stale cached charts on Rancher/GH-Pages CDN; release branches publish `N.N.0-develop.<N>`; frozen releases carry a plain `N.N.N` semantic version.
- Version `0.0.0-develop.8` (10-Jul-2026) introduced registry-DB integration and IAM auth for geo data-policy resolution, plus new geo-level APIs.
- Version `1.0.0` (April 2026) is explicitly marked as having bugs; the `develop` version should be used instead.

## Terminology introduced

- **Master Data Service** — the OpenG2P service for shared reference/lookup data used across the platform.
- **Geographic data** — the location/administrative-area hierarchy used to qualify addresses and target programs.
- **Partner data** — the registry of partner organisations, holding mnemonics, key-manager reference IDs, and active status for inter-service trust and routing.
- **Geo API** — the read/lookup API surface for geographic data.
- **Partner API** — the read/lookup API surface for partner organisation data.

## Cross-references

- PBMS
- Registry
- G2P Bridge
- SPAR
- IAM / Keycloak (implied by IAM auth for geo data-policy resolution added in `0.0.0-develop.8`)

## Notes for synthesis

- Version `1.0.0` carrying an explicit "HAS BUGS" warning in official docs is unusual and should be surfaced prominently in any entity page — operators who pinned to `1.0.0` are on a broken version.
- The repo consolidation (three repos → one) is a recent structural change (June 2026); any entity or comparison pages that reference the old split repos (`openg2p-gen2-master-data-deployment` etc.) should be updated.
- The introduction of IAM auth for geo data-policy resolution in `0.0.0-develop.8` suggests the service is evolving from an open shared lookup toward policy-gated access; the implications for consumers (PBMS, Registry, etc.) are not detailed in this source.
- This source does not describe the internal data model or the API endpoint surface in detail; the entity page should consult the repository directly (`raw/repos/master-data-service/`) for specifics.
