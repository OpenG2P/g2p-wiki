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
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: high
source_hash: be03d0690e30666223961e48c88bbd0b833358b85ba1457f7d8d4d4538a7d400
source_urls:
  - 'https://docs.openg2p.org/platform/platform-services/id-generator'
---
## Origin

GitBook documentation page at `gitbook/platform/platform-services/id-generator/README.md`; the overview page for the OpenG2P ID Generator platform service.

## Summary

The ID Generator is a FastAPI/PostgreSQL microservice that produces unique, random numeric IDs for multiple consuming applications (social registries, farmer registries, health systems, etc.). Each consumer operates within a named **ID type** with its own independent pre-generated pool stored in PostgreSQL. IDs pass through ten quality-filter rules (inspired by MOSIP UIN generation) plus a Verhoeff checksum before entering the pool. At request time an ID is atomically moved from `AVAILABLE` to `TAKEN` with no re-issuance; a background process monitors pool levels and replenishes when low. The service is designed for horizontal scaling on Kubernetes with zero-contention issuance. Source is at `github.com/OpenG2P/id-generator`; versioning follows the same Helm/Docker strategy as other OpenG2P platform services, with changelog starting at 1.1.0 (2026-07-14) and an earlier stable release at 1.0.0 (2026-04-17).

## Key claims

- Each application gets an independent **ID type** with a configurable ID length and its own pool.
- IDs are pre-generated and stored in PostgreSQL; issuance is a simple atomic state transition (`AVAILABLE → TAKEN`), guaranteeing no generation latency at request time.
- Ten filter rules (derived from MOSIP UIN generation filters) plus Verhoeff checksum are applied during generation to ensure ID quality.
- Once a ID moves to `TAKEN` it is permanently consumed and never re-issued; callers do not need to confirm receipt.
- Downstream systems can validate any ID structurally without a database lookup (Verhoeff checksum enables this).
- The service is Kubernetes-native and horizontally scalable with coordinated pool replenishment across pods.
- The tech stack is entirely permissive open-source (Python 3.11+, FastAPI, Uvicorn, asyncpg, SQLAlchemy 2.x async, Pydantic Settings, PostgreSQL, Helm); no copyleft dependencies.
- The `openg2p-id-generator` Helm chart and Docker image share the same version number.
- Sub-pages exist for: Functional Specifications, API Reference, Technical Architecture, Deployment, Local Setup, Testing, and Test Cases.

## Terminology introduced

- **ID type** — a named, independent ID pool configuration (e.g., farmer ID, household ID, national ID); each consuming application uses its own ID type.
- **Pre-generated pool** — the set of `AVAILABLE` IDs already computed and stored in PostgreSQL before any request arrives.
- **AVAILABLE** — pool state: ID generated and ready to be issued.
- **TAKEN** — pool state: ID issued to a caller; permanently consumed.
- **10 filter rules** — a set of ID quality filters applied at generation time, inspired by MOSIP UIN generation filters.
- **Verhoeff checksum** — the checksum algorithm appended to generated IDs to enable structural validation without a database lookup.

## Cross-references

- MOSIP UIN generation filters (external reference, inspiration for the 10 filter rules)
- OpenG2P Social Registry (consuming application example)
- Helm & Docker Versioning Strategy and CI (platform-wide versioning policy referenced)
- OpenG2P ID Generator GitHub repository (`github.com/OpenG2P/id-generator`)

## Notes for synthesis

- This is the README/overview only; detailed specs live in sibling pages (functional-specifications, api-reference, technical-architecture, deployment, local-setup, testing, test-cases) which should be ingested separately to build a complete entity page.
- The two-state lifecycle (`AVAILABLE → TAKEN`) is very simple; the entity page should note there is no intermediate state (e.g., no "reserved" or "expired" state).
- The claim that downstream systems can validate IDs without a database lookup (via Verhoeff checksum) is architecturally significant and should be surfaced in any entity page.
- Version history is sparse here — changelog starts 2026-07-14 at 1.1.0, with only one earlier release noted (1.0.0, 2026-04-17). The service appears relatively new.

## Links in the source

- [1.0.0](https://github.com/OpenG2P/id-generator/tree/1.0.0)
- [https://github.com/OpenG2P/id-generator](https://github.com/OpenG2P/id-generator)
