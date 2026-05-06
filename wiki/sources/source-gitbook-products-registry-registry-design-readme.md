---
title: Registry Design README
type: source
slug: source-gitbook-products-registry-registry-design-readme
sources:
  - gitbook/products/registry/registry/design/README.md
related:
  - concept-openg2p-stack
tags:
  - registry
  - architecture
  - design
  - fastapi
  - celery
  - postgresql
  - encryption
  - metadata-driven
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: ace83ec4021261476590c4fed643c19a65080064cb2f68589aa71817c2dbbc32
source_urls:
  - 'https://docs.openg2p.org/latest/products/registry/registry/design'
---
## Origin

GitBook page at `gitbook/products/registry/registry/design/README.md` — the index page for the OpenG2P Registry technical architecture and design section.

## Summary

OpenG2P Registry is implemented as a set of FastAPI-based microservices backed by PostgreSQL, Redis, MinIO, and Keycloak, with Celery workers handling all asynchronous processing. The platform is built around five key design principles: metadata-driven configuration (domain-agnostic core), change-request-centric mutation (every data change requires an approval workflow), asynchronous processing via Celery, JSON schema-driven UI rendering, and envelope encryption for sensitive columns at rest. This README serves as an index to detailed sub-pages covering the data model, change management, ingestion and outgestion pipelines, consent management, encryption, partner APIs, deduplication, VC issuance, registrant authentication, and UI engineering design.

## Key claims

- The core platform is domain-agnostic; register structure, sections, tabs, and UI forms are driven by metadata configuration rather than hard-coded logic.
- Every mutation to registry data flows through an approval workflow — no record is created or modified without a corresponding change request.
- Celery workers handle ingestion, outgestion, deduplication, and computation, decoupling the API layer from heavy processing and enabling horizontal scale-out.
- JSON schemas stored in register metadata drive form rendering in the staff portal, eliminating per-register frontend code.
- Sensitive columns are encrypted at rest using AES with a Data Encryption Key (DEK) protected by an asymmetric KMS key; read/write operations never call the KMS directly, avoiding latency overhead (envelope encryption).
- Technology stack: FastAPI (REST API), Celery (async tasks), PostgreSQL (primary store with column-level encryption), Redis (caching, session, Celery broker), MinIO (object storage), Keycloak (IAM).

## Terminology introduced

- **Envelope encryption** — a pattern where data is encrypted with a DEK (Data Encryption Key) and the DEK itself is protected by an asymmetric KMS key; live read/write paths bypass the KMS for performance.
- **Change-request-centric** — an architectural principle where every registry data mutation is gated on an approval workflow rather than applied directly.
- **Metadata-driven** — the registry's domain model, UI forms, and register structure are configured through metadata rather than bespoke code per register type.
- **Schema-driven UI** — forms in the staff portal are rendered from JSON schemas stored in register metadata, not from custom frontend code.
- **Ingestion pipeline** — the async workflow (Celery-based) responsible for loading data into the registry.
- **Outgestion pipeline** — the async workflow responsible for exporting or sharing registry data with partner systems.

## Cross-references

- Registry landing page (functional architecture diagram)
- Data model sub-page (`data-model.md`)
- Change management sub-page (`change-management.md`)
- Ingestion pipeline sub-page (`ingestion-pipeline.md`)
- Outgestion pipeline sub-page (`outgestion-pipeline.md`)
- Consent management sub-page (`consent-management.md`)
- Encryption at rest sub-page (`encryption-at-rest.md`)
- Partner APIs sub-page (`partner-apis.md`)
- Deduplication sub-page (`deduplication.md`)
- VC issuance sub-page (`vc-issuance.md`)
- Registrant authentication / OIDC widget sub-section
- UI engineering design sub-section
- Keycloak (IAM provider)
- MinIO (object storage)

## Notes for synthesis

- One content-ref link in the source is broken (`/broken/pages/nOAbiWS0autyWLUUyxO4`) — the corresponding design topic is unknown and cannot be inferred from this source alone.
- This page is an index/overview only; all substantive technical detail lives in the linked sub-pages. Entity and concept pages for the registry should draw from those sub-pages rather than this one.
- The functional architecture diagram is referenced as being on the Registry landing page but is not reproduced here; synthesis of an entity page should note this gap and pull from the landing page source.
