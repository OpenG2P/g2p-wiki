---
title: ID Generator README (GitBook)
type: source
slug: source-gitbook-platform-platform-services-id-generator-readme
sources:
  - gitbook/platform/platform-services/id-generator/README.md
related: []
tags:
  - id-generator
  - platform-services
  - fastapi
  - postgresql
  - kubernetes
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 2783f128ff271ed60dd4c4123e6d5c81cf33c10dec6eef11a436af0d71cc3385
source_urls:
  - https://docs.openg2p.org/platform/platform-services/id-generator
---
## Origin

GitBook documentation page at `gitbook/platform/platform-services/id-generator/README.md`, serving as the top-level README for the OpenG2P ID Generator service.

## Summary

The ID Generator is a FastAPI/PostgreSQL service that produces unique random numeric IDs for multiple consuming applications. Each application registers its own ID type with an independent pre-generated pool, so IDs are issued atomically with no generation delay at request time. IDs pass 10 quality filter rules (inspired by MOSIP UIN generation filters) plus a Verhoeff checksum, allowing downstream systems to validate any ID structurally without a database lookup. The service is designed for horizontal scaling on Kubernetes with coordinated pool replenishment across pods. The first stable release was 1.0.0 (2026-04-17); active versioning begins at 1.1.0 (2026-07-14).

## Key claims

- Each consuming application (farmer registry, social registry, health system, etc.) operates within its own **ID type** with an independent pool of pre-generated IDs of configurable length.
- IDs are pre-generated and stored in PostgreSQL; at request time one ID is atomically transitioned `AVAILABLE → TAKEN` with no generation overhead.
- ID quality is enforced by **10 filter rules** (derived from MOSIP UIN generation filters) plus a **Verhoeff checksum**; the checksum enables structural validation without a database lookup.
- The service is **horizontally scalable on Kubernetes** with zero-contention issuance and coordinated pool replenishment across pods.
- Issued IDs are permanently consumed — the `TAKEN` state is terminal; IDs are never re-issued.
- On startup, the service creates tables and fills pools to a minimum threshold; a background process monitors pool levels and replenishes when low.
- The entire technology stack uses permissive open-source licenses (MIT, BSD, Apache 2.0, PSF, PostgreSQL License); no GPL dependencies.
- Source code is at `github.com/OpenG2P/id-generator`; the Helm chart (`openg2p-id-generator`) and Docker image (`openg2p/openg2p-id-generator`) carry the same version number.

## Terminology introduced

- **ID type** — a named, independent ID pool scoped to one consuming application (e.g., farmer ID, household ID, national ID); each has its own configurable ID length and pool.
- **Pre-generated pool** — IDs created in advance and stored in the database, decoupling generation latency from issuance latency.
- **AVAILABLE / TAKEN** — the two lifecycle states an ID can hold; AVAILABLE means ready to issue, TAKEN means permanently consumed.
- **Verhoeff checksum** — a digit-checksum appended to each ID enabling structural validity checks without a database lookup.
- **10 filter rules** — the set of ID quality filters applied during generation, inspired by MOSIP UIN generation filters.

## Cross-references

- MOSIP UIN generation filters (external reference, documented at docs.mosip.io)
- OpenG2P Helm & Docker Versioning Strategy and CI (sibling GitBook page)
- ID Generator changelog at `openg2p.github.io/versions/id-generator/CHANGELOG.html`
- Detailed sub-pages: Functional Specifications, API Reference, Technical Architecture, Deployment, Testing (all under `gitbook/platform/platform-services/id-generator/`)

## Notes for synthesis

- The README is an overview hub; the authoritative details for pool management, filter rules, API contracts, and deployment config live in the five linked sub-pages — entity synthesis should draw from those pages rather than this one alone.
- The two-state ID lifecycle (`AVAILABLE → TAKEN`) is explicitly terminal with no reclaim path; this is a strong invariant worth surfacing in any entity page for this service.
- Version 1.0.0 predates the changelog (which starts at 1.1.0), so changelog-driven synthesis will miss the initial release; the table in this README is the only record of 1.0.0.

## Links in the source

- [1.0.0](https://github.com/OpenG2P/id-generator/tree/1.0.0)
- [https://github.com/OpenG2P/id-generator](https://github.com/OpenG2P/id-generator)
