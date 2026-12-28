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
related: []
tags:
  - pbms
  - social-protection
  - odoo
  - fastapi
  - celery
  - beneficiary-management
  - programme-management
  - monorepo
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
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
input_hash: d1fe54dc69e08a19b2e8f20aa7785af8c6cc0644ecfd11d64bd0dd1a13dd6a8f
---
## Purpose

PBMS (Programme & Beneficiary Management System) is the central social-protection platform in the OpenG2P stack. It manages the full lifecycle of benefit programmes: defining eligibility and entitlement rules, enrolling beneficiaries, running disbursements, and providing programme information back to enrolled individuals. The repository is a consolidated monorepo that integrates four concerns into a single release artefact — an Odoo application layer for programme management, a Celery-based background-task engine for async processing, two FastAPI services for structured API access, and a unified Helm chart for deployment. This consolidation reflects the reality that all four layers share the same domain model and need to be versioned together.

## Public surface

PBMS exposes two distinct FastAPI services, with contrasting trust models:

**Beneficiary Portal API** (`apis/openg2p-pbms-bene-portal-api`) — 4 operations (3 POST, 1 GET ping), all under the `/benefit_program` prefix. Every substantive endpoint requires a JWT bearer token (`JwtBearerAuth` via `iam_core`). The calling identity's `auth.sub` is extracted at the controller layer and used directly as the beneficiary ID, making this a self-service, identity-scoped surface. The three operations cover listing programmes the caller is enrolled in, listing all available programmes, and fetching a single programme's details. Full spec: [`apis/openg2p-pbms-bene-portal-api/api-docs/generated/openapi.json`](https://github.com/OpenG2P/pbms/blob/develop/apis/openg2p-pbms-bene-portal-api/api-docs/generated/openapi.json).

**Staff Portal API** (`apis/openg2p-pbms-staff-portal-api`) — 5 operations (4 POST, 1 GET ping) across three groups: background task summary, disbursement (envelope and batch), and beneficiary search. Despite its name, this service is **not** a user-facing staff UI API — it is an intra-cluster coordination API for the Celery background-task engine. The controllers carry no `@requires_auth` decorators; this service is intended to be called from within the cluster, not from browsers. The naming creates a vocabulary mismatch: operators may expect this to be the API backing the staff web portal, but that is served by Odoo directly. Full spec: [`apis/openg2p-pbms-staff-portal-api/api-docs/generated/openapi.json`](https://github.com/OpenG2P/pbms/blob/develop/apis/openg2p-pbms-staff-portal-api/api-docs/generated/openapi.json).

Odoo also exposes HTTP surfaces via community addons bundled in `odoo/community-addons/`: formio (form builder/renderer across backend, portal, and public auth modes), formio file storage, a GraphQL base mixin, password security, and queue-job task management.

## Data model

PBMS owns two layers of data, both ultimately stored in Postgres:

- **Programme and benefit records** — managed by Odoo modules (`g2p_pbms`, `g2p_pbms_program_access`). These carry programme configuration, eligibility rules, entitlement amounts, and enrolment relationships. No migration files were present in the structural inputs; see the Odoo module directories for the definitive schema.
- **Background task records** — owned by the `core/` layer's `openg2p_bg_task_models` package. The disbursement surface exposes a two-level hierarchy: an **envelope** groups a disbursement instruction to one financial service provider, and a **batch** is a subset of payments within that envelope. This envelope → batch structure is visible in the Staff Portal API's controller naming and schema references.
- **Formio forms** — the bundled `formio` community addon owns `formio.builder` (a form schema template with lifecycle `draft → current → archived`) and `formio.form` (a filled instance with states `DRAFT → COMPLETE`, or `ERROR` on submission failure). These back intake or application forms rendered in beneficiary-facing portals.

The `openg2p_pbms_models` package provides shared Pydantic schemas consumed by both the API layer and the background-task engine. Relationships between models cross the Odoo/FastAPI boundary via identifiers, not FK constraints.

## Rationale

The monorepo structure is deliberate: prior to consolidation, PBMS concerns were split across multiple repos, making coordinated releases difficult. Bundling Odoo modules, the FastAPI layer, Celery workers, Docker images, and the Helm chart into a single repo ensures that the same commit SHA describes the entire deployed system.

The decoupling of the FastAPI eligibility/entitlement engine from Odoo reflects a performance and scalability concern — Odoo's ORM is not suited to the high-throughput, async processing of large disbursement runs or bulk beneficiary searches. Celery workers receive instructions via the intra-cluster Staff Portal API and can be scaled independently of the Odoo process.

The `-base` image naming convention (`openg2p-pbms-odoo-base`, `openg2p-pbms-celery-base`, `openg2p-pbms-staff-api-base`) signals a deliberate extension point: a companion repo (`pbms-connectors`) adds country- or programme-specific integrations on top of these base images. The beneficiary API is the exception — it ships complete, suggesting its surface is stable enough not to require connector extension.

The absence of authentication on the Staff Portal API (vs. mandatory JWT on the Beneficiary Portal) reflects the trust boundary: beneficiaries are external actors arriving over the internet; Celery workers are internal actors arriving over the cluster network. Sources do not confirm whether network-level controls (e.g., Kubernetes NetworkPolicy) enforce this boundary — that rationale is inferred, not stated.

## State and lifecycle

**Disbursement lifecycle** — the envelope → batch hierarchy implies a multi-step state machine, but the full state transitions are not visible in the structural files (only the schemas are in scope here). The envelope represents a disbursement instruction to a payment connector; the batch represents a grouped subset of individual payment orders within that envelope. At minimum: initiated → processing → completed/failed states would be expected at both levels.

**Formio form lifecycle** — explicitly coded across the community addon controllers:
- `DRAFT` — form saved but not submitted (via `saveDraft` flag on submit)
- `COMPLETE` — form submitted successfully; triggers `after_submit()` hook in the model
- `ERROR` — submission failed; written on exception in the public submission path

**Formio builder lifecycle** — `draft → current` (published) → `archived`; only `current` builders can produce new forms.

**Benefit programme enrolment** — no state machine is visible in the structural files provided. Enrolment transitions (e.g., `applied → enrolled → graduated/exited`) would live in the Odoo module layer.

## Dependencies

**Internal (OpenG2P):**
- `openg2p_fastapi_common` — base controller, settings, and service framework for both FastAPI services
- `openg2p_pbms_models` — shared Pydantic schemas for the PBMS domain (benefit programs, errors)
- `openg2p_bg_task_models` — shared schemas for background task coordination (disbursement envelopes/batches, beneficiary search, summary)
- `iam_core` — JWT bearer auth and `@requires_auth` decorator, used by the Beneficiary Portal API

**External:**
- **Odoo** (Community) — ERP platform hosting programme management UI, business logic, and the formio/queue_job community addons
- **Celery** — distributed task queue for background processing; workers and beat scheduler built into the `openg2p-pbms-celery-base` image (selected via `CELERY_APP` env var)
- **Redis** — implied message broker for Celery (standard Celery deployment pattern; not confirmed in structural files)
- **PostgreSQL** — Odoo's backing database; also used by the FastAPI layer via shared models

## Cross-layer flows

- Beneficiary programme discovery (authenticated beneficiary → Beneficiary Portal API → PBMS programme records) — no flow page exists yet
- Disbursement run (staff action → Odoo → Staff Portal API → Celery worker → payment connector) — no flow page exists yet
- Beneficiary search (staff operator → Staff Portal API → Celery worker → Odoo registry query) — no flow page exists yet
- Intake form submission (applicant → formio portal/public controller → `formio.form` write → `after_submit()` hook → enrolment trigger) — no flow page exists yet

## Deployment shape

Four container images, all built from the monorepo by GitHub Actions workflows and tagged from the branch name:

| Image | Role |
|---|---|
| `openg2p-pbms-odoo-base` | Odoo application server; extended by `pbms-connectors` |
| `openg2p-pbms-celery-base` | Celery worker or beat scheduler; role selected by `CELERY_APP` env var |
| `openg2p-pbms-staff-api-base` | Intra-cluster background task coordination API; extended by `pbms-connectors` |
| `openg2p-pbms-beneficiary-api` | Beneficiary-facing programme query API; ships complete, not extended |

A single platform Helm chart lives at `deployment/charts/openg2p-pbms-platform`. Operators install via the `openg2p-pbms` chart from `pbms-connectors`, which declares this platform chart as a dependency. Chart versions are published to `openg2p-helm` and are versioned `0.0.0-<branch>.<run-number>` (no semantic versioning on `develop`).

## Where to read deeper

- [`apis/openg2p-pbms-bene-portal-api/api-docs/generated/openapi.json`](https://github.com/OpenG2P/pbms/blob/develop/apis/openg2p-pbms-bene-portal-api/api-docs/generated/openapi.json) — full Beneficiary Portal API spec
- [`apis/openg2p-pbms-staff-portal-api/api-docs/generated/openapi.json`](https://github.com/OpenG2P/pbms/blob/develop/apis/openg2p-pbms-staff-portal-api/api-docs/generated/openapi.json) — full Staff Portal (background-task) API spec
- [`apis/openg2p-pbms-bene-portal-api/src/openg2p_pbms_bene_portal_api/controllers/benefit_program.py`](https://github.com/OpenG2P/pbms/blob/develop/apis/openg2p-pbms-bene-portal-api/src/openg2p_pbms_bene_portal_api/controllers/benefit_program.py) — JWT identity extraction pattern; `auth.sub` → beneficiary ID
- [`apis/openg2p-pbms-staff-portal-api/src/openg2p_pbms_staff_portal_api/controllers/disbursement.py`](https://github.com/OpenG2P/pbms/blob/develop/apis/openg2p-pbms-staff-portal-api/src/openg2p_pbms_staff_portal_api/controllers/disbursement.py) — envelope vs batch distinction in disbursement coordination
- `odoo/community-addons/formio/controllers/` — form lifecycle state machine across backend, portal, and public auth contexts
- `deployment/charts/openg2p-pbms-platform/` — Helm values and Kubernetes templates (not in structural inputs; consult repo directly)
