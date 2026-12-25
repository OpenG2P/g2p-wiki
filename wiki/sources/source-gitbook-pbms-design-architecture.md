---
title: PBMS Architecture
type: source
slug: source-gitbook-pbms-design-architecture
sources:
  - gitbook/pbms/design/architecture.md
related:
  - entity-g2p-bridge
  - entity-pbms
tags:
  - pbms
  - architecture
  - celery
  - odoo
  - fastapi
  - g2p-bridge
  - disbursement
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: f28c0b15c67d7d4b2a32f688d50edacdf51045f21ddd8d93e489947c49aa43f5
source_urls:
  - https://docs.openg2p.org/products/pbms/design/architecture
---
## Origin

GitBook documentation page at `gitbook/pbms/design/architecture.md` describing the consolidated runtime architecture of the OpenG2P Programme & Beneficiary Management System (PBMS).

## Summary

PBMS is composed of loosely-coupled components sharing a common PostgreSQL+Redis+Keycloak infrastructure. Operators define programmes, eligibility rules, and disbursement cycles in an Odoo application (`g2p_pbms`); the Odoo app and Celery pipeline coordinate exclusively through database state rather than direct calls. A Celery beat producer scans for pending rows and enqueues tasks; Celery workers execute a six-stage pipeline (list generation → entitlement → summary → envelope creation → batch creation → disbursement) that reads from `pbmsdb`, `bgtaskdb`, and a read-only `socialregistrydb`. Actual fund/goods movement is fully delegated to the external G2P Bridge REST service, which PBMS calls with JWT-signed requests via Keymanager. Two lightweight FastAPI portals (Staff Portal, Beneficiary Portal) expose read-only views over the same databases for human audiences.

## Key claims

- PBMS Odoo app (`g2p_pbms`) is the operator UI and system of record; it triggers background processing by writing work rows into the database — it never calls workers directly.
- Coordination between Odoo, beat producers, and workers is entirely through database status fields (`pending` → `processing` → completed/failed).
- The Celery engine consists of two separately deployable services: `openg2p-bg-task-celery-beat-producers` (scheduler) and `openg2p-bg-task-celery-workers` (executors); Redis is both broker and result backend.
- The background pipeline has exactly six ordered stages, each a producer→worker pair: `beneficiary_list_worker`, `entitlement_worker`, `entitlement_summary_worker`, `disbursement_envelope_creation_worker`, `disbursement_batch_creation_worker`, `disbursement_worker`.
- Stages 1–3 read from Social Registry (`socialregistrydb`) as a read-only source of registrant data.
- PBMS calls G2P Bridge at two endpoints: `POST /create_disbursement_envelopes` (stage 4) and `POST /create_disbursements` (stage 6).
- All outbound G2P Bridge requests carry a JWT digital signature in the `Signature` HTTP header produced by Keymanager; the payload is sent as normal JSON — the JWT does not embed it.
- Keymanager signing is toggle-able via `keymanager_auth_enabled`; intended to be disabled only in local/test environments.
- Failed worker tasks are retried up to `worker_max_attempts` (default 5).
- Default batch size for disbursement batches is 2000 beneficiaries.
- Default producer frequency (how often beat producers run) is 30 seconds.
- The Staff Portal API reads `pbmsdb` and `socialregistrydb`; the Beneficiary Portal API reads `pbmsdb` and `bgtaskdb`; neither portal performs pipeline processing.
- Both portal APIs authenticate against the shared Keycloak/auth stack.
- Three databases are in scope: `pbmsdb` (programme/list definitions), `bgtaskdb` (intermediate processing artefacts), `socialregistrydb` (read-only Social Registry data).

## Terminology introduced

- **PBMS** — Programme & Beneficiary Management System; the full OpenG2P system for defining and executing social protection programmes.
- **`g2p_pbms`** — the Odoo application module that is the operator UI and system of record for PBMS.
- **beat producers** (`openg2p-bg-task-celery-beat-producers`) — Celery beat scheduler deployable that scans for pending rows and enqueues tasks.
- **Celery workers** (`openg2p-bg-task-celery-workers`) — the worker deployable that consumes queued tasks and runs pipeline stages.
- **`pbmsdb`** — PostgreSQL database holding programme definitions, eligibility/entitlement rules, and cycle data.
- **`bgtaskdb`** — PostgreSQL database holding intermediate artefacts produced during background pipeline processing (list details, envelopes, batches).
- **`socialregistrydb`** — the Social Registry database, accessed read-only by PBMS workers for registrant data.
- **disbursement envelope** — a G2P Bridge–level construct grouping all disbursements for one PBMS cycle, created via `POST /create_disbursement_envelopes`.
- **disbursement batch** — a sub-division of a disbursement envelope with a default size of 2000 beneficiaries, submitted via `POST /create_disbursements`.
- **`keymanager_auth_enabled`** — configuration flag that gates Keymanager JWT signing on outbound G2P Bridge requests.
- **`sender_app_mnemonic`** — the Keymanager signing identity mnemonic carried in the PBMS→Bridge request header.
- **`bg_task_worker_queue`** — the named Redis/Celery queue onto which all PBMS pipeline tasks are enqueued.

## Cross-references

- G2P Bridge (external REST service receiving disbursement envelopes and batches)
- Social Registry (external source of registrant data, read-only from PBMS)
- Keymanager (commons service providing JWT signing for outbound Bridge requests)
- Keycloak (commons authentication service for portal APIs)
- Redis (Celery broker and result backend)
- MinIO (object/document storage, part of commons services)
- Odoo (platform hosting the `g2p_pbms` operator application)
- Staff Portal API (FastAPI service for programme staff)
- Beneficiary Portal API (FastAPI service for beneficiaries)

## Notes for synthesis

- The six-stage pipeline order is explicitly documented and load-bearing — entity pages for PBMS should represent this as a state machine rather than a flat list of workers.
- The architecture deliberately avoids direct Odoo↔worker calls; this design choice (database-mediated coordination) is worth capturing in the entity rationale section.
- Keymanager signing is described as signature-only (JWT does not embed payload) — this is a subtle but important security detail worth surfacing in any entity or flow page covering the disbursement path.
- The source does not describe the eligibility or entitlement rule engines in detail — those are likely covered in separate design pages and should be linked when encountered.
- The source references a `g2p-bridge-workflow.md` page for post-disbursement flow; that page should be ingested and cross-linked.
