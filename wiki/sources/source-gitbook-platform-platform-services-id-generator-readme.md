---
title: ID Generator README (GitBook)
type: source
slug: source-gitbook-platform-platform-services-id-generator-readme
sources:
  - gitbook/platform/platform-services/id-generator/README.md
related:
  - concept-openg2p-stack
  - entity-farmer-registry
tags:
  - id-generator
  - platform-services
  - fastapi
  - postgresql
  - kubernetes
created: 2026-05-07T00:00:00.000Z
updated: 2026-05-07T00:00:00.000Z
confidence: high
source_hash: 5af184fc9034c01d2261314031fe5e70938ec0d46aec6d52c1f50b0de9090c84
source_urls:
  - 'https://docs.openg2p.org/latest/platform/platform-services/id-generator'
---
## Origin

GitBook documentation page at `gitbook/platform/platform-services/id-generator/README.md` — the top-level README for the OpenG2P ID Generator service.

## Summary

The ID Generator is a FastAPI/PostgreSQL service that produces unique, random numeric IDs for multiple consuming applications (social registries, farmer registries, health systems, etc.). Each application operates within its own **ID type**, backed by an independent pre-generated pool of IDs stored in PostgreSQL, ensuring zero generation delay at issuance time. IDs pass through 10 quality filter rules (inspired by MOSIP UIN generation) plus a Verhoeff checksum before entering the pool. The service follows a simple two-state lifecycle (AVAILABLE → TAKEN) with no re-issuance. It is designed for horizontal scaling on Kubernetes with coordinated pool replenishment across pods. The stable release is version 1.0.0 (Helm chart and Docker image), published 2026-04-17.

## Key claims

- Each consuming application gets an independent ID pool with configurable ID length, identified by an **ID type**.
- IDs are pre-generated and stored in PostgreSQL; issuance is an atomic state transition (AVAILABLE → TAKEN) with no on-demand generation latency.
- Ten filter rules plus Verhoeff checksum are applied during generation; the rules are modelled on MOSIP UIN generation filters.
- Once issued (TAKEN), an ID is permanently consumed and never re-issued.
- Downstream systems can validate any ID structurally without a database lookup.
- The service is horizontally scalable on Kubernetes with zero-contention ID issuance and coordinated pool replenishment.
- Technology stack: Python 3.11+, FastAPI, Uvicorn, asyncpg, SQLAlchemy 2.x (async), Pydantic Settings, PostgreSQL, Kubernetes + Helm — all permissive open-source licenses, no copyleft dependencies.
- Stable release: Helm chart and Docker image `openg2p/openg2p-id-generator:1.0.0`, dated 2026-04-17.
- Source code at `github.com/OpenG2P/id-generator`.

## Terminology introduced

- **ID type** — a named, independent configuration and pool for one consuming application (e.g., farmer ID, household ID, national ID).
- **Pre-generated pool** — the set of AVAILABLE IDs stored in PostgreSQL ahead of any issuance request.
- **AVAILABLE / TAKEN** — the two states in the ID lifecycle; TAKEN is permanent.
- **Verhoeff checksum** — the checksum algorithm applied to generated IDs for structural integrity.
- **10 filter rules** — the set of ID quality filters applied during generation, inspired by MOSIP UIN generation filters.

## Cross-references

- MOSIP UIN generation filters (external reference, not an OpenG2P module)
- Social Registry (consuming application example)
- Farmer Registry (consuming application example)
- Detailed sub-pages: Functional Specifications, API Reference, Technical Architecture, Deployment, Testing (all under `id-generator/` in GitBook)

## Notes for synthesis

- The README is a high-level overview; depth on filter rules, API shape, concurrency patterns, and Helm configuration lives in the linked sub-pages (`functional-specifications.md`, `api-reference.md`, `technical-architecture.md`, `deployment.md`, `testing.md`) — those should be ingested separately before writing an entity page.
- No mention of authentication/authorisation on the API; worth checking in `api-reference.md`.
- Pool exhaustion handling is noted as covered in Functional Specifications but not described here — flag as a gap until that page is ingested.
