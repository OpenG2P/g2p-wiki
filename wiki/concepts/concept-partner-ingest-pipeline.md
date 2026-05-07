---
title: Partner Data Ingestion Pipeline
type: concept
slug: concept-partner-ingest-pipeline
sources:
  - raw/repos/openg2p-registry-gen2-core/README.md
  - raw/repos/openg2p-registry-gen2-apis/README.md
  - >-
    raw/repos/openg2p-registry-gen2-apis/openg2p-registry-partner-api/src/openg2p_registry_partner_api/ingestion/controllers/g2p_ingest_controller.py
  - raw/repos/openg2p-registry-gen2-standards/README.md
related:
  - concept-registry-gen2-architecture
  - concept-interoperability
  - entity-openg2p-registry-gen2-core
  - entity-openg2p-registry-gen2-apis
  - entity-openg2p-registry-gen2-celery
  - entity-openg2p-registry-gen2-standards
  - entity-openg2p-registry-gen2-staff-portal-ui
tags:
  - partner-ingest
  - pipeline
  - data-ingestion
  - celery
  - async
  - dci
  - classification
  - enrichment
  - template
created: 2026-05-07T00:00:00.000Z
updated: 2026-05-07T00:00:00.000Z
confidence: high
source_urls:
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-core/blob/825743f3e915676030502ecfd7082f0f34ca83f6/README.md
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-apis/blob/cab0a3af4061d5223bb42795706ccad7856b095b/README.md
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-apis/blob/cab0a3af4061d5223bb42795706ccad7856b095b/openg2p-registry-partner-api/src/openg2p_registry_partner_api/ingestion/controllers/g2p_ingest_controller.py
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-standards/blob/61df448e32ee2d63f8b16fd3fcaefd135ffce90e/README.md
---
## Definition

The partner ingest pipeline is the asynchronous pathway by which external data providers — government databases, partner organisations, field survey tools — push beneficiary data into the OpenG2P Registry. Data arrives at the Partner API as a single `POST /partner/ingest_data` call that is write-and-forget: the payload is validated against a signature pattern, written to a staging table (`IncomingRawData`), and an HTTP response is returned immediately. Two sequential Celery-based stages then process the record asynchronously: Stage 1 classifies the record (resolving which register and operation it targets, writing to `IncomingClassifiedData`); Stage 2 enriches and transforms it using a Jinja template, then calls the Changerequest Controller to persist the record into the live registry. A separate DCI-protocol endpoint enables external systems to query the registry using a standardised envelope. New data models and partner payload shapes are onboarded by configuration, not code.

## Where it appears

- [[entity-openg2p-registry-gen2-core]] — staging pipeline tables (`IncomingRawData`, `IncomingClassifiedData`, `IncomingEnrichedDataPayload`); `IncomingModelSignaturePatterns` and `IncomingModelSemanticPatterns` lookup tables; `IncomingPayloadEnricher` and `IncomingTemplate` configuration tables; two `PENDING → PROCESSED` state machines
- [[entity-openg2p-registry-gen2-apis]] — `POST /partner/ingest_data` entry point dispatching on `?data_model=` query param; `POST /dci/registry/sync/search` DCI sync-search envelope
- [[entity-openg2p-registry-gen2-celery]] — Celery Beat (two Beat Services picking up PENDING records per stage) + Worker pool executing classification, enrichment, and transformation
- [[entity-openg2p-registry-gen2-standards]] — Jinja template library providing the templates consumed by Stage 2 transformation
- [[entity-openg2p-registry-gen2-staff-portal-ui]] — staff can trigger partner imports from the portal UI; `PARTNER_INGEST_URL` wired to `?data_model=dcivc` by default
- [[source-gitbook-blogs-dynamic-registry-a-foundation-for-effective-g2p-delivery]] — conceptual framing: partner ingest as a live, change-managed feed (not batch overwrite); registry as a change-audited system

## Variants and decisions

- **`data_model` as dispatch key**: A single endpoint serves all partner payload shapes. The `?data_model=` query parameter selects the classification, enrichment, and template pipeline. This centralises routing and avoids proliferating partner-specific endpoints; adding a new partner requires only new configuration rows in `IncomingModelSignaturePatterns`, `IncomingModelSemanticPatterns`, and `IncomingTemplate`.
- **Two-stage async pipeline**: Stage 1 (classification) and Stage 2 (enrichment + transform) run independently, each driven by its own Beat Service. They can be scaled, throttled, or paused independently without affecting the other stage or the Partner API web tier.
- **Enrichment is optional**: If no `IncomingPayloadEnricher` row exists for a `(data_model, register, operation)` triple, Stage 2 uses the raw payload directly. Enrichment is a configuration opt-in, not a mandatory step.
- **Template-driven final transformation**: `IncomingTemplate` rows contain Jinja templates that map the enriched payload to OpenG2P's internal schema before the Changerequest Controller write. New data models can be onboarded without deploying code — only a new template row is needed.
- **DCI sync-search as separate concern**: `POST /dci/registry/sync/search` is a query interface, not an ingest pathway. It follows the DCI envelope schema (`DciSearchRequestEnvelope`/`DciSearchResponseEnvelope`) and is independent of the ingest pipeline's state machines.

## Related concepts

- [[concept-registry-gen2-architecture]] — pipeline in the broader Registry architecture context
- [[concept-interoperability]] — DCI protocol and G2P Connect standards used at the ingest and query surfaces
- [[entity-openg2p-registry-gen2-standards]] — the Jinja template library providing interoperability format compliance at the transform step
