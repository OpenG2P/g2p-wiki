---
title: Registry Design Overview (GitBook)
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
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: high
source_hash: 216dda79c187ce5b472b00064e8e2b8ee0859c46ec6fff172384483827998aa6
source_urls:
  - 'https://docs.openg2p.org/products/registry/registry/design'
---
## Origin

GitBook documentation page at `gitbook/products/registry/registry/design/README.md`, serving as the top-level index for the OpenG2P Registry technical architecture and design section.

## Summary

This page introduces the technical architecture of OpenG2P Registry and links to all detailed design sub-pages. The registry is built as a set of FastAPI-based microservices backed by PostgreSQL, with Celery workers for asynchronous processing, Redis for caching and message brokering, MinIO for object storage, and Keycloak for identity management. Five key design principles govern the platform: metadata-driven configuration, change-request-centric mutations, asynchronous processing, schema-driven UI rendering, and envelope encryption for sensitive data at rest. The page acts as a navigation hub pointing to sub-pages covering data model, ingestion, outgestion, deduplication, encryption, partner APIs, change management, VC issuance, consent management integration, and more.

## Key claims

- OpenG2P Registry is composed of FastAPI microservices communicating through internal APIs and asynchronous task queues.
- PostgreSQL is the primary data store; sensitive fields use column-level encryption.
- Redis serves dual roles: caching/session management and Celery message broker.
- MinIO stores documents, attachments, and raw ingestion payloads.
- Keycloak manages identity and access for staff users, partner systems, and registrant authentication.
- Every mutation to registry data flows through an approval workflow (change-request-centric); no record is created or modified without a corresponding change request.
- Register structure, sections, tabs, and UI forms are driven by metadata configuration, making the core platform domain-agnostic.
- Celery workers handle ingestion, outgestion, deduplication, and computation tasks asynchronously to decouple the API layer from heavy processing and enable horizontal scale-out.
- UI forms in the staff portal are rendered from JSON schemas stored in register metadata, eliminating per-register frontend code.
- Sensitive columns use envelope encryption: AES with a Data Encryption Key (DEK) protected by an asymmetric KMS key; read/write operations do not call the KMS directly, avoiding latency overhead.

## Terminology introduced

- **Change request** — the mandatory workflow artefact that wraps every mutation to registry data; no direct writes bypass it.
- **Register** — a configured instance of the registry structure (sections, tabs, forms) driven by metadata.
- **DEK (Data Encryption Key)** — the per-column AES key used for encrypting sensitive fields at rest.
- **Envelope encryption** — the two-tier encryption scheme where the DEK is itself encrypted by an asymmetric KMS key.
- **Celery workers** — asynchronous task processors handling ingestion, outgestion, deduplication, and computation in the registry.
- **Outgestion** — the process of exporting or pushing data out of the registry (complementary to ingestion).

## Cross-references

- FastAPI (REST API layer for staff-portal and partner-facing endpoints)
- Celery (asynchronous task queue)
- PostgreSQL (primary data store)
- Redis (caching, session management, Celery broker)
- MinIO (object storage)
- Keycloak (IAM for staff, partners, registrants)
- Consent Management module (referenced via sub-pages for architecture and registry integration)
- Registry data model (sub-page: data-model.md)
- Ingestion pipeline (sub-page: ingestion-pipeline.md)
- Outgestion pipeline (sub-page: outgestion-pipeline.md)
- Change management (sub-page: change-management.md)
- Deduplication (sub-page: deduplication.md)
- Encryption at rest (sub-page: encryption-at-rest.md)
- Partner APIs (sub-page: partner-apis.md)
- VC issuance (sub-page: vc-issuance.md)
- Score computation framework (sub-page: score-computation-framework.md)
- Registrant authentication OIDC widget (sub-page directory)
- Activity register (sub-page: activity-register.md)
- Verification and correction (sub-page: verification-and-correction.md)
- UI engineering design (sub-page directory)

## Notes for synthesis

- This page is a navigation hub only; all substantive design content lives in the referenced sub-pages. Entity synthesis for the registry should weight sub-pages heavily and treat this page as an index and principles summary.
- The five design principles (metadata-driven, change-request-centric, asynchronous processing, schema-driven UI, envelope encryption) are authoritative architectural decisions that should be surfaced in the entity page rationale section.
- The claim that read/write operations "never call the KMS" is a noteworthy performance-oriented design choice — worth flagging in the encryption-at-rest entity or concept page.
- Outgestion is named as a first-class operation alongside ingestion; both run via Celery. Any entity page covering data flows should represent both directions.
- The page references consent management sub-pages (`consent-management/design/architecture.md` and `consent-management/design/registry-integration.md`), indicating a cross-module integration that warrants a dedicated cross-reference or comparison page once those sources are ingested.
