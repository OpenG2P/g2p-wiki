---
title: 'Registry Design: Architecture Overview'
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
created: 2026-05-08T00:00:00.000Z
updated: 2026-05-08T00:00:00.000Z
confidence: high
source_hash: 48056abbadd76e97c7485c56fc57471f8668daa6f098263a11b15729040fb0b5
source_urls:
  - 'https://docs.openg2p.org/latest/products/registry/registry/design'
---
## Origin

GitBook page at `gitbook/products/registry/registry/design/README.md` — the index page for the Registry's technical design section.

## Summary

This page introduces the technical architecture of OpenG2P Registry, which is built as a set of FastAPI-based microservices. The principal runtime components are FastAPI (REST API layer), Celery workers (async processing), PostgreSQL (primary store with column-level encryption), Redis (cache, session, and Celery broker), MinIO (object storage), and Keycloak (identity and access management). Five key design principles govern the platform: metadata-driven configuration, change-request-centric mutation, asynchronous processing via Celery, schema-driven UI rendering from JSON schemas, and envelope encryption using AES+DEK protected by an asymmetric KMS key. The page serves as an index to sub-pages covering individual design topics including data model, change management, ingestion/outgestion pipelines, encryption at rest, partner APIs, deduplication, VC issuance, registrant authentication (OIDC widget), and UI engineering design.

## Key claims

- OpenG2P Registry is implemented as FastAPI-based microservices.
- All asynchronous processing (ingestion, outgestion, deduplication, computation) is handled by Celery workers.
- PostgreSQL is the primary data store; sensitive fields use column-level encryption.
- Redis serves as cache, session store, and Celery message broker.
- MinIO provides object storage for documents, attachments, and raw ingestion payloads.
- Keycloak handles identity and access management for staff users, partner systems, and registrant authentication.
- The platform is domain-agnostic: register structure, sections, tabs, and UI forms are all driven by metadata configuration, not hard-coded logic.
- Every mutation to registry data flows through an approval workflow via a change request; no record is created or modified without one.
- UI forms in the staff portal are rendered from JSON schemas stored in register metadata, requiring no per-register frontend code.
- Envelope encryption uses AES with a Data Encryption Key (DEK) protected by an asymmetric KMS key; read/write operations never call the KMS directly, avoiding latency overhead.

## Terminology introduced

- **Change-request-centric** — design principle that every data mutation requires a corresponding change request and approval workflow.
- **Metadata-driven** — the platform's register structure, tabs, sections, and forms are configured via metadata rather than hard-coded.
- **Schema-driven UI** — UI forms rendered from JSON schemas stored in register metadata, eliminating per-register frontend code.
- **Envelope encryption** — encryption pattern where sensitive columns are encrypted with a DEK, which is itself protected by an asymmetric KMS key; KMS is not called on every read/write.
- **DEK (Data Encryption Key)** — the symmetric AES key used to encrypt sensitive column data; protected at rest by a KMS key.

## Cross-references

- FastAPI (REST framework)
- Celery (async task queue)
- PostgreSQL (primary data store)
- Redis (cache, session, message broker)
- MinIO (object storage)
- Keycloak (identity and access management)
- OpenG2P Registry staff portal
- OpenG2P Registry partner APIs
- Consent management design (platform-level service, referenced as a design sub-topic)

## Notes for synthesis

- The page contains a broken GitBook content-ref (`/broken/pages/nOAbiWS0autyWLUUyxO4`) indicating one design sub-topic is missing or was removed.
- The functional architecture diagram is said to be on the "Registry landing page" but is not embedded here; synthesis of an entity page should note the diagram exists without claiming its details.
- This page is an index; the substantive detail lives in the linked sub-pages (data-model.md, change-management.md, ingestion-pipeline.md, outgestion-pipeline.md, encryption-at-rest.md, partner-apis.md, deduplication.md, vc-issuance.md, registrant-authentication-oidc-widget/, ui-engineering-design/). Entity synthesis should treat those sub-pages as primary sources for their respective topics.
