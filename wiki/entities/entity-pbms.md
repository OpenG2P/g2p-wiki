---
title: Programme & Beneficiary Management System (PBMS)
type: entity
slug: entity-pbms
commit_sha: 9129bbd4fb4f73fa37af929a44a7124071d845f3
sources:
  - raw/repos/pbms/README.md
  - >-
    raw/repos/pbms/apis/openg2p-pbms-bene-portal-api/api-docs/generated/openapi.json
  - >-
    raw/repos/pbms/apis/openg2p-pbms-staff-portal-api/api-docs/generated/openapi.json
  - >-
    raw/repos/pbms/apis/openg2p-pbms-bene-portal-api/src/openg2p_pbms_bene_portal_api/controllers/benefit_program.py
  - >-
    raw/repos/pbms/apis/openg2p-pbms-staff-portal-api/src/openg2p_pbms_staff_portal_api/controllers/beneficiary_search.py
  - >-
    raw/repos/pbms/apis/openg2p-pbms-staff-portal-api/src/openg2p_pbms_staff_portal_api/controllers/disbursement.py
  - >-
    raw/repos/pbms/apis/openg2p-pbms-staff-portal-api/src/openg2p_pbms_staff_portal_api/controllers/summary.py
  - raw/repos/pbms/odoo/community-addons/formio/controllers/backend.py
  - raw/repos/pbms/odoo/community-addons/formio/controllers/portal.py
  - raw/repos/pbms/odoo/community-addons/formio/controllers/public.py
related: []
tags:
  - pbms
  - programme-management
  - beneficiary-management
  - monorepo
  - odoo
  - fastapi
  - celery
  - eligibility
  - entitlement
  - disbursement
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/pbms/blob/9129bbd4fb4f73fa37af929a44a7124071d845f3/README.md
  - >-
    https://github.com/OpenG2P/pbms/blob/9129bbd4fb4f73fa37af929a44a7124071d845f3/apis/openg2p-pbms-bene-portal-api/api-docs/generated/openapi.json
  - >-
    https://github.com/OpenG2P/pbms/blob/9129bbd4fb4f73fa37af929a44a7124071d845f3/apis/openg2p-pbms-staff-portal-api/api-docs/generated/openapi.json
  - >-
    https://github.com/OpenG2P/pbms/blob/9129bbd4fb4f73fa37af929a44a7124071d845f3/apis/openg2p-pbms-bene-portal-api/src/openg2p_pbms_bene_portal_api/controllers/benefit_program.py
  - >-
    https://github.com/OpenG2P/pbms/blob/9129bbd4fb4f73fa37af929a44a7124071d845f3/apis/openg2p-pbms-staff-portal-api/src/openg2p_pbms_staff_portal_api/controllers/beneficiary_search.py
  - >-
    https://github.com/OpenG2P/pbms/blob/9129bbd4fb4f73fa37af929a44a7124071d845f3/apis/openg2p-pbms-staff-portal-api/src/openg2p_pbms_staff_portal_api/controllers/disbursement.py
  - >-
    https://github.com/OpenG2P/pbms/blob/9129bbd4fb4f73fa37af929a44a7124071d845f3/apis/openg2p-pbms-staff-portal-api/src/openg2p_pbms_staff_portal_api/controllers/summary.py
  - >-
    https://github.com/OpenG2P/pbms/blob/9129bbd4fb4f73fa37af929a44a7124071d845f3/odoo/community-addons/formio/controllers/backend.py
  - >-
    https://github.com/OpenG2P/pbms/blob/9129bbd4fb4f73fa37af929a44a7124071d845f3/odoo/community-addons/formio/controllers/portal.py
  - >-
    https://github.com/OpenG2P/pbms/blob/9129bbd4fb4f73fa37af929a44a7124071d845f3/odoo/community-addons/formio/controllers/public.py
---
## Purpose

PBMS (Programme & Beneficiary Management System) is OpenG2P's consolidated monorepo for managing social protection programmes end-to-end: defining programmes, assessing beneficiary eligibility and entitlement, processing disbursements, and exposing programme data to both staff and beneficiaries. It packages together the Odoo-based programme workflow engine, a decoupled async eligibility/entitlement engine (Celery), two FastAPI portal services, Docker images, and a single Helm chart. PBMS sits between the social registry (which holds beneficiary identity and demographic data) and the payment bridge (which executes disbursements), acting as the orchestration layer for the entire benefit lifecycle.

## Public surface

PBMS exposes three distinct API surfaces:

**Beneficiary Portal API** (`openg2p-pbms-bene-portal-api`) — 3 POST endpoints under `/benefit_program/`, all requiring JWT bearer auth (`AuthFactory` with `auth_credentials.sub` as the beneficiary identity). Queries are beneficiary-scoped: a beneficiary can list only programmes they are enrolled in, list all available programmes, or retrieve a single programme's details. The API intentionally returns success-shaped responses even on errors, wrapping failures in the response model rather than using HTTP error codes. Full spec: `raw/repos/pbms/apis/openg2p-pbms-bene-portal-api/api-docs/generated/openapi.json`.

**Staff Portal API** (`openg2p-pbms-staff-portal-api`) — ~5 POST endpoints across 3 controller groups, all labelled as "Background Task" operations:
- `POST /summary` — retrieve eligibility/programme summary (notably uses a nested `request_body.request_payload` envelope, consistent with the `openg2p_bg_task_models` contract)
- `POST /disbursement_envelope` and `POST /disbursement_batch` — trigger or retrieve disbursement processing units; the envelope/batch split distinguishes the grouping level of a disbursement run
- `POST /search_beneficiaries` — search across beneficiary records

The "Background Task" tag on all staff portal endpoints is significant: these are the FastAPI-side counterparts to Celery-dispatched work, not a conventional CRUD staff UI. Full spec: `raw/repos/pbms/apis/openg2p-pbms-staff-portal-api/api-docs/generated/openapi.json`.

**Odoo HTTP controllers** — the Odoo layer bundles several community add-ons with their own HTTP surfaces: `formio` (form builder, portal forms, public forms, file storage), `graphql_base`/`graphql_demo` (GraphQL endpoint at `/graphql/demo`), `endpoint_route_handler` (dynamic route registration), and `password_security`. These are Odoo-session-authenticated and serve the Odoo web client and portal.

## Data model

PBMS owns its data across two persistence zones: Odoo's PostgreSQL (programme definitions, enrolment records, entitlement calculations, formio builder/form instances) and the background-task engine's data store (disbursement envelopes and batches, beneficiary search results, task state).

Key entity roles (structural files do not expose migration details; see source for schema):
- **Programme** — the top-level programme definition, holds eligibility criteria, entitlement rules, and disbursement configuration
- **Beneficiary enrolment** — the relationship between a registered individual and a programme, carrying eligibility assessment outcome and entitlement amount
- **Disbursement envelope** — a grouping of disbursements for a programme cycle; the coarse unit the payment bridge receives
- **Disbursement batch** — a finer subdivision within an envelope, used to parallelise or retry payment processing
- **formio.builder / formio.form** — form schema definitions and per-instance submission records, used for intake and data collection; carry `STATE_DRAFT → STATE_COMPLETE` lifecycle

The envelope → batch hierarchy is visible in the staff portal API's two disbursement endpoints and their distinct request/response schemas from `openg2p_bg_task_models`.

## Rationale

The monorepo consolidates what the README describes as previously separate concerns: Odoo modules, the decoupled eligibility/entitlement engine, portal APIs, and deployment. The consolidation into a single repo with one Helm chart reflects operational maturity — a single versioned artefact is easier to deploy and keep internally consistent.

The choice to run eligibility/entitlement processing as a Celery background-task engine (separate from Odoo's request/response cycle) addresses Odoo's inherent synchrony: eligibility assessment across large registries is a bulk compute workload that would block Odoo workers for unacceptable durations. The FastAPI staff portal API is, in effect, a task-dispatch and result-query layer over this async engine, not a traditional REST CRUD surface.

Splitting the portal into two FastAPI services (staff vs beneficiary) rather than a single multi-tenant API enforces separate auth domains — beneficiary-facing endpoints are individually JWT-scoped to the caller's identity, while staff endpoints operate without per-call beneficiary scoping (the background-task layer handles authorisation internally).

## State and lifecycle

Formio form instances carry a two-state machine visible in the bundled `formio` add-on: `DRAFT → COMPLETE`, with an `ERROR` terminal state on failed submission. This governs intake form submissions attached to programme enrolments.

Disbursement processing implies an envelope/batch lifecycle (created → processed → settled/failed), but the specific states are defined in `openg2p_bg_task_models` (an external shared-models package) and are not visible in these structural files.

## Dependencies

**Internal OpenG2P:**
- `openg2p_fastapi_common` — FastAPI base framework for both portal APIs
- `openg2p_fastapi_auth` / `openg2p_fastapi_auth_models` — JWT bearer authentication layer
- `openg2p_pbms_models` — shared PBMS domain schemas (benefit program request/response, PBMSException)
- `openg2p_bg_task_models` — shared background-task schemas for disbursement and beneficiary search contracts

**External:**
- Odoo (ERP platform, version not pinned in visible files) — core programme workflow engine
- Celery — async task execution (workers and beat producers are separate Docker images)
- PostgreSQL — Odoo persistence and background-task store
- A compatible identity provider for JWT issuance (consumed by `AuthFactory`)

External library tracking follows the `develop` branch of `openg2p-fastapi-common` and related packages.

## Cross-layer flows

- Beneficiary portal programme lookup flow — beneficiary authenticates via IdP, calls Bene Portal API to discover programmes and enrolment status — no flow page exists yet
- Staff-triggered disbursement flow — Odoo initiates disbursement via Staff Portal API, Celery workers process envelope/batch, payment bridge receives grouped disbursement — no flow page exists yet
- Eligibility assessment flow — programme enrolment triggers background-task eligibility engine, result written back to Odoo enrolment record — no flow page exists yet

## Deployment shape

PBMS deploys as five images from a single Helm chart (`deployment/charts/openg2p-pbms`):

| Image | Role |
|---|---|
| `openg2p-pbms-core` | Odoo application server |
| `openg2p-pbms-staff-portal-api` | FastAPI background-task API for staff/system use |
| `openg2p-pbms-bene-portal-api` | FastAPI API for beneficiary self-service |
| `openg2p-pbms-bg-task-celery-workers` | Celery task executors |
| `openg2p-pbms-bg-task-celery-beat-producers` | Celery beat schedulers |

All images are built by `.github/workflows/` and tagged from the branch name (e.g., `develop` → `:develop`). Chart versions are published to openg2p-helm with the pattern `0.0.0-develop.<run-number>`.

See `deployment/charts/openg2p-pbms` for values files and `docker/` for Dockerfiles.

## Where to read deeper

- `raw/repos/pbms/README.md` — monorepo layout, image names, Helm install command
- `raw/repos/pbms/apis/openg2p-pbms-bene-portal-api/api-docs/generated/openapi.json` — Beneficiary Portal API full spec
- `raw/repos/pbms/apis/openg2p-pbms-staff-portal-api/api-docs/generated/openapi.json` — Staff Portal API full spec (background-task surface)
- `raw/repos/pbms/apis/openg2p-pbms-bene-portal-api/src/openg2p_pbms_bene_portal_api/controllers/benefit_program.py` — beneficiary-scoped auth pattern and error-wrapping convention
- `raw/repos/pbms/apis/openg2p-pbms-staff-portal-api/src/openg2p_pbms_staff_portal_api/controllers/disbursement.py` — envelope/batch split and bg-task response construction
- `raw/repos/pbms/deployment/charts/openg2p-pbms` — Helm chart (values, service topology)
- `raw/repos/pbms/docker/` — Dockerfiles for each image
