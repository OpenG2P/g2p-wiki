---
title: Registry Design Overview
type: source
slug: source-gitbook-products-registry-registry-design-readme
sources:
  - gitbook/products/registry/registry/design/README.md
related:
  - concept-consent-management
  - concept-openg2p-stack
  - entity-registry-platform
tags:
  - registry
  - architecture
  - design
  - fastapi
  - celery
  - postgresql
  - encryption
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: bab3c5ecbd93daf25ed0e1822c8fe4abb44d6e86d0dd749351ab99d0975de210
source_urls:
  - 'https://docs.openg2p.org/latest/products/registry/registry/design'
---
## Origin

GitBook page at `gitbook/products/registry/registry/design/README.md` — the top-level design section of the OpenG2P Registry documentation.

## Summary

This source is an architectural overview of the OpenG2P Registry platform, describing its principal technology stack and five key design principles. The registry is built as a set of FastAPI-based microservices backed by PostgreSQL, Redis, MinIO, and Keycloak, with Celery workers handling all asynchronous processing. The platform is explicitly domain-agnostic: register structure and UI forms are driven by metadata configuration rather than hard-coded logic. Every mutation to registry data flows through a change-request approval workflow. Sensitive fields are encrypted at rest using envelope encryption (AES DEK protected by an asymmetric KMS key), with KMS calls avoided at read/write time to eliminate latency overhead.

## Key claims

- The registry is composed of FastAPI-based microservices serving both staff-portal and partner-facing REST API endpoints.
- Celery workers handle ingestion, outgestion, deduplication, and computation tasks asynchronously, decoupling the API layer from heavy processing.
- PostgreSQL is the primary data store with column-level encryption for sensitive fields.
- Redis serves as cache, session store, and Celery message broker.
- MinIO provides object storage for documents, attachments, and raw ingestion payloads.
- Keycloak handles identity and access management for staff users, partner systems, and registrant authentication.
- The platform is metadata-driven: register structure, sections, tabs, and UI forms are driven by metadata configuration, not hard-coded logic.
- Every registry data mutation flows through a change-request approval workflow; no record is created or modified without a corresponding change request.
- JSON schemas stored in register metadata drive staff portal form rendering, eliminating per-register frontend code.
- Envelope encryption uses AES with a DEK protected by an asymmetric KMS key; KMS is not called during read/write operations to avoid latency overhead.

## Terminology introduced

- **Change-request-centric** — design principle that every registry data mutation must flow through an approval workflow via a change request record.
- **Envelope encryption** — encryption scheme where a Data Encryption Key (DEK) encrypts the sensitive column data, and the DEK itself is protected by an asymmetric KMS key.
- **Metadata-driven** — design principle where register structure, sections, UI tabs, and forms are configured via metadata rather than coded per-register.
- **Schema-driven UI** — JSON schemas in register metadata drive staff portal form rendering without per-register frontend code.

## Cross-references

- OpenG2P Registry (the platform being described)
- Staff Portal (consumer of the REST API layer and schema-driven UI)
- Consent Management (referenced as a related design topic via cross-link to `consent-management/design/architecture.md`)
- Keycloak (external IdP integrated for authentication and access management)
- MinIO (external object storage)
- Redis (external cache and message broker)
- PostgreSQL (external primary data store)
- Celery (asynchronous task queue framework)
- FastAPI (REST API framework)

## Notes for synthesis

- The source is a section index page; the substantive detail lives in sub-pages (data-model.md, change-management.md, ingestion-pipeline.md, outgestion-pipeline.md, encryption-at-rest.md, partner-apis.md, deduplication.md, vc-issuance.md, registrant-authentication-oidc-widget/, ui-engineering-design/). Entity synthesis should prioritise those sub-pages for depth.
- One broken GitBook link is present (`/broken/pages/nOAbiWS0autyWLUUyxO4`) — the corresponding design topic is unknown and may represent a deleted or unpublished page.
- The functional architecture diagram is referenced as existing on the Registry landing page (`../`) but is not reproduced here; synthesis cannot derive topology from this source alone.
