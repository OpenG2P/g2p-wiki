---
title: OpenG2P Registry Gen 2 APIs
type: entity
slug: entity-openg2p-registry-gen2-apis
commit_sha: cab0a3af4061d5223bb42795706ccad7856b095b
sources:
  - raw/repos/openg2p-registry-gen2-apis/README.md
  - raw/repos/openg2p-registry-gen2-apis/docs/openapi/openapi-partner.json
  - raw/repos/openg2p-registry-gen2-apis/docs/openapi/openapi-staff-portal.json
  - >-
    raw/repos/openg2p-registry-gen2-apis/openg2p-registry-bene-portal-api/src/openg2p_registry_bene_portal_api/controllers/__init__.py
  - >-
    raw/repos/openg2p-registry-gen2-apis/openg2p-registry-bene-portal-api/src/openg2p_registry_bene_portal_api/controllers/register_controller.py
  - >-
    raw/repos/openg2p-registry-gen2-apis/openg2p-registry-bene-portal-api/src/openg2p_registry_bene_portal_api/controllers/application_controller.py
  - >-
    raw/repos/openg2p-registry-gen2-apis/openg2p-registry-partner-api/src/openg2p_registry_partner_api/ingestion/controllers/__init__.py
  - >-
    raw/repos/openg2p-registry-gen2-apis/openg2p-registry-partner-api/src/openg2p_registry_partner_api/ingestion/controllers/g2p_ingest_controller.py
  - >-
    raw/repos/openg2p-registry-gen2-apis/openg2p-registry-staff-portal-api/src/openg2p_registry_staff_portal_api/controllers/__init__.py
  - >-
    raw/repos/openg2p-registry-gen2-apis/openg2p-registry-staff-portal-api/src/openg2p_registry_staff_portal_api/controllers/g2p_attribute_controller.py
  - >-
    raw/repos/openg2p-registry-gen2-apis/openg2p-registry-staff-portal-api/src/openg2p_registry_staff_portal_api/controllers/g2p_change_request_core_controller.py
  - >-
    raw/repos/openg2p-registry-gen2-apis/openg2p-registry-staff-portal-api/src/openg2p_registry_staff_portal_api/controllers/g2p_completion_score_controller.py
  - >-
    raw/repos/openg2p-registry-gen2-apis/openg2p-registry-staff-portal-api/src/openg2p_registry_staff_portal_api/controllers/g2p_data_model_controller.py
  - >-
    raw/repos/openg2p-registry-gen2-apis/openg2p-registry-staff-portal-api/src/openg2p_registry_staff_portal_api/controllers/g2p_document_controller.py
  - >-
    raw/repos/openg2p-registry-gen2-apis/openg2p-registry-staff-portal-api/src/openg2p_registry_staff_portal_api/controllers/g2p_ingestion_configuration_controller.py
  - >-
    raw/repos/openg2p-registry-gen2-apis/openg2p-registry-staff-portal-api/src/openg2p_registry_staff_portal_api/controllers/g2p_ingestion_data_controller.py
  - >-
    raw/repos/openg2p-registry-gen2-apis/openg2p-registry-staff-portal-api/src/openg2p_registry_staff_portal_api/controllers/g2p_intake_form_data_controller.py
related: []
tags:
  - registry
  - gen2
  - api
  - partner
  - staff-portal
  - beneficiary-portal
  - dci
  - ingestion
  - fastapi
created: 2026-05-05T00:00:00.000Z
updated: 2026-05-05T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-apis/blob/cab0a3af4061d5223bb42795706ccad7856b095b/README.md
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-apis/blob/cab0a3af4061d5223bb42795706ccad7856b095b/docs/openapi/openapi-partner.json
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-apis/blob/cab0a3af4061d5223bb42795706ccad7856b095b/docs/openapi/openapi-staff-portal.json
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-apis/blob/cab0a3af4061d5223bb42795706ccad7856b095b/openg2p-registry-bene-portal-api/src/openg2p_registry_bene_portal_api/controllers/__init__.py
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-apis/blob/cab0a3af4061d5223bb42795706ccad7856b095b/openg2p-registry-bene-portal-api/src/openg2p_registry_bene_portal_api/controllers/register_controller.py
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-apis/blob/cab0a3af4061d5223bb42795706ccad7856b095b/openg2p-registry-bene-portal-api/src/openg2p_registry_bene_portal_api/controllers/application_controller.py
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-apis/blob/cab0a3af4061d5223bb42795706ccad7856b095b/openg2p-registry-partner-api/src/openg2p_registry_partner_api/ingestion/controllers/__init__.py
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-apis/blob/cab0a3af4061d5223bb42795706ccad7856b095b/openg2p-registry-partner-api/src/openg2p_registry_partner_api/ingestion/controllers/g2p_ingest_controller.py
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-apis/blob/cab0a3af4061d5223bb42795706ccad7856b095b/openg2p-registry-staff-portal-api/src/openg2p_registry_staff_portal_api/controllers/__init__.py
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-apis/blob/cab0a3af4061d5223bb42795706ccad7856b095b/openg2p-registry-staff-portal-api/src/openg2p_registry_staff_portal_api/controllers/g2p_attribute_controller.py
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-apis/blob/cab0a3af4061d5223bb42795706ccad7856b095b/openg2p-registry-staff-portal-api/src/openg2p_registry_staff_portal_api/controllers/g2p_change_request_core_controller.py
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-apis/blob/cab0a3af4061d5223bb42795706ccad7856b095b/openg2p-registry-staff-portal-api/src/openg2p_registry_staff_portal_api/controllers/g2p_completion_score_controller.py
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-apis/blob/cab0a3af4061d5223bb42795706ccad7856b095b/openg2p-registry-staff-portal-api/src/openg2p_registry_staff_portal_api/controllers/g2p_data_model_controller.py
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-apis/blob/cab0a3af4061d5223bb42795706ccad7856b095b/openg2p-registry-staff-portal-api/src/openg2p_registry_staff_portal_api/controllers/g2p_document_controller.py
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-apis/blob/cab0a3af4061d5223bb42795706ccad7856b095b/openg2p-registry-staff-portal-api/src/openg2p_registry_staff_portal_api/controllers/g2p_ingestion_configuration_controller.py
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-apis/blob/cab0a3af4061d5223bb42795706ccad7856b095b/openg2p-registry-staff-portal-api/src/openg2p_registry_staff_portal_api/controllers/g2p_ingestion_data_controller.py
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-apis/blob/cab0a3af4061d5223bb42795706ccad7856b095b/openg2p-registry-staff-portal-api/src/openg2p_registry_staff_portal_api/controllers/g2p_intake_form_data_controller.py
---
## Purpose

This repository is a monorepo bundling four distinct FastAPI API surfaces for Registry Gen 2: the **Staff Portal API** (administrative back-office), the **Beneficiary Portal API** (self-service for beneficiaries), the **Partner API** (external data providers and DCI-protocol consumers), and the **Agency App API** (field staff, mentioned in the description but not yet surfaced in the structural files). Each surface is a thin controller layer — all business logic is delegated to `openg2p_registry_core` controller services. The repo's sole job is to translate HTTP requests from four different audiences into calls on those shared core services, while enforcing the correct authentication and permission model for each audience.

## Public surface

**Staff Portal API** — roughly 50+ POST endpoints across ~18 controller groups: `registry-config`, `data-model`, `ingestion-config`, `ingestion-data`, `documents`, `change-requests-core-data`, `completion-score`, `attributes`, `intake-form-data`, `intake-form-metadata`, `register`, `register-change-request`, `register-metadata`, `outgestion-config`, `vc-config`, `verification`, `score`, `ui-helper`. Every handler is gated by `iam_core`'s `@require_permissions` decorator using `<resource>:<action>` strings (e.g. `changeRequest:create`, `dataModel:edit`, `intakeForm:approve`). The entire surface is RPC-shaped — all operations use POST regardless of whether they read or mutate state, with no REST resource conventions. Full path list in `openapi-staff-portal.json`.

**Partner API** — two functional endpoints plus a health check:
- `POST /partner/ingest_data` — entry point for external data providers. Dispatches to the correct ingestion pipeline based on the `?data_model=` query parameter. The absence of this parameter is handled gracefully (defaults logged, not errored). This is the primary intake channel for batch beneficiary data from partner organisations.
- `POST /dci/registry/sync/search` — implements the DCI (Digital Convergence Initiative) sync-search envelope protocol. Not a typical CRUD endpoint; the request and response bodies follow the DCI envelope schema (`DciSearchRequestEnvelope` / `DciSearchResponseEnvelope`) rather than OpenG2P's internal G2P request/response pattern. Full schema in `openapi-partner.json`.

The partner API does not use `iam_core` `require_permissions`; partner authentication is handled separately (likely API key or OAuth at the gateway level, not visible in these controller files).

**Beneficiary Portal API** — three endpoints under `/beneficiary_portal`: `get_register`, `get_all_registers`, `get_register_sections`. These are read-only lookups exposing register metadata to self-service users. Authentication uses `openg2p_fastapi_auth`'s `AuthFactory`, which is a distinct mechanism from the `iam_core` role-based permissions used on the staff side. An `application_controller.py` exists but is entirely a TODO comment (`get_my_applications`, `get_application`, `submit_application`), meaning the application submission surface for beneficiaries is not yet implemented.

## Data model

This repository owns no data model. There are no migrations, no ORM models, and no database connections here. All persistence is handled by `openg2p_registry_core`. The controllers in this repo are stateless request translators.

## Rationale

The monorepo structure bundles four API surfaces under one repository to allow coordinated versioning and a single dependency pinning of `openg2p_registry_core`. Each surface is nevertheless deployed as a separate FastAPI service, isolating the auth models and network exposure per audience: beneficiaries reach only the bene portal service, external partners reach only the partner API service, and staff reach only the staff portal service. Keeping them in one repo prevents version drift between surfaces that share the same core domain objects.

The RPC-over-POST convention on the staff portal (e.g. `POST /data-model/get_data_model` rather than `GET /data-models/{id}`) is a deliberate pattern across OpenG2P Gen 2 APIs, trading REST ergonomics for a uniform envelope schema (`G2PRequest` / `G2PResponse` with structured headers) that carries `request_id`, `response_status`, and error codes on every response, including nominal ones. This makes client-side error handling uniform regardless of operation type.

The `data_model` query parameter on `/partner/ingest_data` is the key extension point for partner ingestion: a single endpoint accepts any partner's payload shape, and the parameter selects the mapping, enrichment, and validation pipeline to apply. This avoids proliferating partner-specific endpoints.

## State and lifecycle

**Intake form submission** — managed through the staff portal's `intake-form-data` controller group:
`DRAFT` (saved via `save_intake_form_submission`) → `FINAL` (locked via `finalize_intake_form_submission`) → `APPROVED` (via `approve_intake_form_submission`, requires `intakeForm:approve`) or `REJECTED` (via `reject_intake_form_submission`, requires `intakeForm:approve`). Submissions can be deleted while in DRAFT. The `created_by` field is populated from the authenticated user's token at save time, not passed by the client.

**Change request for core data** — managed through `change-requests-core-data`:
Created (requires `changeRequest:create`) → Approved or Rejected (both require `changeRequest:approve`). The approve and reject permission being the same string means the same role can do both — the distinction is in which endpoint is called.

## Dependencies

**Internal (OpenG2P):**
- `openg2p_registry_core` — provides all controller services (`G2PIngestControllerService`, `G2PDataModelControllerService`, `G2PChangeRequestCoreControllerService`, etc.) and all domain schemas. This repo is entirely dependent on core for its business logic.
- `openg2p_fastapi_common` — provides `BaseController`, `G2PResponse`, `G2PResponseHeader`, and the `G2PResponseStatus` envelope pattern.
- `openg2p_fastapi_auth` — provides `AuthFactory` used in the beneficiary portal.

**External:**
- `iam_core` — staff portal permission gating via `require_permissions` decorator.
- MinIO — object storage for document uploads (visible in `G2PDocumentController`'s `upload_documents` handler which accepts multipart file uploads and delegates to a document service that stores to MinIO).
- FastAPI — web framework for all four services.

## Cross-layer flows

- [[flow-partner-ingest]] — `POST /partner/ingest_data` is the entry point; dispatches to `G2PIngestControllerService` based on the `?data_model=` query parameter, then hands off to registry core's two-stage async pipeline.
- DCI sync-search flow (`POST /dci/registry/sync/search` → core search → DCI envelope response) — no flow page exists yet.
- Intake form approval flow (beneficiary submits via bene portal → staff reviews via staff portal `intake-form-data` endpoints → APPROVED/REJECTED) — no flow page exists yet.
- Change request flow (staff creates change request → approver approves/rejects via `change-requests-core-data`) — no flow page exists yet.

## Deployment shape

Four separate FastAPI services, one per audience (staff portal, bene portal, partner, agency app). Each is a Python package under its own subdirectory of the monorepo. No Dockerfile, helm chart, or docker-compose file was present in the structural files extracted; deployment configuration is likely maintained separately or not yet committed.

## Where to read deeper

- `raw/repos/openg2p-registry-gen2-apis/docs/openapi/openapi-staff-portal.json` — full path and schema inventory for the staff portal surface.
- `raw/repos/openg2p-registry-gen2-apis/docs/openapi/openapi-partner.json` — partner API paths including DCI envelope schemas.
- `raw/repos/openg2p-registry-gen2-apis/openg2p-registry-staff-portal-api/src/openg2p_registry_staff_portal_api/controllers/__init__.py` — canonical list of all staff portal controllers.
- `raw/repos/openg2p-registry-gen2-apis/openg2p-registry-partner-api/src/openg2p_registry_partner_api/ingestion/controllers/g2p_ingest_controller.py` — partner ingestion dispatch logic including `data_model` parameter handling.
- `raw/repos/openg2p-registry-gen2-apis/openg2p-registry-bene-portal-api/src/openg2p_registry_bene_portal_api/controllers/application_controller.py` — marks the unimplemented bene portal application submission surface (TODO).
