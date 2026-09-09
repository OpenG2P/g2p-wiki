---
title: 'Registry Design: Technical Architecture Overview'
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
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: 1d979f6bdd86ca9b853ede3db5cdd2cab2f02f836215b48c3e449067af110ac1
source_urls:
  - 'https://docs.openg2p.org/latest/products/registry/registry/design'
---
## Origin

GitBook page at `gitbook/products/registry/registry/design/README.md`, the index page for the OpenG2P Registry technical design section.

## Summary

This page introduces the technical architecture and design principles of the OpenG2P Registry platform. The registry is built as a set of FastAPI-based microservices with Celery workers for asynchronous processing, PostgreSQL as the primary data store, Redis for caching and brokering, MinIO for object storage, and Keycloak for identity and access management. Five core design principles govern the platform: metadata-driven configuration (domain-agnostic core), change-request-centric mutations (all data changes flow through an approval workflow), asynchronous processing via Celery, schema-driven UI rendering from JSON metadata, and envelope encryption for sensitive fields using AES with a DEK protected by an asymmetric KMS key. The page serves as a navigation hub pointing to sub-pages covering data model, change management, file attachments, ingestion/outgestion pipelines, version history, encryption at rest, partner APIs, deduplication, VC issuance, registrant authentication (OIDC widget), and UI engineering design.

## Key claims

- OpenG2P Registry is implemented as FastAPI-based microservices.
- Celery workers handle all asynchronous tasks: ingestion, outgestion, deduplication, and computation.
- PostgreSQL is the primary data store with column-level encryption for sensitive fields.
- Redis serves dual duty as cache/session store and Celery message broker.
- MinIO is used for object storage of documents, attachments, and raw ingestion payloads.
- Keycloak manages identity and access for staff users, partner systems, and registrant authentication.
- The platform is metadata-driven: register structure, sections, tabs, and UI forms are configured rather than hard-coded.
- Every mutation to registry data flows through an approval workflow (change-request-centric design); no record is created or modified without a corresponding change request.
- Sensitive columns use envelope encryption: AES encryption with a DEK that is itself protected by an asymmetric KMS key; read/write operations do not call the KMS directly, avoiding latency overhead.
- JSON schemas stored in register metadata drive staff-portal form rendering, eliminating per-register frontend code.

## Terminology introduced

- **Metadata-driven** — the core platform is domain-agnostic; register structure and UI forms are driven by metadata configuration.
- **Change-request-centric** — the design pattern where every data mutation requires a corresponding change request and approval workflow.
- **Envelope encryption** — the encryption scheme used for sensitive columns: AES encryption of data with a DEK, which is itself encrypted by an asymmetric KMS key.
- **DEK (Data Encryption Key)** — the per-column or per-record symmetric key used for AES encryption of sensitive data, protected by a KMS key.
- **Staff portal** — the internal web interface for registry staff, whose forms are rendered from JSON schemas.
- **Partner-facing endpoints** — API surface exposed to external partner systems distinct from the staff-portal endpoints.

## Cross-references

- FastAPI — the REST API framework used for both staff-portal and partner-facing endpoints.
- Celery — asynchronous task queue for ingestion, outgestion, deduplication, and computation.
- PostgreSQL — primary data store.
- Redis — caching, session management, and Celery message broker.
- MinIO — object storage for documents and ingestion payloads.
- Keycloak — IAM for staff users, partner systems, and registrant authentication.
- Consent Management — referenced via sub-pages covering architecture and registry integration.
- Registry data model, change management, ingestion pipeline, outgestion pipeline, encryption at rest, partner APIs, deduplication, VC issuance, registrant authentication (OIDC widget), and UI engineering design — all covered in sibling sub-pages under this design section.

## Notes for synthesis

- This page is a navigation index; the substantive design detail lives in the sub-pages (data-model.md, change-management.md, ingestion-pipeline.md, etc.). Entity synthesis for the Registry should draw heavily from those sub-pages rather than this overview.
- One broken GitBook link is present (`/broken/pages/nOAbiWS0autyWLUUyxO4`), indicating a referenced sub-page that no longer exists — worth flagging as a potential documentation gap.
- The envelope encryption description is unusually precise (DEK + asymmetric KMS, no KMS call at read/write time) and is a strong design rationale claim suitable for the entity-level Rationale section.
