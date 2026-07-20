---
title: Registry Platform (Gen2)
type: entity
slug: entity-registry-platform
commit_sha: 4e4548b3fb2e645191fd660836fd2d7b674097fe
sources:
  - raw/repos/registry-platform/apis/docs/openapi/openapi-bene-portal.json
  - raw/repos/registry-platform/apis/docs/openapi/openapi-partner.json
  - raw/repos/registry-platform/apis/docs/openapi/openapi-staff-portal.json
  - >-
    raw/repos/registry-platform/apis/openg2p-registry-bene-portal-api/src/openg2p_registry_bene_portal_api/controllers/__init__.py
  - >-
    raw/repos/registry-platform/apis/openg2p-registry-bene-portal-api/src/openg2p_registry_bene_portal_api/controllers/application_controller.py
  - >-
    raw/repos/registry-platform/apis/openg2p-registry-bene-portal-api/src/openg2p_registry_bene_portal_api/controllers/register_controller.py
  - >-
    raw/repos/registry-platform/apis/openg2p-registry-partner-api/src/openg2p_registry_partner_api/ingestion/controllers/__init__.py
  - >-
    raw/repos/registry-platform/apis/openg2p-registry-partner-api/src/openg2p_registry_partner_api/ingestion/controllers/g2p_ingest_controller.py
  - >-
    raw/repos/registry-platform/apis/openg2p-registry-staff-portal-api/src/openg2p_registry_staff_portal_api/controllers/__init__.py
  - >-
    raw/repos/registry-platform/apis/openg2p-registry-staff-portal-api/src/openg2p_registry_staff_portal_api/controllers/g2p_attribute_controller.py
  - >-
    raw/repos/registry-platform/apis/openg2p-registry-staff-portal-api/src/openg2p_registry_staff_portal_api/controllers/g2p_awe_policy_configuration_controller.py
  - >-
    raw/repos/registry-platform/apis/openg2p-registry-staff-portal-api/src/openg2p_registry_staff_portal_api/controllers/g2p_awe_proxy_controller.py
  - >-
    raw/repos/registry-platform/apis/openg2p-registry-staff-portal-api/src/openg2p_registry_staff_portal_api/controllers/g2p_awe_webhook_controller.py
  - >-
    raw/repos/registry-platform/apis/openg2p-registry-staff-portal-api/src/openg2p_registry_staff_portal_api/controllers/g2p_change_request_core_controller.py
  - >-
    raw/repos/registry-platform/apis/openg2p-registry-staff-portal-api/src/openg2p_registry_staff_portal_api/controllers/g2p_completion_score_controller.py
  - >-
    raw/repos/registry-platform/apis/openg2p-registry-staff-portal-api/src/openg2p_registry_staff_portal_api/controllers/g2p_data_model_controller.py
related:
  - entity-awe
tags:
  - registry
  - gen2
  - fastapi
  - python
  - partner-api
  - beneficiary-portal
  - staff-portal
  - dci
  - awe
  - change-request
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/registry-platform/blob/4e4548b3fb2e645191fd660836fd2d7b674097fe/apis/docs/openapi/openapi-bene-portal.json
  - >-
    https://github.com/OpenG2P/registry-platform/blob/4e4548b3fb2e645191fd660836fd2d7b674097fe/apis/docs/openapi/openapi-partner.json
  - >-
    https://github.com/OpenG2P/registry-platform/blob/4e4548b3fb2e645191fd660836fd2d7b674097fe/apis/docs/openapi/openapi-staff-portal.json
  - >-
    https://github.com/OpenG2P/registry-platform/blob/4e4548b3fb2e645191fd660836fd2d7b674097fe/apis/openg2p-registry-bene-portal-api/src/openg2p_registry_bene_portal_api/controllers/__init__.py
  - >-
    https://github.com/OpenG2P/registry-platform/blob/4e4548b3fb2e645191fd660836fd2d7b674097fe/apis/openg2p-registry-bene-portal-api/src/openg2p_registry_bene_portal_api/controllers/application_controller.py
  - >-
    https://github.com/OpenG2P/registry-platform/blob/4e4548b3fb2e645191fd660836fd2d7b674097fe/apis/openg2p-registry-bene-portal-api/src/openg2p_registry_bene_portal_api/controllers/register_controller.py
  - >-
    https://github.com/OpenG2P/registry-platform/blob/4e4548b3fb2e645191fd660836fd2d7b674097fe/apis/openg2p-registry-partner-api/src/openg2p_registry_partner_api/ingestion/controllers/__init__.py
  - >-
    https://github.com/OpenG2P/registry-platform/blob/4e4548b3fb2e645191fd660836fd2d7b674097fe/apis/openg2p-registry-partner-api/src/openg2p_registry_partner_api/ingestion/controllers/g2p_ingest_controller.py
  - >-
    https://github.com/OpenG2P/registry-platform/blob/4e4548b3fb2e645191fd660836fd2d7b674097fe/apis/openg2p-registry-staff-portal-api/src/openg2p_registry_staff_portal_api/controllers/__init__.py
  - >-
    https://github.com/OpenG2P/registry-platform/blob/4e4548b3fb2e645191fd660836fd2d7b674097fe/apis/openg2p-registry-staff-portal-api/src/openg2p_registry_staff_portal_api/controllers/g2p_attribute_controller.py
  - >-
    https://github.com/OpenG2P/registry-platform/blob/4e4548b3fb2e645191fd660836fd2d7b674097fe/apis/openg2p-registry-staff-portal-api/src/openg2p_registry_staff_portal_api/controllers/g2p_awe_policy_configuration_controller.py
  - >-
    https://github.com/OpenG2P/registry-platform/blob/4e4548b3fb2e645191fd660836fd2d7b674097fe/apis/openg2p-registry-staff-portal-api/src/openg2p_registry_staff_portal_api/controllers/g2p_awe_proxy_controller.py
  - >-
    https://github.com/OpenG2P/registry-platform/blob/4e4548b3fb2e645191fd660836fd2d7b674097fe/apis/openg2p-registry-staff-portal-api/src/openg2p_registry_staff_portal_api/controllers/g2p_awe_webhook_controller.py
  - >-
    https://github.com/OpenG2P/registry-platform/blob/4e4548b3fb2e645191fd660836fd2d7b674097fe/apis/openg2p-registry-staff-portal-api/src/openg2p_registry_staff_portal_api/controllers/g2p_change_request_core_controller.py
  - >-
    https://github.com/OpenG2P/registry-platform/blob/4e4548b3fb2e645191fd660836fd2d7b674097fe/apis/openg2p-registry-staff-portal-api/src/openg2p_registry_staff_portal_api/controllers/g2p_completion_score_controller.py
  - >-
    https://github.com/OpenG2P/registry-platform/blob/4e4548b3fb2e645191fd660836fd2d7b674097fe/apis/openg2p-registry-staff-portal-api/src/openg2p_registry_staff_portal_api/controllers/g2p_data_model_controller.py
---
## Purpose

Registry Platform is the Gen2 OpenG2P registry engine — a Python/FastAPI monorepo that provides core libraries and three distinct API services for building and operating purpose-specific beneficiary registries. Unlike the Odoo-based predecessor, Gen2 exposes configurable, headless APIs that back any frontend. The platform owns the full lifecycle of a "register": its definition (data model, sections, tabs, ingestion configuration), the records ingested into it, verification workflows, change-request governance, completion scoring, and outgestion. It is the authoritative data store for registrant records and the integration point for external partners via both a proprietary ingest surface and the DCI registry-search protocol.

## Public surface

The monorepo ships three FastAPI services, each with its own OpenAPI spec:

**Staff Portal API** (`openapi-staff-portal.json`) — 50+ POST endpoints across 30 controller groups. All endpoints are gated by `iam_core` `@require_permissions({"resource:action"})` decorators using a `<resource>:<verb>` string convention. No GET endpoints — the entire API is RPC-over-POST. Controller groups cover registry-config, data-model, ingestion-config, ingestion-data, outgestion-config, outgestion-data, documents, change-requests-core-data, completion-score, attributes, intake-form data/metadata, register data/metadata/tabs/sections, input-mechanism data/metadata, verification, registrant-authentication, score/score-definition/score-contributing-attributes, awe-policy-config, awe (proxy + webhook), language, theme, and data-policy.

One endpoint carries non-obvious auth: `POST /awe/webhooks/decision` uses HMAC signature validation (`X-Approval-Signature` / `X-Approval-Timestamp` headers) rather than JWT, because it receives inbound callbacks from the AWE service rather than serving a logged-in user.

**Partner API** (`openapi-partner.json`) — two substantive endpoints:
- `POST /partner/ingest_data` — entry point for external partner data push; dispatches on `?data_model=` query param (plus optional `register_id` and `intake_form_id`). The data model param controls how the payload is classified and routed before storage. Partner data ingest flow — no flow page exists yet.
- `POST /dci/registry/sync/search` — accepts and returns `DciSearchRequestEnvelope` / `DciSearchResponseEnvelope`; follows the DCI sync-search protocol, not a typical CRUD shape.

**Beneficiary Portal API** (`openapi-bene-portal.json`) — 3 endpoints under `/beneficiary_portal` for self-service UI: retrieve a single register's definition, list all registers, and retrieve a register's sections. An `application_controller.py` stub exists with a TODO for `get_my_applications`, `get_application`, and `submit_application (status = DRAFT/FINAL)` — beneficiary application submission is not yet implemented.

## Data model

No migration files were included in the structural snapshot; the following is derived from controller and schema names in `openg2p_registry_core`. Point at core schema files for column-level detail.

- **Register** — the top-level configurable registry instance; the unit everything else belongs to.
- **Section / Tab** — structural subdivisions of a register: sections are the data grouping unit (used for scoring and access control), tabs are the display container in the UI.
- **DataModel** — a named configuration that maps an inbound payload shape to register fields; `ingest_data` dispatches on this name.
- **IngestionConfig / OutgestionConfig** — per-register pipeline configuration for inbound (partner push) and outbound (export/share) data flows.
- **IntakeForm / IntakeFormData** — structured form definitions for direct data capture, distinct from raw partner ingest.
- **IngestionData / OutgestionData** — records in flight during ingest/outgestion operations; likely carry processing-state fields.
- **Document** — attachments associated with registrant records.
- **Attribute / AttributeValue** — configurable reference data fields with enumerated values; CRUD governed by `referenceData:*` permissions; `get_attribute_values` applies a data policy filter from request context.
- **ChangeRequest** — a proposed mutation to core registrant data that requires explicit approval; carries `PENDING → APPROVED/REJECTED` lifecycle state.
- **Score / ScoreDefinition / ScoreContributingAttribute / CompletionScore** — a layered scoring subsystem: ideal target scores are defined per register and section, computed scores are measured against actual records. Completion scores track data quality at the individual record level.
- **AWE Policy Configuration** — rules that govern when and how the Approval Workflow Engine is invoked for change requests; owned by the registry but evaluated externally.
- **DataPolicy** — field-level access policies controlling which attribute values a requester may read; applied at query time via request-scoped policy mnemonics.
- **RegistryConfiguration / RegistryTheme / RegistryLanguage** — per-registry operational settings, UI theming, and i18n.

## Rationale

The "Gen2" label and monorepo layout reflect a deliberate break from an Odoo-based predecessor. Splitting into three API surfaces (staff / beneficiary / partner) rather than a single unified API is audience-based: each surface carries a different auth model (JWT + fine-grained permissions for staff, lighter auth for beneficiaries, partner credentials or mTLS for data partners). Centralising all business logic in `openg2p_registry_core` — consumed as a library by all three API packages — ensures that routing-layer changes in one surface don't require duplicating service code. The RPC-over-POST convention is consistent across all surfaces, aligning with other Gen2 OpenG2P services and simplifying API versioning. DCI support is a dedicated endpoint pair rather than an adapter, keeping envelope protocol logic isolated from the native ingest path. Sources are silent on migration timeline or the choice to split into separate deployable services rather than a single multi-mount server; confidence is medium.

## State and lifecycle

**Change request lifecycle** (from `G2PChangeRequestCoreController`):
- `PENDING` — created via `create_change_request_for_core_data`; AWE is notified if a policy is configured.
- `APPROVED` — staff action or AWE webhook calls `approve_change_request_for_core_data`; core record is updated.
- `REJECTED` — staff action or AWE webhook calls `reject_change_request_for_core_data`; proposed change is discarded.

The AWE decision loop: AWE posts to `/awe/webhooks/decision` (HMAC-authenticated), `G2PAweWebhookService` validates the signature and drives the transition above.

**Beneficiary application lifecycle** (from TODO stub in `application_controller.py`):
- `DRAFT` — application saved but not yet submitted.
- `FINAL` — application formally submitted. Further states (review, approval) are not visible in current source.

## Dependencies

**Internal (OpenG2P):**
- `openg2p_registry_core` — shared library containing all controller services, schemas, error codes, and domain helpers; the actual business logic lives here, not in the API packages.
- `openg2p_fastapi_common` — base controller, `G2PResponse` schemas, and error hierarchy used by all services.
- `iam_core` — `@require_permissions` decorator and bearer/sub extraction utilities used by the staff portal API.
- AWE (Approval Workflow Engine) — external service the staff portal proxies to for task listing, claim, and decision submission; also sends webhook callbacks inbound. See entity-awe.

**External:**
- PostgreSQL — primary data store (inferred from `openg2p_fastapi_common` patterns; no connection files in snapshot).
- Keycloak / OIDC — identity provider for JWT auth on staff and beneficiary portals.

## Cross-layer flows

- Partner data ingest: external partner → `POST /partner/ingest_data` → data model dispatch → register record creation — no flow page exists yet.
- DCI registry sync-search: DCI consumer → `POST /dci/registry/sync/search` → DCI-envelope response — no flow page exists yet.
- Change request approval via AWE: staff portal creates change request → AWE evaluates policy → AWE posts HMAC-signed webhook → registry updates record — no flow page exists yet.

## Deployment shape

The monorepo contains at least three deployable FastAPI services (`openg2p-registry-bene-portal-api`, `openg2p-registry-partner-api`, `openg2p-registry-staff-portal-api`) plus the `openg2p-registry-core` library package published separately. No Helm charts or Dockerfiles were included in the structural snapshot; consult those files directly for service topology, environment variable surface, replica counts, and resource sizing.

## Where to read deeper

- `raw/repos/registry-platform/apis/docs/openapi/openapi-staff-portal.json` — full staff portal endpoint list with all request/response schemas.
- `raw/repos/registry-platform/apis/docs/openapi/openapi-partner.json` — partner ingest and DCI search schemas, including the `DciSearchRequestEnvelope` structure.
- `raw/repos/registry-platform/apis/docs/openapi/openapi-bene-portal.json` — beneficiary portal surface and register-metadata response shapes.
- `raw/repos/registry-platform/apis/openg2p-registry-staff-portal-api/src/openg2p_registry_staff_portal_api/controllers/__init__.py` — exhaustive list of all 30 staff portal controllers.
- `raw/repos/registry-platform/apis/openg2p-registry-partner-api/src/openg2p_registry_partner_api/ingestion/controllers/g2p_ingest_controller.py` — ingest dispatch logic including `data_model`, `register_id`, and `intake_form_id` params.
- `raw/repos/registry-platform/apis/openg2p-registry-staff-portal-api/src/openg2p_registry_staff_portal_api/controllers/g2p_awe_webhook_controller.py` — AWE webhook HMAC validation and decision processing entry point.
- `raw/repos/registry-platform/apis/openg2p-registry-staff-portal-api/src/openg2p_registry_staff_portal_api/controllers/g2p_change_request_core_controller.py` — change request lifecycle endpoints and permission annotations.
