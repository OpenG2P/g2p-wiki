---
title: PBMS — Programme & Beneficiary Management System
type: entity
slug: entity-pbms
commit_sha: 82c20f68361ef60e305b2b58ef7cd56b3ef9fedd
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
  - program-management
  - beneficiary-management
  - odoo
  - fastapi
  - celery
  - monorepo
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/pbms/blob/82c20f68361ef60e305b2b58ef7cd56b3ef9fedd/README.md
  - >-
    https://github.com/OpenG2P/pbms/blob/82c20f68361ef60e305b2b58ef7cd56b3ef9fedd/apis/openg2p-pbms-bene-portal-api/api-docs/generated/openapi.json
  - >-
    https://github.com/OpenG2P/pbms/blob/82c20f68361ef60e305b2b58ef7cd56b3ef9fedd/apis/openg2p-pbms-staff-portal-api/api-docs/generated/openapi.json
  - >-
    https://github.com/OpenG2P/pbms/blob/82c20f68361ef60e305b2b58ef7cd56b3ef9fedd/apis/openg2p-pbms-bene-portal-api/src/openg2p_pbms_bene_portal_api/controllers/benefit_program.py
  - >-
    https://github.com/OpenG2P/pbms/blob/82c20f68361ef60e305b2b58ef7cd56b3ef9fedd/apis/openg2p-pbms-staff-portal-api/src/openg2p_pbms_staff_portal_api/controllers/beneficiary_search.py
  - >-
    https://github.com/OpenG2P/pbms/blob/82c20f68361ef60e305b2b58ef7cd56b3ef9fedd/apis/openg2p-pbms-staff-portal-api/src/openg2p_pbms_staff_portal_api/controllers/disbursement.py
  - >-
    https://github.com/OpenG2P/pbms/blob/82c20f68361ef60e305b2b58ef7cd56b3ef9fedd/apis/openg2p-pbms-staff-portal-api/src/openg2p_pbms_staff_portal_api/controllers/summary.py
  - >-
    https://github.com/OpenG2P/pbms/blob/82c20f68361ef60e305b2b58ef7cd56b3ef9fedd/odoo/community-addons/formio/controllers/backend.py
  - >-
    https://github.com/OpenG2P/pbms/blob/82c20f68361ef60e305b2b58ef7cd56b3ef9fedd/odoo/community-addons/formio/controllers/portal.py
  - >-
    https://github.com/OpenG2P/pbms/blob/82c20f68361ef60e305b2b58ef7cd56b3ef9fedd/odoo/community-addons/formio/controllers/public.py
---
## Purpose

PBMS (Programme & Beneficiary Management System) is the consolidated monorepo that implements OpenG2P's core social-protection programme logic: defining benefit programmes, determining eligibility, enrolling beneficiaries, and disbursing payments. It brings together an Odoo layer (UI, admin, business models), a decoupled FastAPI layer (Beneficiary Portal API and Staff Portal API), a Celery-based background-task engine (for long-running eligibility and disbursement jobs), and a single Helm chart that deploys the whole stack. The monorepo consolidation is explicit in the README — what were previously separate components now share a single repo, a single CI pipeline, and a single Helm release.

## Public surface

PBMS exposes three distinct surfaces, each with a different audience and auth pattern:

**Beneficiary Portal API** (`openg2p-pbms-bene-portal-api`) — 3 POST endpoints under the `/benefit_program/` group. All require a JWT Bearer token; the `auth_credentials.sub` claim is extracted as the beneficiary identity and passed into the service layer. The three endpoints let a citizen discover which programmes they are enrolled in, list all available programmes, and fetch detail for one programme. RPC-shaped (all POST), no REST resource semantics. Full spec in `apis/openg2p-pbms-bene-portal-api/api-docs/generated/openapi.json`.

**Staff Portal / Background-Task API** (`openg2p-pbms-staff-portal-api`) — 5 POST endpoints in 3 controller groups: eligibility summary (`/summary`), disbursement processing (`/disbursement_envelope`, `/disbursement_batch`), and beneficiary search (`/search_beneficiaries`). The OpenAPI tags on all five endpoints read "PBMS Background Task …", signalling that this surface is the processing endpoint called by Celery workers during background task execution, not a direct user-facing CRUD API. No explicit JWT auth middleware is wired at the controller level (unlike the bene-portal). Full spec in `apis/openg2p-pbms-staff-portal-api/api-docs/generated/openapi.json`.

**Odoo web layer** — the Odoo image exposes standard Odoo HTTP routes plus community add-on routes: `formio` (form builder at `/formio/builder/`, portal intake at `/my/formio`, public forms at `/formio/public/`), file-storage for form attachments (`/formio/storage/filestore`), and a GraphQL demo endpoint (`/graphql/demo`, `/graphiql/demo`). The formio surface supports three auth tiers — authenticated internal users, portal users, and fully public/unauthenticated form submission.

## Data model

The data model spans two persistence layers (Odoo PostgreSQL and whatever the FastAPI/bg-task models reference):

- **Benefit Programme** — the programme definition (eligibility criteria, entitlements). Owned by the Odoo layer; the Beneficiary Portal API projects a read-only view of it for citizens.
- **Beneficiary / Registrant** — person records enrolled in programmes. The `BeneficiarySearchRequest/Response` schema in the staff API suggests beneficiary lookup is a first-class background-task operation, likely bridging to a connected Social Registry.
- **Disbursement Envelope** — a top-level grouping that organises a payment run. The envelope/batch split (`DisbursementEnvelopeRequest` → `DisbursementBatchRequest`) suggests a two-level hierarchy: one envelope contains multiple batches.
- **Disbursement Batch** — a sub-unit of a payment run, processed independently by the background-task engine.
- **formio.builder / formio.form** — dynamic intake form definitions and submissions, stored in Odoo. The builder carries a schema (JSON) and lifecycle state; the form records submission data and carry their own state machine (see § State and lifecycle).

Exact column definitions are in the Odoo migration files and the `openg2p_bg_task_models` / `openg2p_pbms_models` Python packages (not present in this structural extract).

## Rationale

**Monorepo consolidation** — the README explicitly frames PBMS as a "consolidated monorepo bringing together" previously separate components. This choice eliminates cross-repo version skew for a system where the Odoo modules, the FastAPI services, and the Celery workers must be deployed together and share schema assumptions.

**Odoo + FastAPI hybrid** — Odoo handles the admin UI, permission model, and business-rule authoring (programmes, eligibility rules, formio forms). FastAPI handles programmatic API access at scale (beneficiary self-service, background task callbacks). Keeping them separate avoids forcing JSON-API clients through Odoo's RPC interface.

**Celery background tasks** — eligibility checks and disbursements are long-running, fan-out operations unsuited to synchronous HTTP. Celery beat producers schedule work; Celery workers execute it and call back into the staff-portal FastAPI endpoints. This is why those endpoints carry "Background Task" tags — they are the processing surface, not the UI surface.

**Licensing split** — Odoo modules under `odoo/` are LGPL-3.0 (required by Odoo's copyleft terms); all other code (`core/`, `extensions/`, `apis/`, `docker/`, `deployment/`) is MPL-2.0. The layout explicitly separates these paths so the license boundary is structurally enforced.

## State and lifecycle

**formio.form** (intake forms): `DRAFT → COMPLETE`, with an `ERROR` terminal state written on submission failure. The `saveDraft` flag in the submit payload drives the `DRAFT` branch; absence of it with a `submit` signal drives `COMPLETE`. The `after_submit()` / `after_save_draft()` hooks on the model trigger downstream Odoo automation.

**formio.builder**: carries a `STATE_CURRENT` state (visible as the `portal` domain filter `state = STATE_CURRENT`), implying at minimum a draft/archived lifecycle around the current published version.

**Disbursement lifecycle**: the envelope/batch split implies a multi-step state machine for payment runs, but the states are not visible in the structural files provided. The `DisbursementEnvelopeResponse` and `DisbursementBatchResponse` schemas likely carry status fields — see the `openg2p_bg_task_models` package for the authoritative state machine.

## Dependencies

**Internal (other OpenG2P entities):**
- Social Registry — the `search_beneficiaries` endpoint and `extensions/` (registry adapter extensions) suggest PBMS queries a connected registry for beneficiary data. The exact integration point is in `extensions/` which is not present in this extract.
- `openg2p-fastapi-common` — shared FastAPI base library, tracked at `develop` branch.
- `openg2p_fastapi_auth` / `openg2p_fastapi_auth_models` — JWT authentication library used by the Beneficiary Portal API.
- `openg2p_pbms_models` — shared schema/error definitions used by both the bene and staff portal APIs.
- `openg2p_bg_task_models` — background-task schema definitions (request/response envelopes, exceptions) used by the staff portal API.

**External:**
- Odoo (community edition) — ORM, web framework, permission model, portal.
- PostgreSQL — Odoo's primary datastore.
- Celery + message broker (Redis or RabbitMQ implied by beat/worker split) — async task queue.
- Keycloak (or compatible OIDC IdP) — JWT issuer for the Beneficiary Portal API's `JwtBearerAuth` scheme.

## Cross-layer flows

- Beneficiary self-service programme lookup (citizen authenticates → Beneficiary Portal API → Odoo benefit programme models) — no flow page exists yet.
- Eligibility check background task (Odoo triggers → Celery beat → Celery worker → staff-portal-api `/summary`) — no flow page exists yet.
- Disbursement run (Odoo programme manager initiates → Celery workers → `/disbursement_envelope` → `/disbursement_batch` → payment system) — no flow page exists yet.
- Intake form submission (citizen fills formio public/portal form → `formio.form` write → Odoo after_submit hook → programme processing) — no flow page exists yet.

## Deployment shape

Five Docker images, one Helm chart:

| Image | Role |
|---|---|
| `openg2p-pbms-core` | Odoo instance |
| `openg2p-pbms-staff-portal-api` | Staff/background-task FastAPI service |
| `openg2p-pbms-bene-portal-api` | Beneficiary Portal FastAPI service |
| `openg2p-pbms-bg-task-celery-workers` | Celery task consumers |
| `openg2p-pbms-bg-task-celery-beat-producers` | Celery scheduled-task producers |

All five are built by `.github/workflows/` and tagged with the branch name (`develop` → `:develop`). The single Helm chart at `deployment/charts/openg2p-pbms` installs the full stack; chart versions are published to `openg2p-helm` as `0.0.0-develop.<run-number>` for the develop branch. Point at `deployment/charts/openg2p-pbms` for values and resource configuration — do not duplicate here.

## Where to read deeper

- `raw/repos/pbms/README.md` — monorepo layout and image registry overview.
- `raw/repos/pbms/apis/openg2p-pbms-bene-portal-api/api-docs/generated/openapi.json` — full Beneficiary Portal API spec.
- `raw/repos/pbms/apis/openg2p-pbms-staff-portal-api/api-docs/generated/openapi.json` — full Staff Portal / Background-Task API spec.
- `raw/repos/pbms/apis/openg2p-pbms-bene-portal-api/src/openg2p_pbms_bene_portal_api/controllers/benefit_program.py` — JWT auth wiring and bene-portal controller logic.
- `raw/repos/pbms/apis/openg2p-pbms-staff-portal-api/src/openg2p_pbms_staff_portal_api/controllers/` — disbursement and search controller logic; shows BGTask exception handling pattern.
- `raw/repos/pbms/odoo/community-addons/formio/controllers/` — formio form state machine (backend.py, portal.py, public.py).
- `deployment/charts/openg2p-pbms` — Helm chart for production deployment configuration.
