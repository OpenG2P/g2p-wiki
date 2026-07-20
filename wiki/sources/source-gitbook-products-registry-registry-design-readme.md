---
title: 'OpenG2P Registry: Technical Architecture and Design Overview'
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
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: high
source_hash: 6c8555de11aacaf482b4d519638e6d8c4a4b4d922eaf6b7933839e5b900cddc5
source_urls:
  - 'https://docs.openg2p.org/latest/products/registry/registry/design'
---
## Origin

GitBook page at `gitbook/products/registry/registry/design/README.md` — the top-level design index for the OpenG2P Registry platform.

## Summary

OpenG2P Registry is implemented as a set of FastAPI-based microservices backed by PostgreSQL, Redis, MinIO, and Keycloak, with Celery workers handling all asynchronous processing. The architecture is governed by five explicit design principles: metadata-driven configuration (domain-agnostic core), change-request-centric mutations (no direct writes), asynchronous processing (Celery for ingestion, outgestion, deduplication, computation), schema-driven UI (JSON schemas in register metadata render staff portal forms), and envelope encryption at rest (AES DEK protected by an asymmetric KMS key, with no runtime KMS calls on reads or writes). This page is an index document; the substantive detail lives in sub-pages covering the data model, change management, ingestion pipeline, outgestion pipeline, encryption, partner APIs, deduplication, VC issuance, registrant authentication (OIDC widget), and UI engineering design.

## Key claims

- The REST API layer is served by FastAPI for both staff-portal and partner-facing endpoints.
- Celery workers handle ingestion, outgestion, deduplication, and computation asynchronously, decoupling the API from heavy processing and enabling horizontal scale-out.
- PostgreSQL is the primary data store, with column-level encryption for sensitive fields.
- Redis serves as cache, session store, and Celery message broker.
- MinIO provides object storage for documents, attachments, and raw ingestion payloads.
- Keycloak manages identity and access for staff users, partner systems, and registrant authentication.
- The core platform is domain-agnostic: register structure, sections, tabs, and UI forms are driven by metadata configuration, not hard-coded logic.
- Every mutation to registry data flows through an approval workflow (change-request-centric); no record is created or modified without a corresponding change request.
- Encryption uses an envelope scheme: AES DEK per sensitive column, DEK protected by an asymmetric KMS key; runtime reads and writes never call the KMS, avoiding latency overhead.
- JSON schemas stored in register metadata drive form rendering in the staff portal, eliminating per-register frontend code.

## Terminology introduced

- **Metadata-driven** — registry structure (sections, tabs, UI forms) configured via metadata rather than code.
- **Change-request-centric** — architectural pattern where all data mutations are mediated by an approval workflow change request.
- **Envelope encryption** — encryption scheme where a DEK encrypts the data and an asymmetric KMS key encrypts the DEK; runtime operations use only the DEK.
- **DEK (Data Encryption Key)** — per-column symmetric key used for AES encryption of sensitive fields.
- **Ingestion pipeline** — asynchronous Celery-based pipeline for importing data into the registry.
- **Outgestion pipeline** — asynchronous Celery-based pipeline for exporting data from the registry.

## Cross-references

- Registry data model (sub-page: `data-model.md`)
- Change management design (sub-page: `change-management.md`)
- Ingestion pipeline design (sub-page: `ingestion-pipeline.md`)
- Outgestion pipeline design (sub-page: `outgestion-pipeline.md`)
- Consent Management architecture and registry integration (cross-product sub-pages)
- Encryption at rest design (sub-page: `encryption-at-rest.md`)
- Partner APIs design (sub-page: `partner-apis.md`)
- Deduplication design (sub-page: `deduplication.md`)
- VC issuance design (sub-page: `vc-issuance.md`)
- Registrant authentication OIDC widget (sub-page directory)
- UI engineering design (sub-page directory)
- Keycloak (identity and access management dependency)
- MinIO (object storage dependency)

## Notes for synthesis

- This is an index/overview page; it states the principles and technology stack but delegates all detail to sub-pages. Entity synthesis for the Registry platform should draw on those sub-pages rather than this one for specifics.
- There is one broken GitBook link (`/broken/pages/nOAbiWS0autyWLUUyxO4`) in the original; the referenced sub-page's topic is unknown — flag as a gap when synthesising the Registry entity.
- The five design principles (metadata-driven, change-request-centric, asynchronous processing, schema-driven UI, envelope encryption) are load-bearing architectural commitments that should be reflected in the Registry entity page's Rationale section.
