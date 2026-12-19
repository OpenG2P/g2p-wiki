---
title: PBMS — Programme & Beneficiary Management System
type: entity
slug: entity-pbms
commit_sha: 5b5e6f76c18989b9ea034e36ef458eaea383eae0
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
related:
  - entity-g2p-bridge
  - entity-g2p-bridge-connectors
  - entity-national-social-registry
  - entity-openg2p-helm
  - entity-openg2p-deployment
tags:
  - pbms
  - programmes
  - beneficiary-management
  - disbursement
  - eligibility
  - entitlement
  - odoo
  - fastapi
  - celery
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/pbms/blob/5b5e6f76c18989b9ea034e36ef458eaea383eae0/README.md
  - >-
    https://github.com/OpenG2P/pbms/blob/5b5e6f76c18989b9ea034e36ef458eaea383eae0/apis/openg2p-pbms-bene-portal-api/api-docs/generated/openapi.json
  - >-
    https://github.com/OpenG2P/pbms/blob/5b5e6f76c18989b9ea034e36ef458eaea383eae0/apis/openg2p-pbms-staff-portal-api/api-docs/generated/openapi.json
  - >-
    https://github.com/OpenG2P/pbms/blob/5b5e6f76c18989b9ea034e36ef458eaea383eae0/apis/openg2p-pbms-bene-portal-api/src/openg2p_pbms_bene_portal_api/controllers/benefit_program.py
  - >-
    https://github.com/OpenG2P/pbms/blob/5b5e6f76c18989b9ea034e36ef458eaea383eae0/apis/openg2p-pbms-staff-portal-api/src/openg2p_pbms_staff_portal_api/controllers/beneficiary_search.py
  - >-
    https://github.com/OpenG2P/pbms/blob/5b5e6f76c18989b9ea034e36ef458eaea383eae0/apis/openg2p-pbms-staff-portal-api/src/openg2p_pbms_staff_portal_api/controllers/disbursement.py
  - >-
    https://github.com/OpenG2P/pbms/blob/5b5e6f76c18989b9ea034e36ef458eaea383eae0/apis/openg2p-pbms-staff-portal-api/src/openg2p_pbms_staff_portal_api/controllers/summary.py
input_hash: d893e0a39eb2adc657308b310ae5eae80b88b14db1ba2998054ca0c5cbd08c73
---
## Purpose

PBMS is the Programme & Beneficiary Management System — the operational core of OpenG2P that manages the full lifecycle of social-protection programmes, from programme configuration and beneficiary registration through eligibility assessment, entitlement calculation, and payment disbursement. It is structured as a monorepo that consolidates Odoo modules (programme management, access control), a decoupled background-task engine running on Celery, two FastAPI services (staff portal and beneficiary self-service portal), Docker packaging, and a single Kubernetes Helm chart. The Odoo layer is the system of record and UI for programme staff; the FastAPI layer provides performant, authenticated APIs consumed by front-end portals and internal task workers.

## Public surface

**Beneficiary Portal API** (~4 POST endpoints, 1 GET health probe): a single controller group (`/benefit_program/`) that lets an authenticated beneficiary discover which programmes they are enrolled in, browse all available programmes, and retrieve detail for a specific programme. All POST endpoints require a JWT Bearer token via `AuthFactory()`; the beneficiary identity is extracted from the token's `sub` claim rather than passed as a request parameter — this is the canonical auth pattern for beneficiary-facing APIs in this stack. Full spec at `raw/repos/pbms/apis/openg2p-pbms-bene-portal-api/api-docs/generated/openapi.json`.

**Staff Portal API** (~5 POST endpoints, 1 GET health probe): three controller groups covering background-task operations — `BeneficiarySearchController`, `DisbursementController` (envelope and batch operations), and `SummaryController` (eligibility/enrolment summary). Unlike the beneficiary portal, these controllers carry no JWT decorators; requests arrive via the `openg2p_bg_task_models` envelope schema (`request_body.request_payload`). This marks the Staff Portal API as an **internal service-to-service API** called by Celery workers, not by external clients. Full spec at `raw/repos/pbms/apis/openg2p-pbms-staff-portal-api/api-docs/generated/openapi.json`.

Notable design signal: the two APIs have inverted auth postures — beneficiary portal is externally hardened (JWT), staff portal is network-trust (no auth at the HTTP layer, presumed to run behind internal service mesh or Kubernetes network policy).

## Data model

Structural files provide model references but no migration files; point at the `openg2p_pbms_models` and `openg2p_bg_task_models` Python packages for authoritative schema.

Inferred ownership from imports and controller semantics:
- **Programme** — the configurable benefit scheme an operator creates. Owned by the Odoo `g2p_pbms` module; configuration, targeting rules, and benefit definitions live here.
- **Programme membership / access** — which registrants are enrolled in which programme; controlled by `g2p_pbms_program_access`. The `/benefit_program/get_my_programs` endpoint queries this via `beneficiary_id`.
- **Background task records** — task-queue state for long-running operations (disbursement, search); owned by `core/` layer, schema in `openg2p_bg_task_models`.
- **Disbursement envelope and batch** — a two-tier payment structure: an envelope aggregates an entire programme's disbursement cycle; batches are the sub-units sent to the payment gateway. This hierarchy is reflected directly in the Staff Portal API's two disbursement endpoints.
- **formio forms** — intake and application forms with `DRAFT → COMPLETE` (or `ERROR`) lifecycle, stored in Odoo. The `formio` community addon allows form schemas to be configured by operators without code changes.

## Rationale

The monorepo consolidates what were historically separate concerns into one versioned unit. Odoo provides the ERP backbone — module system, ORM, portal, workflow engine — which programme staff rely on; this is not replaceable without a large rebuild. FastAPI services are layered on top for two distinct reasons: the beneficiary self-service portal needs a lightweight, low-latency API that is awkward to build on Odoo's HTTP layer, and background tasks (eligibility runs, disbursement batches) need to be decoupled from synchronous request handling. Celery with beat handles the latter, dispatching work and routing results back through the Staff Portal API.

The **base-image + connector extension** pattern (`pbms-odoo-base`, `pbms-celery-base`, `pbms-staff-api-base` are all extended by `pbms-connectors`) deliberately separates the platform-neutral core from deployment-specific integrations (payment connectors, ID system adapters), so the upstream base can be versioned and updated without breaking connector customisations.

The two-tier disbursement model (envelope → batch) is shaped by real-world payment-processor constraints: batches are the unit the payment gateway accepts, envelopes are the programme-management unit that may be split across multiple batches for size, error-handling, or phased release reasons.

## State and lifecycle

**Form submission** (Odoo `formio` layer): `DRAFT → COMPLETE`, with `ERROR` as a terminal failure state written on exception during `form.after_submit()`.

**Disbursement cycle** (inferred from API structure): a programme disbursement moves through envelope creation → batch partitioning → batch dispatch via G2P Bridge. Batch-level state transitions are owned by the Core + Bridge layer; the Staff Portal API exposes query endpoints for current state rather than driving transitions directly.

**Beneficiary programme membership**: enrolment and eligibility states are owned by Odoo (`g2p_pbms`/`g2p_pbms_program_access`) but are not visible in the provided structural files. Likely mirrors a `DRAFT → ENROLLED → EXITED` or similar pattern standard across OpenG2P registry modules.

## Dependencies

**Internal (OpenG2P)**:
- G2P Bridge / G2P Bridge Connectors — receives disbursement envelopes and batches for payment processing
- National Social Registry — beneficiary records referenced during programme enrolment and search
- OpenG2P Helm — PBMS Helm chart is published to and installed from openg2p-helm

**External**:
- Odoo (ERP framework) — provides ORM, portal, workflow; pinned to Odoo version assumed from community addons
- Celery + message broker (Redis or RabbitMQ, not specified in structural files) — background task dispatch and scheduling
- PostgreSQL — Odoo standard backing store
- `openg2p-fastapi-common` — shared FastAPI base classes (`BaseController`, settings pattern)
- `openg2p-fastapi-auth` — `AuthFactory()` JWT validation for beneficiary API
- `openg2p-pbms-models` — shared Pydantic schemas across portal and task layers
- `openg2p-bg-task-models` — envelope/response schemas for the background-task API protocol

## Cross-layer flows

- Beneficiary self-service programme discovery (login → JWT → Bene Portal API → Odoo programme membership) — no flow page exists yet
- Disbursement cycle (programme trigger → Celery beat → eligibility/entitlement → envelope creation → batch dispatch → G2P Bridge) — no flow page exists yet
- [[flow-bridge-spar-resolution]] — SPAR financial-address resolution is invoked during disbursement batch construction when beneficiary bank/wallet addresses must be resolved

## Deployment shape

Four Docker images, all built from the monorepo by GitHub Actions workflows:

| Image | Role |
|---|---|
| `openg2p-pbms-odoo-base` | Odoo ERP + PBMS modules; extended by pbms-connectors |
| `openg2p-pbms-celery-base` | Celery worker or beat, selected by `CELERY_APP` env var; extended by pbms-connectors |
| `openg2p-pbms-staff-api-base` | Staff Portal FastAPI service; extended by pbms-connectors |
| `openg2p-pbms-beneficiary-api` | Beneficiary Portal FastAPI service; deployed as-is |

The `-base` suffix convention signals that these images are intermediate layers: `pbms-connectors` provides the deployment-ready images by installing connector modules on top. Only the beneficiary API is a leaf image deployable directly.

Kubernetes packaging: single Helm chart at `deployment/charts/openg2p-pbms-platform`. Versioning is branch-driven (`develop` → `0.0.0-develop.<run-number>`). The chart is not installed directly from this repo — the entry point for operators is `openg2p-pbms` from `pbms-connectors`, which declares this chart as a dependency.

Point at `deployment/charts/openg2p-pbms-platform` for values schema and service topology; do not duplicate.

## Where to read deeper

- `raw/repos/pbms/README.md` — monorepo layout and image naming
- `raw/repos/pbms/apis/openg2p-pbms-bene-portal-api/api-docs/generated/openapi.json` — Beneficiary Portal API full spec
- `raw/repos/pbms/apis/openg2p-pbms-staff-portal-api/api-docs/generated/openapi.json` — Staff Portal (background-task) API full spec
- `raw/repos/pbms/apis/openg2p-pbms-bene-portal-api/src/openg2p_pbms_bene_portal_api/controllers/benefit_program.py` — JWT auth pattern and beneficiary identity extraction
- `raw/repos/pbms/apis/openg2p-pbms-staff-portal-api/src/openg2p_pbms_staff_portal_api/controllers/disbursement.py` — envelope/batch disbursement two-tier pattern
- `deployment/charts/openg2p-pbms-platform/` — Kubernetes service topology and config surface
