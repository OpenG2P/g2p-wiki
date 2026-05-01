---
title: Registry Design Overview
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
created: 2026-05-01T00:00:00.000Z
updated: 2026-05-01T00:00:00.000Z
confidence: high
source_hash: ace83ec4021261476590c4fed643c19a65080064cb2f68589aa71817c2dbbc32
---
## Origin

GitBook page at `gitbook/products/registry/registry/design/README.md`, the top-level design section for the OpenG2P Registry product.

## Summary

This source is the architectural overview for OpenG2P Registry, describing its principal technology stack and five key design principles. The registry is built as FastAPI-based microservices using Celery for async processing, PostgreSQL with column-level encryption for storage, Redis for caching and message brokering, MinIO for object storage, and Keycloak for identity management. The platform is explicitly metadata-driven and domain-agnostic, meaning register structure, forms, and UI are all configured through metadata rather than hard-coded per deployment. Every data mutation passes through a change-request approval workflow. The page serves as an index into detailed sub-pages covering data model, change management, ingestion, outgestion, consent management, encryption at rest, partner APIs, deduplication, VC issuance, registrant authentication, and UI engineering design.

## Key claims

- OpenG2P Registry is composed of FastAPI-based microservices communicating via internal APIs and asynchronous task queues.
- Celery workers handle ingestion, outgestion, deduplication, and computation tasks asynchronously.
- PostgreSQL is the primary data store with column-level encryption for sensitive fields.
- Redis serves dual roles: caching/session management and Celery message broker.
- MinIO provides object storage for documents, attachments, and raw ingestion payloads.
- Keycloak manages identity and access for staff users, partner systems, and registrant authentication.
- The platform is metadata-driven: register structure, sections, tabs, and UI forms are driven by metadata configuration, not hard-coded logic.
- Every mutation to registry data flows through an approval workflow (change-request-centric); no record is created or modified without a corresponding change request.
- JSON schemas stored in register metadata drive form rendering in the staff portal, eliminating per-register frontend code.
- Sensitive columns use envelope encryption: AES with a Data Encryption Key (DEK) protected by an asymmetric KMS key; read/write operations do not call the KMS directly to avoid latency overhead.

## Terminology introduced

- **Change request** — the mandatory approval workflow artefact wrapping every registry data mutation.
- **DEK (Data Encryption Key)** — the AES key used to encrypt sensitive columns, itself encrypted by an asymmetric KMS key (envelope encryption pattern).
- **Ingestion pipeline** — the async Celery-driven process for importing data into the registry.
- **Outgestion pipeline** — the async Celery-driven process for exporting data from the registry.
- **Register** — a domain-specific configuration of the platform (structure, sections, tabs, forms) driven by metadata.
- **Schema-driven UI** — the pattern where JSON schemas in register metadata control form rendering rather than bespoke frontend code.

## Cross-references

- FastAPI (REST API layer)
- Celery (async task processing)
- PostgreSQL (primary data store)
- Redis (cache, session store, message broker)
- MinIO (object storage)
- Keycloak (identity and access management)
- OpenG2P Registry data model (sub-page: data-model.md)
- OpenG2P Registry change management (sub-page: change-management.md)
- OpenG2P Registry ingestion pipeline (sub-page: ingestion-pipeline.md)
- OpenG2P Registry outgestion pipeline (sub-page: outgestion-pipeline.md)
- OpenG2P Registry consent management (sub-page: consent-management.md)
- OpenG2P Registry encryption at rest (sub-page: encryption-at-rest.md)
- OpenG2P Registry partner APIs (sub-page: partner-apis.md)
- OpenG2P Registry deduplication (sub-page: deduplication.md)
- OpenG2P Registry VC issuance (sub-page: vc-issuance.md)
- OpenG2P Registry registrant authentication / OIDC widget (sub-page: registrant-authentication-oidc-widget/)
- OpenG2P Registry UI engineering design (sub-page: ui-engineering-design/)

## Notes for synthesis

- This page is an index/overview; the substantive design content lives in the referenced sub-pages. Entity pages for the Registry should defer to those sub-pages for detailed claims rather than relying solely on this summary.
- One sub-page link is a broken GitBook reference (`/broken/pages/nOAbiWS0autyWLUUyxO4`); the corresponding topic is unknown from this source alone.
- The claim that "read and write operations never call the KMS" is a performance design decision worth highlighting in an encryption-at-rest concept page.
