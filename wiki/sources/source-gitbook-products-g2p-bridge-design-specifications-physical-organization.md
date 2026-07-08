---
title: 'G2P Bridge: Physical Organization of the Monorepo'
type: source
slug: source-gitbook-products-g2p-bridge-design-specifications-physical-organization
sources:
  - gitbook/products/g2p-bridge/design-specifications/physical-organization.md
related:
  - entity-g2p-bridge
  - entity-openg2p-deployment
  - entity-pbms
  - entity-spar
tags:
  - g2p-bridge
  - monorepo
  - architecture
  - deployment
  - celery
  - fastapi
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 20813401fab0d4d5e9ffa6cc97b2a4301fdb1d058697194da8e0d6f6ee5edd02
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/g2p-bridge/design-specifications/physical-organization
---
## Origin

GitBook documentation page at `gitbook/products/g2p-bridge/design-specifications/physical-organization.md`, describing the physical source code layout of the G2P Bridge monorepo.

## Summary

G2P Bridge consolidates what were previously seven separate repositories into a single monorepo at `github.com/OpenG2P/g2p-bridge`. The repo is structured into six top-level folders: `core/` (the production services and shared models), `extensions/` (pluggable adapters for per-implementation customisation), `example-bank/` (a non-production Sponsor Bank simulator), `docker/` (Dockerfiles), `deployment/` (a single consolidated Helm chart), and `test/` (regression and e2e test artefacts). The `openg2p-g2p-bridge-` prefix was stripped from folder and file names but intentionally preserved in Python package names, Docker image names, and Helm chart names. Python packages are not published to PyPI — every Docker image builds them from local in-repo source.

## Key claims

- Seven previously separate repositories are now folders inside the single `g2p-bridge` monorepo.
- The `openg2p-g2p-bridge-` prefix is stripped from folder/file names but retained in Python package names, Docker image names, and Helm `Chart.yaml` names.
- `core/` contains five components: `models` (library), `partner-api`, `bene-portal-api`, `celery-beat-producers`, and `celery-workers`.
- `partner-api` is secured via in-process local JWS partner signature validation — it does not use Keymanager.
- `celery-beat-producers` must run as a **single replica**; the other core services scale horizontally.
- The beat producer and celery workers ship as a **single Docker image** (`openg2p/openg2p-bridge-celery`), differentiated by Helm chart configuration.
- `extensions/` contains pluggable adapters (agency-allocator, bank-connectors, geo-resolver, mapper-connectors, notification-connectors, warehouse-allocator) intended to be customised per implementation.
- `deployment/` contains a single Helm chart (`charts/openg2p-bridge`) that bundles both Bridge and the Example Bank, with the Example Bank toggled via `exampleBank.enabled`.
- The Example Bank is for demos and end-to-end testing only — not for production use.
- GitHub Actions CI workflows use `paths:` filters so each workflow runs only when its component changes; the Docker image tag matches the `g2p-bridge` repository ref (branch name or git tag).
- On the `develop` branch, each module's `__version__` is `0.0.0.dev0`.
- The only external OpenG2P library dependencies are `openg2p-fastapi-common` and `openg2p-spar-models` (for celery), both overridable at Docker build time.

## Terminology introduced

- **partner-api** — FastAPI service accepting disbursement instructions from upstream systems (e.g. PBMS); secured by in-process local JWS.
- **bene-portal-api** — FastAPI service serving the OpenG2P Beneficiary Portal; secured by IdP access token.
- **celery-beat-producers** — single-replica service that emits periodic Celery task beats.
- **celery-workers** — horizontally scalable workers executing beats (balance check, fund block, payment initiation, MT940 reconciliation, in-kind geo/warehouse/agency tasks).
- **models** (core library) — SQLAlchemy persistence models and Pydantic schemas shared across api, beat producer, and workers.
- **extensions/** — pluggable adapter layer for per-deployment customisation (bank connectors, geo resolver, etc.).
- **example-bank** — reference Sponsor Bank simulator for demos; not production.
- **`exampleBank.enabled`** — Helm values flag to toggle bundled Example Bank on/off.
- **`openg2p-fastapi-common`** — external OpenG2P shared library used by core services.
- **`openg2p-spar-models`** — external OpenG2P library used by celery components.

## Cross-references

- PBMS (Programme and Beneficiary Management System) — referenced as an upstream system that calls partner-api to hand over disbursement instructions.
- OpenG2P Beneficiary Portal — the consumer of bene-portal-api.
- Keymanager — explicitly noted as NOT used by partner-api (uses local JWS instead).
- SPAR — `openg2p-spar-models` is a dependency for the celery image.
- Partner APIs authentication documentation (`partner-apis.md#authentication`) — referenced for JWS details.

## Notes for synthesis

- The distinction between `celery-beat-producers` (single replica) and `celery-workers` (horizontally scalable) is operationally significant and worth surfacing in any entity page for G2P Bridge.
- The fact that Python packages are built from local source (not PyPI) affects how dependency overrides work at build time — relevant for deployment and CI documentation.
- The `exampleBank.enabled` Helm flag means a single chart ships both production and demo artefacts; synthesis should flag this as a potential source of confusion in production deployments.
- The stripping of the `openg2p-g2p-bridge-` prefix from folder names but retention in package/image names is a non-obvious convention that could cause confusion when cross-referencing code and container names.
