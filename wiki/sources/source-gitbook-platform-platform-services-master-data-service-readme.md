---
title: Master Data Service — README
type: source
slug: source-gitbook-platform-platform-services-master-data-service-readme
sources:
  - gitbook/platform/platform-services/master-data-service/README.md
related:
  - entity-openg2p-deployment
  - entity-pbms
  - entity-spar
tags:
  - master-data
  - reference-data
  - geo
  - partner
  - pbms
  - registry
  - bridge
  - spar
  - fastapi
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: becc24bc8a343fa54bd17e21f93d54a2c09fe9906dab406498488fa2639b24a7
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/master-data-service
---
## Origin

GitBook page at `gitbook/platform/platform-services/master-data-service/README.md`, describing the Master Data Service component of the OpenG2P platform.

## Summary

The Master Data Service is OpenG2P's centralised source of shared reference data consumed by PBMS, Registry, Bridge, and SPAR. It holds two primary data domains: geographic/administrative-area hierarchy (used for address qualification and program targeting) and partner organisation data (mnemonics, key-manager reference IDs, active status for inter-service trust and routing). The service exposes read/lookup APIs built on FastAPI. As of June 2026, all service artefacts — application code, Docker image build, and Helm chart — are consolidated into a single repository (`master-data-service`), replacing three previously separate repositories. Version 1.0.0 exists but is known-buggy; the `develop` branch is the recommended deployment target.

## Key claims

- The Master Data Service owns two data domains: geographic hierarchy and partner organisation registry.
- It is consumed by PBMS, Registry, Bridge, and SPAR — master data is defined once and reused consistently across these four systems.
- The API is built with FastAPI.
- The single repository `https://github.com/OpenG2P/master-data-service` consolidates what were previously three separate repositories (code, Docker build, Helm chart).
- The Helm chart is named `openg2p-master-data` and lives under `deployments/charts` within the repo.
- The Docker image is `openg2p/master-data-api`, tagged to match the repository ref (branch name or git tag).
- Version 1.0.0 (`openg2p-gen2-master-data-api:v1.0.0`) is explicitly flagged as buggy; operators should use `develop`.
- The `develop` chart version is `0.0.0-develop`; the image tag on that branch is `develop`.

## Terminology introduced

- **Master Data Service** — the OpenG2P-wide shared reference/lookup data service; not to be confused with per-module configuration stores.
- **Geographic data** — the location/administrative-area hierarchy used to qualify addresses and target programs.
- **Partner data** — registry of partner organisations including mnemonics, key-manager reference IDs, and active status.
- **`openg2p-master-data`** — the Helm chart name for this service.
- **`master-data-api`** — the Docker image name for the FastAPI application.

## Cross-references

- PBMS (consumer of Geo and Partner lookup APIs)
- Registry (consumer of Geo and Partner lookup APIs)
- Bridge (consumer of Geo and Partner lookup APIs)
- SPAR (consumer of Geo and Partner lookup APIs)
- Keycloak / key-manager (referenced indirectly via partner key-manager reference IDs)

## Notes for synthesis

- The consolidation from three repos to one is a recent structural change (as of June 2026); any entity page or comparison page referencing the old split-repo arrangement is stale.
- The "partner data" domain here (inter-service trust/routing registry) should be distinguished from the Social Registry's concept of beneficiary/registrant records — different meaning of "partner".
- No API path details are given in this source; a deeper read of the repo's OpenAPI spec or FastAPI routes would be needed to characterise the public surface.
- The explicit "THIS VERSION HAS BUGS" warning on 1.0.0 is worth surfacing in any entity page so operators are not directed to that release.
