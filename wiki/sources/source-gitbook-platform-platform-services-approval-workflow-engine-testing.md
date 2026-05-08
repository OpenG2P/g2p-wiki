---
title: 'Approval Workflow Engine: Testing'
type: source
slug: source-gitbook-platform-platform-services-approval-workflow-engine-testing
sources:
  - gitbook/platform/platform-services/approval-workflow-engine/testing.md
related:
  - concept-approval-workflow
tags:
  - approval-workflow
  - testing
  - pytest
  - sla
  - webhook
created: 2026-05-07T00:00:00.000Z
updated: 2026-05-07T00:00:00.000Z
confidence: high
source_hash: 8c9d75dd417db590d12bc3a66cd1e420d358750bb5de3b4d93fca824d96c68e9
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/approval-workflow-engine/testing
---
## Origin

GitBook page at `gitbook/platform/platform-services/approval-workflow-engine/testing.md`, part of the OpenG2P platform services documentation for the Approval Workflow Engine.

## Summary

The document describes the Approval Workflow Engine (AWE) test suite — a set of hermetic pytest smoke tests that require no external infrastructure (no Docker, Postgres, Keycloak, or network). Tests run the full FastAPI app over an in-process ASGI transport backed by an in-memory SQLite database via `aiosqlite`, completing in approximately one second. Five test modules cover health/version/config endpoints, policy CRUD and lifecycle, end-to-end approval request flows (happy path, reject, cancel, idempotency, search), HMAC webhook signing, and SLA expiry. The document also describes how to optionally run the suite against a real Postgres instance to catch database-specific behaviour, and notes that the webhook dispatcher integration path is not yet fully covered by automated tests.

## Key claims

- All smoke tests are hermetic — no Docker, Postgres, Keycloak, or network required; the suite completes in ~1 second.
- Tests use `aiosqlite` to host the SQLAlchemy schema in-memory and run the FastAPI app via in-process ASGI transport.
- `test_health.py` verifies that `/v1/awe/config` does **not** leak Keycloak secrets.
- `test_policies.py` covers policy CRUD, versioning, lifecycle transitions (draft → active), approver resolution (simulate), and authZ (401 for unauthenticated, 403 for non-admin); editing active or archived versions returns `409 AWE-007`.
- `test_requests_and_tasks.py` covers a two-stage happy path (any-1 stage then all stage), reject path, admin cancel, idempotency via `Idempotency-Key` header, and search by `artifact_type`/`artifact_id`.
- In the two-stage happy path, alice approving stage 1 with `any-1` mode causes bob's task to flip to `skipped`, then director approval of stage 2 transitions the request to `approved`; the event timeline records `request_created`, `stage_started`, `stage_completed`, `request_approved`.
- `test_webhook_signing.py` asserts the signing contract: `"sha256=" + HMAC_SHA256(secret, timestamp + "." + body)`; different timestamps produce different signatures for the same body (replay-safety).
- `test_sla_monitor.py` confirms that one monitor tick flips an overdue task to `expired`, appends a `task_expired` event with `task_id`, `stage_order`, `assignee`, and `due_at`, and enqueues a `webhook_delivery` row in `pending` state pointing at the request's `callback_url`.
- Running against real Postgres requires `asyncpg` and catches Postgres-specific behaviour (SKIP LOCKED, JSONB coercion) that SQLite silently accepts.
- The webhook dispatcher and SLA monitor loops are started during lifespan but never tick in smoke tests (they sleep on their poll interval); a dedicated integration test for delivery is flagged as a future addition.
- The sample `registry.cr.v1` policy payload in the document is reusable against a running dev-mode instance via `curl`.

## Terminology introduced

- **Hermetic tests** — tests with no external dependencies (no Docker, Postgres, Keycloak, network); all infrastructure is in-process.
- **aiosqlite** — async SQLite driver used as the in-memory database backend for the smoke test suite.
- **ASGI transport** — in-process transport used by the test client to exercise the FastAPI app without a real HTTP server.
- **`any-n` mode** — approval stage mode where `n` out of the listed approvers must approve for the stage to complete.
- **`all` mode** — approval stage mode where every listed approver must approve.
- **`skipped`** — task status set automatically when a stage completes via `any-n` and the remaining approvers' tasks are no longer needed.
- **`409 AWE-007`** — error code returned when attempting to edit a policy version that is in `active` or `archived` state.
- **`Idempotency-Key`** — request header used to deduplicate repeated `POST /requests` calls; same key returns the same `request_id`.
- **`task_expired`** — event type appended to the request timeline by the SLA monitor when a task's `due_at` passes.
- **`webhook_delivery`** — table row enqueued in `pending` state by the SLA monitor; eventually consumed by the webhook dispatcher.
- **SKIP LOCKED** — Postgres-specific locking hint used in the production code path, not testable under SQLite.

## Cross-references

- Approval Workflow Engine (AWE) — the service under test.
- FastAPI — web framework hosting the AWE application.
- SQLAlchemy — ORM used for schema management; schema is created via `Base.metadata.create_all` without migrations in test mode.
- Keycloak — IdP referenced in auth tests; dev-mode accepts unsigned JWTs, and the `/config` endpoint must not leak its secrets.
- asyncpg — async Postgres driver used in the production code path.

## Notes for synthesis

- The document explicitly flags that webhook dispatcher end-to-end delivery is not yet covered by automated tests — a gap worth tracking.
- The SLA monitor test confirms the `webhook_delivery` row is enqueued but does not exercise the dispatcher consuming it; the two subsystems are tested in isolation only.
- `409 AWE-007` is an error code documented only in this test file; the main AWE documentation should be checked to confirm it is defined in the error catalogue.
- The document notes that `Base.metadata.create_all` is used at startup in dev/test mode with no migrations — this differs from a production Alembic migration approach and is worth noting in the entity page if one exists for AWE.
