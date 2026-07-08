---
title: Registry Platform
type: entity
slug: entity-registry-platform
commit_sha: 7d798a430fb4ae254fdd749ed06b766bff8f2fc7
sources:
  - raw/repos/registry-platform/apis/docs/openapi/openapi-staff-portal.json
  - raw/repos/registry-platform/apis/docs/openapi/openapi-partner.json
  - raw/repos/registry-platform/apis/docs/openapi/openapi-bene-portal.json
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
  - >-
    raw/repos/registry-platform/apis/openg2p-registry-bene-portal-api/src/openg2p_registry_bene_portal_api/controllers/__init__.py
  - >-
    raw/repos/registry-platform/apis/openg2p-registry-bene-portal-api/src/openg2p_registry_bene_portal_api/controllers/register_controller.py
  - >-
    raw/repos/registry-platform/apis/openg2p-registry-partner-api/src/openg2p_registry_partner_api/ingestion/controllers/__init__.py
  - >-
    raw/repos/registry-platform/apis/openg2p-registry-partner-api/src/openg2p_registry_partner_api/ingestion/controllers/g2p_ingest_controller.py
related:
  - entity-awe
  - entity-openg2p-iam-service
  - entity-openg2p-staff-portal-ui
tags:
  - registry
  - gen2
  - fastapi
  - python
  - beneficiary-management
  - dci
  - approval-workflow
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/registry-platform/blob/7d798a430fb4ae254fdd749ed06b766bff8f2fc7/apis/docs/openapi/openapi-staff-portal.json
  - >-
    https://github.com/OpenG2P/registry-platform/blob/7d798a430fb4ae254fdd749ed06b766bff8f2fc7/apis/docs/openapi/openapi-partner.json
  - >-
    https://github.com/OpenG2P/registry-platform/blob/7d798a430fb4ae254fdd749ed06b766bff8f2fc7/apis/docs/openapi/openapi-bene-portal.json
  - >-
    https://github.com/OpenG2P/registry-platform/blob/7d798a430fb4ae254fdd749ed06b766bff8f2fc7/apis/openg2p-registry-staff-portal-api/src/openg2p_registry_staff_portal_api/controllers/__init__.py
  - >-
    https://github.com/OpenG2P/registry-platform/blob/7d798a430fb4ae254fdd749ed06b766bff8f2fc7/apis/openg2p-registry-staff-portal-api/src/openg2p_registry_staff_portal_api/controllers/g2p_attribute_controller.py
  - >-
    https://github.com/OpenG2P/registry-platform/blob/7d798a430fb4ae254fdd749ed06b766bff8f2fc7/apis/openg2p-registry-staff-portal-api/src/openg2p_registry_staff_portal_api/controllers/g2p_awe_policy_configuration_controller.py
  - >-
    https://github.com/OpenG2P/registry-platform/blob/7d798a430fb4ae254fdd749ed06b766bff8f2fc7/apis/openg2p-registry-staff-portal-api/src/openg2p_registry_staff_portal_api/controllers/g2p_awe_proxy_controller.py
  - >-
    https://github.com/OpenG2P/registry-platform/blob/7d798a430fb4ae254fdd749ed06b766bff8f2fc7/apis/openg2p-registry-staff-portal-api/src/openg2p_registry_staff_portal_api/controllers/g2p_awe_webhook_controller.py
  - >-
    https://github.com/OpenG2P/registry-platform/blob/7d798a430fb4ae254fdd749ed06b766bff8f2fc7/apis/openg2p-registry-staff-portal-api/src/openg2p_registry_staff_portal_api/controllers/g2p_change_request_core_controller.py
  - >-
    https://github.com/OpenG2P/registry-platform/blob/7d798a430fb4ae254fdd749ed06b766bff8f2fc7/apis/openg2p-registry-staff-portal-api/src/openg2p_registry_staff_portal_api/controllers/g2p_completion_score_controller.py
  - >-
    https://github.com/OpenG2P/registry-platform/blob/7d798a430fb4ae254fdd749ed06b766bff8f2fc7/apis/openg2p-registry-staff-portal-api/src/openg2p_registry_staff_portal_api/controllers/g2p_data_model_controller.py
  - >-
    https://github.com/OpenG2P/registry-platform/blob/7d798a430fb4ae254fdd749ed06b766bff8f2fc7/apis/openg2p-registry-bene-portal-api/src/openg2p_registry_bene_portal_api/controllers/__init__.py
  - >-
    https://github.com/OpenG2P/registry-platform/blob/7d798a430fb4ae254fdd749ed06b766bff8f2fc7/apis/openg2p-registry-bene-portal-api/src/openg2p_registry_bene_portal_api/controllers/register_controller.py
  - >-
    https://github.com/OpenG2P/registry-platform/blob/7d798a430fb4ae254fdd749ed06b766bff8f2fc7/apis/openg2p-registry-partner-api/src/openg2p_registry_partner_api/ingestion/controllers/__init__.py
  - >-
    https://github.com/OpenG2P/registry-platform/blob/7d798a430fb4ae254fdd749ed06b766bff8f2fc7/apis/openg2p-registry-partner-api/src/openg2p_registry_partner_api/ingestion/controllers/g2p_ingest_controller.py
---
## Purpose

Registry Platform is the Gen2 OpenG2P core registry backend. It manages the full lifecycle of population and beneficiary registries: defining their structure (registers, tabs, sections, data models), ingesting records from external partners, enabling staff to review and approve data changes, and exposing beneficiary self-service read access. The platform is the authoritative store for registry records and their metadata, and it brokers all data modifications through a controlled change-request pipeline with optional approval routing via the Approval Workflow Engine (AWE). It plays the central role in the OpenG2P stack between field data collection (intake forms, partner APIs) and downstream programme delivery.

## Public surface

The platform deploys as three separate FastAPI services, each targeting a distinct audience:

**Staff Portal API** (`openapi-staff-portal.json`) — the largest surface, with ~50 POST endpoints across 20+ controller groups. Groups include: registry configuration, data models, ingestion/outgestion configuration and data, documents, template files, reference-data attributes, intake forms, input mechanisms, change requests, completion scoring, scoring definitions, registrant authentication, AWE policy configuration, AWE task proxy, AWE webhook receiver, and data policies. All endpoints are POST and RPC-named (verb_noun), not REST-shaped. Access is gated by `iam_core` `@require_permissions` decorators using `<resource>:<action>` strings (e.g. `dataModel:create`, `changeRequest:approve`, `registerDefinition:view`). The AWE proxy endpoints use `@requires_auth` (JWT only, no RBAC check) because they forward the caller's own token directly to AWE. The AWE webhook endpoint (`/awe/webhooks/decision`) is HMAC-authenticated, not JWT — it is the inbound callback path from AWE and must be reachable without a user session.

**Beneficiary Portal API** (`openapi-bene-portal.json`) — a minimal read surface: 3 POST endpoints (`/beneficiary_portal/get_register`, `/beneficiary_portal/get_all_registers`, `/beneficiary_portal/get_register_sections`). Beneficiaries can discover what registers exist and what sections they contain. An `ApplicationController` stub is present but unimplemented (TODO: `get_my_applications`, `submit_application`) — application self-service is planned but not shipped at this commit.

**Partner API** (`openapi-partner.json`) — 2 endpoints targeting external data providers:
- `POST /partner/ingest_data` — entry point for bulk partner data ingestion. Dispatches on a `?data_model=` query parameter to select the schema/transform pipeline. `register_id` and `intake_form_id` are also accepted as optional query params, giving callers multiple routing dimensions.
- `POST /dci/registry/sync/search` — follows the DCI (Digital Convergence Initiative) sync-search envelope protocol (`DciSearchRequestEnvelope` / `DciSearchResponseEnvelope`), not a conventional CRUD shape. This endpoint allows DCI-compliant systems (e.g. MOSIP) to query the registry using standardised request/response wrappers that include `@context`, `@type`, consent, and purpose fields.

Full path listings are in the three OpenAPI specs listed under `Where to read deeper`.

## Data model

The platform's logical model is structured around these core entities:

- **Register** — the top-level registry unit. Carries configuration (theme, language, registry-level policies), and is subdivided into tabs and sections. The registry-config controller group manages its lifecycle.
- **Tab / Section** — structural subdivisions within a register that define how data is organised and displayed. Sections carry their own completion-score weights.
- **Data Model** — a schema definition that governs how incoming partner data is validated and mapped. The `?data_model=` dispatch on the ingest endpoint resolves to one of these. Managed via staff portal CRUD.
- **Ingestion Configuration / Outgestion Configuration** — pipeline configurations for how records enter and leave the registry. Separate from the Data Model; likely carries transform rules, source identifiers, and field mappings.
- **Ingestion Data / Outgestion Data** — the actual records flowing through those pipelines.
- **Intake Form** — structured forms used for direct staff or citizen data entry, distinct from partner bulk ingestion.
- **Change Request** — a proposed modification to core registry data. Created by staff, optionally routed through AWE for approval. Terminal states are written back via AWE webhook. See `## State and lifecycle`.
- **Attribute / Attribute Value** — reference data (lookup tables) used to populate categorical fields in register records. Managed as `referenceData` permission domain.
- **Completion Score** — a computed quality metric per record and per section, relative to an "ideal" score defined by the register's section configuration.
- **AWE Policy Configuration** — rules that determine when a change request requires AWE approval routing vs. direct approval.
- **Document / Template File** — supporting documents and response template files attached to records or outgestion pipelines.
- **Data Policy** — governance rules about what data can be held or processed.

Point at migration files and the `openg2p_registry_core` schemas package for column-level detail.

## Rationale

The three-API split (staff / beneficiary / partner) enforces audience-appropriate access at the network boundary rather than relying solely on permission decorators — each service can be deployed with different network policies, TLS configurations, and rate limits. The RPC-shaped POST-only convention (no GET/PUT/DELETE) simplifies auditability: every operation leaves a request body that can be logged verbatim, and there is no ambiguity about idempotency at the HTTP layer.

The change-request pattern for core data modifications — rather than direct writes — reflects a governance requirement: registry records represent authoritative state that must not be mutated without audit trail and, in some cases, multi-party approval. This is why the partner ingest path and the staff change-request path are distinct: bulk ingest creates pending records or triggers a change request, while direct staff modifications go through an explicit create/approve/reject cycle.

The AWE integration is the external approval engine for that cycle. The dual AWE surface (proxy controller for JWT-authenticated staff UI calls, webhook controller for HMAC-authenticated AWE callbacks) reflects a trust boundary: staff talk to AWE through the registry (which forwards their token), but AWE's callbacks arrive without a user session and are authenticated by HMAC signature instead.

Sources are silent on why `openg2p_registry_core` is a separate shared library rather than inlined — the pattern is consistent with other OpenG2P Gen2 repos where core logic is shared across multiple API surfaces.

## State and lifecycle

**Change Request lifecycle** (visible from controller method names and permission strings):

```
[draft / pending]
    created by staff (changeRequest:create)
         |
         v
    PENDING APPROVAL
    (routed to AWE if AWE policy requires it)
         |
    +-----------+
    |           |
  APPROVED   REJECTED
  (changeRequest:approve)
```

The `approve_change_request_for_core_data` and `reject_change_request_for_core_data` endpoints can be called directly by a staff member with `changeRequest:approve` permission when no AWE routing is required. When AWE is involved, the terminal decision arrives via the `/awe/webhooks/decision` inbound webhook (HMAC-authenticated), which then drives the same state transition programmatically.

**Register / section completion score** — not a lifecycle state machine, but a continuous computed quality signal: "ideal score" (what the register expects, defined by section configuration) vs. "computed score" (what a given record actually provides). Available at both section and record granularity.

## Dependencies

**Internal (OpenG2P):**
- `openg2p_registry_core` — shared controller services, schemas, error codes, and helper utilities used by all three API services. The business logic lives here; the API packages are thin routing layers.
- `openg2p_fastapi_common` — base controller, response schemas (`G2PResponse`, `G2PResponseHeader`), and exception types.
- `iam_core` — provides `@require_permissions` and `@requires_auth` decorators; integrates with the IAM service for JWT validation and RBAC. See [[entity-openg2p-iam-service]].
- AWE (Approval Workflow Engine) — external service brokered through this platform. See [[entity-awe]].

**External:**
- PostgreSQL — primary data store (implied by ORM patterns in the core library).
- Keycloak — identity provider for JWT issuance (iam_core depends on it). See [[entity-keycloak-init]].
- DCI-compliant systems (e.g. MOSIP) — consumers of the `/dci/registry/sync/search` endpoint.

## Cross-layer flows

- Partner bulk data ingestion — external partner system calls `POST /partner/ingest_data` with a `?data_model=` selector, registry validates against the data model, creates or updates records, may trigger a change request for approval — no flow page exists yet.
- DCI registry search — MOSIP or another DCI-compliant caller sends a sync-search envelope to `POST /dci/registry/sync/search`, registry returns matching records in DCI envelope format — no flow page exists yet.
- Staff change-request and AWE approval — staff creates a change request via the staff portal, AWE policy determines routing, AWE sends a terminal-state webhook back to `/awe/webhooks/decision`, registry applies the decision to the record — no flow page exists yet.
- Beneficiary self-service register lookup — citizen authenticates and calls `/beneficiary_portal/get_register` to read their register data — no flow page exists yet.

## Deployment shape

Three FastAPI services (staff-portal-api, bene-portal-api, partner-api), sharing the `openg2p_registry_core` library. Each service runs independently, allowing separate scaling and network exposure policies. The staff portal API is the most resource-intensive given its surface breadth and the AWE proxy traffic it handles. All three services connect to the same PostgreSQL instance (core library manages the schema). A separate inbound webhook route (`/awe/webhooks/decision`) on the staff portal API must be network-reachable by the AWE service without a user JWT, which may require a distinct ingress rule in production.

Point at the helm chart and Dockerfiles under `raw/repos/registry-platform/` for exact replica counts, resource limits, and environment variable surfaces.

## Where to read deeper

- `raw/repos/registry-platform/apis/docs/openapi/openapi-staff-portal.json` — full staff portal endpoint and schema catalogue (~50 endpoints, all request/response bodies)
- `raw/repos/registry-platform/apis/docs/openapi/openapi-partner.json` — partner API endpoints including full DCI envelope schema definition
- `raw/repos/registry-platform/apis/docs/openapi/openapi-bene-portal.json` — beneficiary portal API
- `raw/repos/registry-platform/apis/openg2p-registry-staff-portal-api/src/openg2p_registry_staff_portal_api/controllers/__init__.py` — complete list of 30 staff portal controllers (map of the full surface)
- `raw/repos/registry-platform/apis/openg2p-registry-staff-portal-api/src/openg2p_registry_staff_portal_api/controllers/g2p_awe_webhook_controller.py` — AWE webhook auth pattern (HMAC vs JWT distinction)
- `raw/repos/registry-platform/apis/openg2p-registry-staff-portal-api/src/openg2p_registry_staff_portal_api/controllers/g2p_change_request_core_controller.py` — change request lifecycle endpoints and permission strings
