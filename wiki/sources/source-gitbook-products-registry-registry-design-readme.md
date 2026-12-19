---
title: Registry Design README
type: source
slug: source-gitbook-products-registry-registry-design-readme
sources:
  - gitbook/products/registry/registry/design/README.md
related: []
tags:
  - registry
  - architecture
  - design
  - fastapi
  - celery
  - postgresql
  - encryption
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 275f033eb2cd450da208b729b1e66e0e23d3e8899e60b37566d62c6e048dc7a9
source_urls:
  - 'https://docs.openg2p.org/latest/products/registry/registry/design'
---
## Origin

GitBook page at `gitbook/products/registry/registry/design/README.md` — the index page for the OpenG2P Registry technical design section.

## Summary

This page introduces the technical architecture of OpenG2P Registry. The registry is built as a set of FastAPI-based microservices backed by PostgreSQL, Celery workers, Redis, MinIO, and Keycloak. Five key design principles govern its construction: metadata-driven configuration (domain-agnostic core), change-request-centric mutation (every record change goes through an approval workflow), asynchronous processing via Celery, schema-driven UI rendering from JSON metadata, and envelope encryption for sensitive columns using AES with a DEK protected by an asymmetric KMS key. The page serves primarily as a navigation index pointing to detailed sub-pages covering data model, ingestion/outgestion pipelines, change management, deduplication, encryption, partner APIs, VC issuance, and registrant authentication.

## Key claims

- OpenG2P Registry is implemented as FastAPI-based microservices with a REST API layer serving both staff-portal and partner-facing endpoints.
- Celery workers handle all asynchronous processing: ingestion, outgestion, deduplication, and computation tasks.
- PostgreSQL is the primary data store with column-level encryption for sensitive fields.
- Redis serves as cache, session store, and Celery message broker.
- MinIO provides object storage for documents, attachments, and raw ingestion payloads.
- Keycloak manages identity and access for staff users, partner systems, and registrant authentication.
- The core platform is metadata-driven and domain-agnostic — register structure, sections, tabs, and UI forms are all driven by metadata configuration, not hard-coded logic.
- Every mutation to registry data flows through an approval workflow (change-request-centric); no record is created or modified without a corresponding change request.
- JSON schemas stored in register metadata drive staff-portal form rendering, eliminating per-register frontend code.
- Envelope encryption uses AES with a DEK protected by an asymmetric KMS key; read/write operations do not call the KMS directly, avoiding latency overhead.

## Terminology introduced

- **Change-request-centric** — design principle requiring every registry data mutation to pass through an approval workflow.
- **Metadata-driven** — design principle where register structure, tabs, sections, and UI forms are configured via metadata rather than code.
- **Schema-driven UI** — JSON schemas in register metadata drive staff-portal form rendering without per-register frontend code.
- **Envelope encryption** — encryption scheme where data is encrypted with a DEK that is itself protected by an asymmetric KMS key; production read/write paths never call the KMS directly.
- **DEK (Data Encryption Key)** — the per-column or per-record symmetric key used for AES encryption, itself wrapped by the KMS key.

## Cross-references

- Registry staff portal (staff-portal endpoints)
- Partner-facing APIs
- Consent Management (architecture and registry-integration sub-pages are cross-linked)
- Data model, change management, file attachments, ingestion pipeline, outgestion pipeline, version history, encryption at rest, partner APIs, partner register search, activity register, verification and correction, deduplication, VC issuance, registrant authentication (OIDC widget), UI engineering design — all as sibling design sub-pages

## Notes for synthesis

The page contains a broken GitBook link (`/broken/pages/nOAbiWS0autyWLUUyxO4`) indicating a removed or orphaned sub-page — a gap in the design documentation that the entity synthesis pass should flag. The functional architecture diagram is referenced as existing on the Registry landing page but is not reproduced here; entity pages should point at the landing page for the diagram rather than describing it from this source alone.
