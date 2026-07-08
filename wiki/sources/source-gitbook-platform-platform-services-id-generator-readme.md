---
title: 'Source: ID Generator README (GitBook)'
type: source
slug: source-gitbook-platform-platform-services-id-generator-readme
sources:
  - gitbook/platform/platform-services/id-generator/README.md
related:
  - concept-openg2p-stack
  - entity-farmer-registry
  - entity-id-generator
  - entity-openg2p-deployment
tags:
  - id-generator
  - platform-services
  - fastapi
  - postgresql
  - kubernetes
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 5af184fc9034c01d2261314031fe5e70938ec0d46aec6d52c1f50b0de9090c84
source_urls:
  - 'https://docs.openg2p.org/latest/platform/platform-services/id-generator'
---
## Origin

GitBook documentation page at `gitbook/platform/platform-services/id-generator/README.md`, the top-level README for the OpenG2P ID Generator service.

## Summary

The ID Generator is a FastAPI/PostgreSQL service that produces unique, random numeric IDs for multiple consuming applications (social registries, farmer registries, health systems, etc.). Each application is assigned an independent **ID type** with its own pre-generated pool of IDs stored in PostgreSQL. IDs pass through 10 filter rules (modelled on MOSIP UIN generation filters) plus a Verhoeff checksum before entering the pool. At request time, an ID is atomically moved from `AVAILABLE` to `TAKEN` and never re-issued. The service is designed for horizontal scaling on Kubernetes with coordinated pool replenishment across pods. The stable release is Helm chart version 1.0.0 / Docker image `openg2p/openg2p-id-generator:1.0.0`, released 2026-04-17.

## Key claims

- Each consuming application operates within its own **ID type**, with an independent pre-generated pool and configurable ID length.
- IDs are pre-generated and stored in PostgreSQL so issuance has no generation delay at request time.
- ID quality is enforced by 10 filter rules (inspired by MOSIP UIN generation filters) plus Verhoeff checksum.
- The ID lifecycle is a two-state model: `AVAILABLE → TAKEN`; once issued, IDs are permanently consumed and never re-issued.
- Downstream systems can validate any ID structurally without a database lookup.
- The service is horizontally scalable on Kubernetes with zero-contention issuance and coordinated pool replenishment.
- Technology stack: Python 3.11+, FastAPI, Uvicorn, asyncpg, SQLAlchemy 2.x (async), Pydantic Settings, PostgreSQL, Kubernetes + Helm. All components use permissive open-source licenses (no GPL).
- Stable release: Helm chart 1.0.0, Docker image `openg2p/openg2p-id-generator:1.0.0`, dated 2026-04-17.
- Source code at `https://github.com/OpenG2P/id-generator`.

## Terminology introduced

- **ID type** — a named, independent pool of IDs for one consuming application (e.g., farmer ID, household ID, national ID); each type has its own configurable ID length and pool.
- **Pre-generated pool** — IDs generated in advance and stored in PostgreSQL, ready for zero-latency issuance.
- **Verhoeff checksum** — a checksum algorithm applied to each generated ID to ensure structural validity detectable without a DB lookup.
- **AVAILABLE / TAKEN** — the two lifecycle states an ID can occupy; AVAILABLE means in pool and ready; TAKEN means issued and permanently consumed.

## Cross-references

- MOSIP (UIN generation filters are the stated inspiration for the 10 filter rules)
- Social Registry (listed as a consuming application)
- Farmer Registry (listed as a consuming application)
- OpenG2P platform services

## Notes for synthesis

- This README is a high-level overview; detailed filter rules, pool management, exhaustion handling, and API details are in sibling pages (`functional-specifications.md`, `api-reference.md`, `technical-architecture.md`, `deployment.md`, `testing.md`) which are not yet ingested — entity synthesis should note these gaps.
- The relationship between the ID Generator and MOSIP's own ID services (e.g., whether this replaces or complements MOSIP's UIN service in deployments) is not addressed in this source.
