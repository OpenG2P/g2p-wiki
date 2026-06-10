---
title: 'OpenG2P Registry: Design Overview'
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
  - encryption
  - metadata-driven
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 48056abbadd76e97c7485c56fc57471f8668daa6f098263a11b15729040fb0b5
source_urls:
  - 'https://docs.openg2p.org/latest/products/registry/registry/design'
---
## Origin

GitBook page at `gitbook/products/registry/registry/design/README.md` — the top-level design section index for OpenG2P Registry, covering technical architecture and linking to sub-pages on individual design topics.

## Summary

OpenG2P Registry is built as a set of FastAPI-based microservices backed by PostgreSQL (with column-level encryption), Redis, MinIO, and Keycloak, with Celery workers handling all asynchronous processing. The architecture is governed by five named design principles: metadata-driven configuration (domain-agnostic core), change-request-centric mutation (no record changes without an approval workflow), asynchronous processing via Celery, schema-driven UI (JSON schemas in register metadata drive staff-portal forms), and envelope encryption at rest (AES DEK protected by an asymmetric KMS key, with KMS never called at read/write time). The page serves as an index, pointing to sub-pages on data model, change management, ingestion, outgestion, encryption, partner APIs, deduplication, VC issuance, registrant authentication (OIDC widget), and UI engineering design.

## Key claims

- The registry API layer is built on FastAPI, serving both staff-portal and partner-facing endpoints.
- Celery workers handle ingestion, outgestion, deduplication, and computation tasks asynchronously.
- PostgreSQL is the primary data store with column-level encryption for sensitive fields.
- Redis serves as cache, session store, and Celery message broker.
- MinIO provides object storage for documents, attachments, and raw ingestion payloads.
- Keycloak handles identity and access management for staff users, partner systems, and registrant authentication.
- The core platform is domain-agnostic: register structure, sections, tabs, and UI forms are driven by metadata configuration, not hard-coded logic.
- Every mutation to registry data flows through a change-request approval workflow — no record is created or modified without a corresponding change request.
- Envelope encryption uses AES with a DEK protected by an asymmetric KMS key; read and write operations never call the KMS, avoiding latency overhead.
- JSON schemas stored in register metadata drive form rendering in the staff portal, eliminating per-register frontend code.

## Terminology introduced

- **Change-request-centric** — architectural pattern where every data mutation requires a corresponding change request through an approval workflow.
- **Envelope encryption** — encryption scheme where a Data Encryption Key (DEK) encrypts sensitive columns and is itself protected by an asymmetric KMS key; the KMS is invoked only at DEK wrap/unwrap time, not at every read/write.
- **Metadata-driven** — design principle where register structure, sections, tabs, and UI forms are configured via metadata rather than code.
- **Schema-driven UI** — JSON schemas in register metadata drive staff-portal form rendering without per-register frontend code.

## Cross-references

- OpenG2P Registry (staff portal and partner-facing APIs)
- Celery (asynchronous task processing)
- Keycloak (IAM for staff, partner systems, registrant authentication)
- MinIO (object storage)
- Redis (caching, session management, Celery broker)
- PostgreSQL (primary data store)
- Consent management (platform service, referenced as a design sub-topic)
- Partner APIs (design sub-page)
- VC issuance (design sub-page)
- Registrant authentication / OIDC widget (design sub-page)

## Notes for synthesis

- This page is an index; the substance is in the linked sub-pages (data-model.md, change-management.md, ingestion-pipeline.md, outgestion-pipeline.md, encryption-at-rest.md, partner-apis.md, deduplication.md, vc-issuance.md, registrant-authentication-oidc-widget/, ui-engineering-design/). Each sub-page should be synthesised separately.
- One broken GitBook link is present (`/broken/pages/nOAbiWS0autyWLUUyxO4`) — the corresponding design topic is unknown and may represent a gap.
- The five design principles (metadata-driven, change-request-centric, asynchronous processing, schema-driven UI, envelope encryption) are the most citable claims from this page and should be carried forward into the entity page for Registry Gen2 Core.
