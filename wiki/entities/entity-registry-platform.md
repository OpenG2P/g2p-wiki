---
title: OpenG2P Registry Platform
type: entity
slug: entity-registry-platform
commit_sha: df9538259fc221daa50cfda120176a648694ad5e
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
related: []
tags:
  - registry
  - gen2
  - api
  - fastapi
  - partner-ingest
  - dci
  - awe
  - beneficiary-portal
  - staff-portal
created: 2026-06-10T00:00:00.000Z
updated: 2026-06-10T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/registry-platform/blob/df9538259fc221daa50cfda120176a648694ad5e/apis/docs/openapi/openapi-bene-portal.json
  - >-
    https://github.com/OpenG2P/registry-platform/blob/df9538259fc221daa50cfda120176a648694ad5e/apis/docs/openapi/openapi-partner.json
  - >-
    https://github.com/OpenG2P/registry-platform/blob/df9538259fc221daa50cfda120176a648694ad5e/apis/docs/openapi/openapi-staff-portal.json
  - >-
    https://github.com/OpenG2P/registry-platform/blob/df9538259fc221daa50cfda120176a648694ad5e/apis/openg2p-registry-bene-portal-api/src/openg2p_registry_bene_portal_api/controllers/__init__.py
  - >-
    https://github.com/OpenG2P/registry-platform/blob/df9538259fc221daa50cfda120176a648694ad5e/apis/openg2p-registry-bene-portal-api/src/openg2p_registry_bene_portal_api/controllers/application_controller.py
  - >-
    https://github.com/OpenG2P/registry-platform/blob/df9538259fc221daa50cfda120176a648694ad5e/apis/openg2p-registry-bene-portal-api/src/openg2p_registry_bene_portal_api/controllers/register_controller.py
  - >-
    https://github.com/OpenG2P/registry-platform/blob/df9538259fc221daa50cfda120176a648694ad5e/apis/openg2p-registry-partner-api/src/openg2p_registry_partner_api/ingestion/controllers/__init__.py
  - >-
    https://github.com/OpenG2P/registry-platform/blob/df9538259fc221daa50cfda120176a648694ad5e/apis/openg2p-registry-partner-api/src/openg2p_registry_partner_api/ingestion/controllers/g2p_ingest_controller.py
  - >-
    https://github.com/OpenG2P/registry-platform/blob/df9538259fc221daa50cfda120176a648694ad5e/apis/openg2p-registry-staff-portal-api/src/openg2p_registry_staff_portal_api/controllers/__init__.py
  - >-
    https://github.com/OpenG2P/registry-platform/blob/df9538259fc221daa50cfda120176a648694ad5e/apis/openg2p-registry-staff-portal-api/src/openg2p_registry_staff_portal_api/controllers/g2p_attribute_controller.py
  - >-
    https://github.com/OpenG2P/registry-platform/blob/df9538259fc221daa50cfda120176a648694ad5e/apis/openg2p-registry-staff-portal-api/src/openg2p_registry_staff_portal_api/controllers/g2p_awe_policy_configuration_controller.py
  - >-
    https://github.com/OpenG2P/registry-platform/blob/df9538259fc221daa50cfda120176a648694ad5e/apis/openg2p-registry-staff-portal-api/src/openg2p_registry_staff_portal_api/controllers/g2p_awe_proxy_controller.py
  - >-
    https://github.com/OpenG2P/registry-platform/blob/df9538259fc221daa50cfda120176a648694ad5e/apis/openg2p-registry-staff-portal-api/src/openg2p_registry_staff_portal_api/controllers/g2p_awe_webhook_controller.py
  - >-
    https://github.com/OpenG2P/registry-platform/blob/df9538259fc221daa50cfda120176a648694ad5e/apis/openg2p-registry-staff-portal-api/src/openg2p_registry_staff_portal_api/controllers/g2p_change_request_core_controller.py
  - >-
    https://github.com/OpenG2P/registry-platform/blob/df9538259fc221daa50cfda120176a648694ad5e/apis/openg2p-registry-staff-portal-api/src/openg2p_registry_staff_portal_api/controllers/g2p_completion_score_controller.py
  - >-
    https://github.com/OpenG2P/registry-platform/blob/df9538259fc221daa50cfda120176a648694ad5e/apis/openg2p-registry-staff-portal-api/src/openg2p_registry_staff_portal_api/controllers/g2p_data_model_controller.py
---
## Purpose

`registry-platform` is the Gen2 OpenG2P registry backend — a monorepo that houses the core libraries, three distinct FastAPI API surfaces, and installation artifacts for the registry platform. It is not itself a deployed registry instance; it is the platform that registry instances are built on. The three API surfaces serve three strictly separated audiences: **staff** (administrative configuration and data management), **partners** (programmatic bulk data ingestion), and **beneficiaries** (self-service read access to register data). All three surfaces delegate business logic to a shared `openg2p-registry-core` library, making the individual API packages thin routing and auth layers rather than self-contained services.

## Public surface

Three FastAPI services, each with its own OpenAPI spec:

**Staff Portal** — ~50+ POST endpoints across ~30 controller groups including registry-config, data-model, ingestion-config, ingestion-data, outgestion-config, outgestion-data, documents, template-files, change-requests-core-data, attributes, completion-score, scores, score-definitions, input-mechanism, intake-form, verification, registrant-authentication, awe-policy-config, awe (proxy), awe (webhook), and data-policy. All operational endpoints are POST-shaped (RPC, not REST). Every handler is decorated with `iam_core`'s `@require_permissions` using `<resource>:<action>` strings (e.g., `dataModel:create`, `changeRequest:approve`, `referenceData:view`). Full path catalog in `openapi-staff-portal.json`.

Notable staff endpoints:
- `/change-requests-core-data/create_change_request_for_core_data` — initiates the change request lifecycle; captures the requesting user's identity from the JWT `name` claim.
- `/awe/webhooks/decision` — inbound terminal-state callback from AWE. Authenticated by HMAC (`X-Approval-Signature` + `X-Approval-Timestamp` headers), not JWT — it is the only staff-portal endpoint that does not use `require_permissions`.
- `/completion-score/*` — four endpoints computing ideal vs. actual completeness at register and section granularity.

**Partner** — 2 operational endpoints plus `/ping`. `/partner/ingest_data` (POST) accepts bulk or single-record payloads and dispatches on a `?data_model=` query param, enabling the same endpoint to handle multiple data schemas. `/dci/registry/sync/search` (POST) speaks the DCI sync-search envelope protocol — not a typical CRUD shape. Full spec in `openapi-partner.json`.

**Beneficiary Portal** — 3 endpoints: `get_register`, `get_all_registers`, `get_register_sections`. Read-only; no `require_permissions` decorator visible in the controller, suggesting a different (likely token-based but less granular) auth path. Application self-submission (`get_my_applications`, `submit_application`) is stubbed as a `#TODO` in `application_controller.py` — not yet implemented as of this commit. Full spec in `openapi-bene-portal.json`.

## Data model

The register is the top-level unit of organization. Registers are structured into **Tabs** and **Sections** — a two-level hierarchy that maps to how data is displayed and edited in the staff UI. A Register's definition is owned by the platform; instances of registrant data live within it.

Key owned entities and their roles:

- **Data Model** — a named schema definition that governs how an incoming partner payload maps to register fields. The partner ingest endpoint's `?data_model=` dispatch key resolves to one of these.
- **Ingestion Configuration / Outgestion Configuration** — per-channel configuration for data import and export respectively. Separate from the data model: a data model defines the shape; a configuration defines how a specific source/destination channel uses it.
- **Change Request** — a pending modification to core registrant data. Carries a create → terminal lifecycle (see State and lifecycle). The distinction between "core data" change requests and general register data is architecturally significant — core data changes are the ones routed through AWE.
- **Attribute / Attribute Value** — reference data (controlled vocabularies) used across registers. A two-level structure: attribute name plus enumerated values.
- **Completion Score (ideal vs. computed)** — ideal scores express the weight a fully filled section or register should achieve; computed scores express what a specific record actually scores. The distinction enables data quality reporting without hard blocking.
- **Score / Score Definition / Score Contributing Attribute** — a more flexible scoring layer separate from completion scoring; the exact relationship between the two scoring systems is not inferable from the controller files alone.
- **Intake Form / Input Mechanism** — structured form definitions and their associated collection channels. Both have a metadata + data split, suggesting the metadata describes the form schema while the data represents captured submissions.
- **AWE Policy Configuration** — rules that determine when a change request must be routed through the external Approval Workflow Engine rather than auto-applied.
- **Template File** — response template definitions, used to shape the output of ingest operations (visible in the partner ingest controller's `response_template_file_id` handling).
- **Data Policy** — governance rules for data; semantics not fully visible from controller files alone.
- **Registry Theme / Language** — UI configuration owned server-side rather than in the frontend, allowing per-registry branding and localization.

Point at migration files (not present in the provided structural files) for column-level detail.

## Rationale

Three separate FastAPI services rather than a monolith reflects that the staff, partner, and beneficiary surfaces have fundamentally different security postures and traffic profiles. A bulk-ingest partner pipeline and an interactive staff admin portal are poor co-tenants: different authentication schemes, different rate-limiting needs, different blast radius if a service degrades.

The delegation pattern — thin controllers calling into `openg2p-registry-core` controller services — keeps business logic in one shared library while allowing each surface to be deployed, scaled, and secured independently. This is the defining structural choice of the platform.

The AWE integration uses two asymmetric patterns: a JWT-authenticated proxy (staff interactively claiming and acting on tasks) and an HMAC-authenticated inbound webhook (AWE machine-calling back with terminal decisions). The different auth schemes are not incidental — the proxy is a user-in-the-loop surface requiring identity; the webhook is a machine-to-machine callback where HMAC replay protection is the right trust model.

The uniform POST-for-everything convention across all three surfaces is deliberate: it allows rich request envelopes (pagination, metadata, filter criteria) to travel in the request body rather than being encoded in URL query strings or path segments, and it avoids HTTP semantics debates (idempotency, cacheability) for operations that are conceptually RPC, not resource-oriented.

The DCI sync-search endpoint on the partner surface signals that the registry is designed for standards-based interoperability — consuming the DCI envelope protocol rather than a custom schema makes the registry addressable by any DCI-compliant client.

## State and lifecycle

**Change request lifecycle** (core data path):

```
CREATED (PENDING) → [AWE policy check]
  ├─ AWE routing not required → APPROVED (auto) → core data updated
  └─ AWE routing required → AWE task created
       ├─ staff claims task (via /awe/list_my_tasks, /awe/claim_task)
       ├─ staff submits decision (via /awe/submit_task_decision)
       └─ AWE webhook fires → /awe/webhooks/decision
            ├─ APPROVED → core data updated
            └─ REJECTED → change request closed, no data change
```

The `changeRequest:approve` permission is required for both the `approve_change_request_for_core_data` and `reject_change_request_for_core_data` endpoints — rejection is treated as an equivalent administrative act to approval, not a lower-privilege operation.

**Beneficiary application lifecycle** (planned, not implemented):

```
DRAFT → FINAL (submitted)
```

Visible only as a comment in `application_controller.py`. The endpoint does not exist in the current OpenAPI spec.

## Dependencies

**Internal (OpenG2P):**
- `openg2p-registry-core` — shared business logic library; all three API packages import controller services, schemas, and error codes from it. The platform's real logic lives here, not in the API packages.
- `openg2p-fastapi-common` — base FastAPI framework providing `BaseController`, standard response schemas (`G2PResponse`, `G2PResponseHeader`), and error handling conventions.
- `iam-core` — IAM and RBAC integration; provides the `@require_permissions` decorator and JWT state extraction helpers (`bearer_from_request`, `requester_sub_from_request`).

**External:**
- **AWE (Approval Workflow Engine)** — separate service called via HTTP proxy for task management and calling back via HMAC-signed webhooks for terminal decisions. URL and credentials in service config.
- **IdP / Keycloak** — JWT issuer consumed by `iam_core` for staff and beneficiary authentication. Not referenced directly in the controller files.
- **PostgreSQL** — implied by the persistence pattern; no migration files were included in the provided structural files.

## Cross-layer flows

- Partner data ingestion: external partner POSTs to `/partner/ingest_data` with a `?data_model=` param → core routes the payload to the matching data model → record created or updated in the register — no flow page exists yet.
- Change request with AWE approval: staff creates a change request via the staff portal → AWE policy configuration determines routing → staff interact with the AWE task via the `/awe` proxy endpoints → AWE POSTs terminal decision to `/awe/webhooks/decision` (HMAC-verified) → core data updated — no flow page exists yet.
- DCI sync-search: DCI-protocol client POSTs an envelope to `/dci/registry/sync/search` → core queries the register → response wrapped in DCI envelope returned — no flow page exists yet.
- Beneficiary self-lookup: authenticated beneficiary POSTs to `/beneficiary_portal/get_register` or `/get_all_registers` → register metadata and structure returned — no flow page exists yet.

## Deployment shape

The monorepo's `apis/` directory contains at least three independently deployable FastAPI services: `openg2p-registry-staff-portal-api`, `openg2p-registry-partner-api`, and `openg2p-registry-bene-portal-api`. Each runs as its own process or container. All three share `openg2p-registry-core` as a Python package dependency. Helm charts and Dockerfiles were not present in the provided structural files; deployment topology detail is unavailable from these sources.

## Where to read deeper

- `raw/repos/registry-platform/apis/docs/openapi/openapi-staff-portal.json` — full staff portal endpoint catalog with request/response schemas
- `raw/repos/registry-platform/apis/docs/openapi/openapi-partner.json` — partner ingest and DCI sync-search contracts, including the `DciSearchRequestEnvelope` schema
- `raw/repos/registry-platform/apis/docs/openapi/openapi-bene-portal.json` — beneficiary portal read surface
- `raw/repos/registry-platform/apis/openg2p-registry-staff-portal-api/src/openg2p_registry_staff_portal_api/controllers/__init__.py` — full inventory of ~30 staff portal controllers
