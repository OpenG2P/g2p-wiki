---
title: PBMS — Programme & Beneficiary Management System
type: entity
slug: entity-pbms
commit_sha: b708a1468e3747d5ec4480f62a2e0ed3938e2e3a
sources:
  - raw/repos/pbms/README.md
  - >-
    raw/repos/pbms/apis/openg2p-pbms-bene-portal-api/api-docs/generated/openapi.json
  - >-
    raw/repos/pbms/apis/openg2p-pbms-staff-portal-api/api-docs/generated/openapi.json
  - >-
    raw/repos/pbms/apis/openg2p-pbms-bene-portal-api/src/openg2p_pbms_bene_portal_api/controllers/__init__.py
  - >-
    raw/repos/pbms/apis/openg2p-pbms-bene-portal-api/src/openg2p_pbms_bene_portal_api/controllers/benefit_program.py
  - >-
    raw/repos/pbms/apis/openg2p-pbms-staff-portal-api/src/openg2p_pbms_staff_portal_api/controllers/__init__.py
  - >-
    raw/repos/pbms/apis/openg2p-pbms-staff-portal-api/src/openg2p_pbms_staff_portal_api/controllers/beneficiary_search.py
  - >-
    raw/repos/pbms/apis/openg2p-pbms-staff-portal-api/src/openg2p_pbms_staff_portal_api/controllers/disbursement.py
  - >-
    raw/repos/pbms/apis/openg2p-pbms-staff-portal-api/src/openg2p_pbms_staff_portal_api/controllers/summary.py
  - raw/repos/pbms/odoo/community-addons/formio/controllers/backend.py
  - raw/repos/pbms/odoo/community-addons/formio/controllers/portal.py
  - raw/repos/pbms/odoo/community-addons/formio/controllers/public.py
  - raw/repos/pbms/odoo/community-addons/graphql_base/controllers/main.py
related: []
tags:
  - pbms
  - programs
  - benefits
  - disbursement
  - odoo
  - fastapi
  - celery
  - monorepo
created: 2026-12-25T00:00:00.000Z
updated: 2026-12-25T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/pbms/blob/b708a1468e3747d5ec4480f62a2e0ed3938e2e3a/README.md
  - >-
    https://github.com/OpenG2P/pbms/blob/b708a1468e3747d5ec4480f62a2e0ed3938e2e3a/apis/openg2p-pbms-bene-portal-api/api-docs/generated/openapi.json
  - >-
    https://github.com/OpenG2P/pbms/blob/b708a1468e3747d5ec4480f62a2e0ed3938e2e3a/apis/openg2p-pbms-staff-portal-api/api-docs/generated/openapi.json
  - >-
    https://github.com/OpenG2P/pbms/blob/b708a1468e3747d5ec4480f62a2e0ed3938e2e3a/apis/openg2p-pbms-bene-portal-api/src/openg2p_pbms_bene_portal_api/controllers/__init__.py
  - >-
    https://github.com/OpenG2P/pbms/blob/b708a1468e3747d5ec4480f62a2e0ed3938e2e3a/apis/openg2p-pbms-bene-portal-api/src/openg2p_pbms_bene_portal_api/controllers/benefit_program.py
  - >-
    https://github.com/OpenG2P/pbms/blob/b708a1468e3747d5ec4480f62a2e0ed3938e2e3a/apis/openg2p-pbms-staff-portal-api/src/openg2p_pbms_staff_portal_api/controllers/__init__.py
  - >-
    https://github.com/OpenG2P/pbms/blob/b708a1468e3747d5ec4480f62a2e0ed3938e2e3a/apis/openg2p-pbms-staff-portal-api/src/openg2p_pbms_staff_portal_api/controllers/beneficiary_search.py
  - >-
    https://github.com/OpenG2P/pbms/blob/b708a1468e3747d5ec4480f62a2e0ed3938e2e3a/apis/openg2p-pbms-staff-portal-api/src/openg2p_pbms_staff_portal_api/controllers/disbursement.py
  - >-
    https://github.com/OpenG2P/pbms/blob/b708a1468e3747d5ec4480f62a2e0ed3938e2e3a/apis/openg2p-pbms-staff-portal-api/src/openg2p_pbms_staff_portal_api/controllers/summary.py
  - >-
    https://github.com/OpenG2P/pbms/blob/b708a1468e3747d5ec4480f62a2e0ed3938e2e3a/odoo/community-addons/formio/controllers/backend.py
  - >-
    https://github.com/OpenG2P/pbms/blob/b708a1468e3747d5ec4480f62a2e0ed3938e2e3a/odoo/community-addons/formio/controllers/portal.py
  - >-
    https://github.com/OpenG2P/pbms/blob/b708a1468e3747d5ec4480f62a2e0ed3938e2e3a/odoo/community-addons/formio/controllers/public.py
  - >-
    https://github.com/OpenG2P/pbms/blob/b708a1468e3747d5ec4480f62a2e0ed3938e2e3a/odoo/community-addons/graphql_base/controllers/main.py
input_hash: 846a3db491e78bfd7b5abf8562d37dacceba4183d0debbaf21a4bf5a37a0b457
---
## Purpose

PBMS (Programme & Beneficiary Management System) is the central operational platform in the OpenG2P stack for managing the full lifecycle of social benefit delivery: defining programs, enrolling beneficiaries, running eligibility and entitlement determinations, and triggering disbursements. It is structured as a consolidated monorepo that ships Odoo modules (the data model and case-management UI), a decoupled background-task engine running on Celery, two FastAPI portal services (one for staff, one for beneficiaries), Docker packaging for all runtimes, and a single Helm chart for deployment. Downstream, site-specific payment connectors are layered on via a sibling `pbms-connectors` repository that extends the `-base` images this repo publishes.

## Public surface

Three distinct API surfaces:

**Beneficiary Portal API** (`apis/openg2p-pbms-bene-portal-api`) — 3 POST endpoints under `/benefit_program/` (get_my_programs, get_all_programs, get_program), plus a `/ping` health check. All three are gated by `@requires_auth` from `iam_core`; the authenticated subject claim (`auth.sub`) is extracted from the JWT and used directly as the beneficiary identifier when querying the program service. This means PBMS trusts the IdP's subject identifier to resolve to a beneficiary record — no secondary lookup or cross-reference step is exposed. Full spec: [`apis/openg2p-pbms-bene-portal-api/api-docs/generated/openapi.json`](https://github.com/OpenG2P/pbms/blob/develop/apis/openg2p-pbms-bene-portal-api/api-docs/generated/openapi.json).

**Staff Portal API** (`apis/openg2p-pbms-staff-portal-api`) — 5 POST endpoints across three groups: Background Task Summary (`/summary`), Background Task Disbursement (`/disbursement_envelope`, `/disbursement_batch`), and Background Task Beneficiary Search (`/search_beneficiaries`). Notably, these controllers do **not** apply `@requires_auth` decorators — the API is shaped as an internal HTTP facade over the Celery background-task engine, intended to be called from within the platform (by Odoo or orchestration code) rather than directly by browser clients. Full spec: [`apis/openg2p-pbms-staff-portal-api/api-docs/generated/openapi.json`](https://github.com/OpenG2P/pbms/blob/develop/apis/openg2p-pbms-staff-portal-api/api-docs/generated/openapi.json).

**Odoo web / GraphQL** — The bundled Odoo modules expose the standard Odoo backend UI for case management, plus a GraphQL endpoint via the `graphql_base` community addon (`/graphql/<schema>`, `/graphiql/<schema>`), and Form.io-based intake forms accessible through authenticated staff (`/formio/`), portal (`/my/formio/`), and unauthenticated public (`/formio/public/`) routes.

## Data model

The structural files do not include Odoo migration files or SQLAlchemy models directly. Based on the API surface and bundled community addons, the domain entities PBMS owns are:

- **Programs** — benefit program definitions, browsed by both staff and beneficiaries; the Staff Portal likely holds program configuration, eligibility rules, and entitlement amounts within Odoo.
- **Beneficiaries** — individuals or groups enrolled in programs; identity anchored to the IdP subject (`auth.sub`).
- **Disbursement Envelopes / Batches** — disbursement is two-layered: an envelope groups a set of approved entitlements into a payment run; batches are the per-payment-processor segments within that run. This two-level hierarchy is explicit in the Staff Portal API schema (`DisbursementEnvelopeRequest` / `DisbursementBatchRequest`).
- **Background Task Jobs** — the `openg2p_bg_task_models` library owns the job/status tracking for long-running operations; PBMS binds these to its domain operations.
- **Forms (formio)** — intake and registration forms built on Form.io; `formio.builder` holds schemas, `formio.form` holds submissions. Forms have a `DRAFT → COMPLETE` (or `ERROR`) lifecycle and are attached to Odoo model records via `res_model` / `res_id`.

Relationships: Programs contain enrolled beneficiaries. Entitlements are generated per beneficiary per program cycle. Disbursement envelopes reference a set of entitlements; batches segment those by payment channel or processor.

For the authoritative column-level schema, look for Odoo migration files under `odoo/g2p_pbms/` and `odoo/g2p_pbms_program_access/` (not present in the structural extract).

## Rationale

**Why a monorepo?** PBMS consolidates what are conceptually separate concerns — Odoo data model, async workers, and portal APIs — into a single repo so that cross-cutting changes (e.g., a new disbursement status that affects both the Celery worker schema and the Staff Portal API response shape) are atomic. The sibling `pbms-connectors` repo retains the extension point for site-specific payment connectors, keeping the core repo deployment-agnostic.

**Why Odoo + FastAPI?** Odoo provides a mature, role-based admin UI and ORM for case management workflows that would be costly to build from scratch. FastAPI provides performant, testable, type-annotated API layers for the high-throughput portal paths that Odoo's web framework is not optimised for. The two runtimes share data via the same PostgreSQL database; they do not call each other over HTTP.

**Why Celery for the Staff Portal API?** Eligibility determination, beneficiary search across large registries, and disbursement envelope creation are long-running operations unsuitable for synchronous HTTP. The Staff Portal API is a thin HTTP shim that enqueues work and returns a job reference; Celery workers consume the queue and write results back. The `-base` image split (`odoo-base`, `celery-base`, `staff-api-base`) reflects this process topology.

**The unauthenticated Staff Portal API** is an intentional internal design: it is not intended to be internet-exposed. Network-level controls (Kubernetes NetworkPolicy or ingress rules) are expected to gate it rather than per-request JWTs.

## State and lifecycle

**Form lifecycle** (formio): `DRAFT → COMPLETE`, with an `ERROR` terminal state on submission failure. `DRAFT` is set when a beneficiary saves without submitting; `COMPLETE` triggers `after_submit()` hooks in Odoo. Form builders (`formio.builder`) have a `STATE_CURRENT` marker to indicate the active version being served.

**Disbursement lifecycle** (inferred from API shape): Entitlements accumulate under a program cycle. A staff operator triggers envelope creation (groups entitlements into a payment run). The envelope is broken into batches per payment channel. Batches are dispatched to the payment connector layer (in `pbms-connectors`). The exact states (`PENDING → APPROVED → DISBURSED → FAILED`) are defined in Odoo model code not present in the structural extract.

## Dependencies

**Internal (OpenG2P):**
- `iam_core` — JWT authentication and `@requires_auth` decorator used by the Beneficiary Portal API
- `openg2p_fastapi_common` — base FastAPI service framework shared across OpenG2P APIs
- `openg2p_pbms_models` — shared Pydantic schemas and exceptions (`PBMSException`) for the PBMS domain
- `openg2p_bg_task_models` — shared schemas for background task request/response envelopes (`BGTaskException`, `BeneficiarySearchRequest`, `DisbursementEnvelopeRequest`, etc.)

**External:**
- **Odoo** (version unspecified) — runtime for the ORM, admin UI, and community addon host
- **PostgreSQL** — shared data store for Odoo and the FastAPI services
- **Celery** — async task execution for disbursement and beneficiary search; a beat producer handles scheduled tasks; worker image selected via `CELERY_APP` env var
- **Message broker (Redis or RabbitMQ)** — required by Celery; not explicitly named in the structural files
- **IdP (MOSIP / eSignet)** — issues JWTs whose `sub` claim is the canonical beneficiary identifier consumed by the Beneficiary Portal API

## Cross-layer flows

- Beneficiary self-service program lookup (Beneficiary Portal API → Odoo/PostgreSQL) — no flow page exists yet
- Staff-initiated disbursement run (Staff Portal API → Celery workers → payment connector) — no flow page exists yet
- Beneficiary intake form submission (Odoo formio → Odoo model hooks → program enrollment) — no flow page exists yet
- Eligibility/entitlement computation cycle (beat producer → Celery worker → Odoo) — no flow page exists yet

## Deployment shape

Four Docker images published to `openg2p/` on each push to `develop`:

| Image | Role |
|---|---|
| `openg2p-pbms-odoo-base` | Odoo runtime; extended by `pbms-connectors` with payment modules |
| `openg2p-pbms-celery-base` | Shared base for worker and beat containers; role selected by `CELERY_APP` env var |
| `openg2p-pbms-staff-api-base` | Staff Portal FastAPI service; extended by `pbms-connectors` |
| `openg2p-pbms-beneficiary-api` | Beneficiary Portal FastAPI service; deployed as-is, no extension needed |

The `-base` / non-base split is the primary extension mechanism: `pbms-connectors` adds site-specific payment connectors by extending the base images. The Helm chart at `deployment/charts/openg2p-pbms-platform` provides Kubernetes templates and base image tags; operators install `openg2p-pbms` from `pbms-connectors`, which declares this chart as a dependency. Chart versions are `0.0.0-<branch>.<run-number>` and published to `openg2p-helm`.

## Where to read deeper

- `README.md` — repo layout, image names, Helm publishing convention
- [`apis/openg2p-pbms-bene-portal-api/api-docs/generated/openapi.json`](https://github.com/OpenG2P/pbms/blob/develop/apis/openg2p-pbms-bene-portal-api/api-docs/generated/openapi.json) — Beneficiary Portal API full spec
- [`apis/openg2p-pbms-staff-portal-api/api-docs/generated/openapi.json`](https://github.com/OpenG2P/pbms/blob/develop/apis/openg2p-pbms-staff-portal-api/api-docs/generated/openapi.json) — Staff Portal API full spec (bg-task wrapper endpoints)
- [`apis/openg2p-pbms-staff-portal-api/src/openg2p_pbms_staff_portal_api/controllers/disbursement.py`](https://github.com/OpenG2P/pbms/blob/develop/apis/openg2p-pbms-staff-portal-api/src/openg2p_pbms_staff_portal_api/controllers/disbursement.py) — disbursement envelope/batch controller; shows two-level disbursement hierarchy
- [`apis/openg2p-pbms-bene-portal-api/src/openg2p_pbms_bene_portal_api/controllers/benefit_program.py`](https://github.com/OpenG2P/pbms/blob/develop/apis/openg2p-pbms-bene-portal-api/src/openg2p_pbms_bene_portal_api/controllers/benefit_program.py) — JWT sub-claim → beneficiary ID resolution pattern
- `odoo/community-addons/formio/controllers/` — Form.io backend/portal/public routing and form lifecycle hooks
- `deployment/charts/openg2p-pbms-platform/` — Helm chart templates and default values
