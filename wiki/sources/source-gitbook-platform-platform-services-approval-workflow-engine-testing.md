---
title: Testing — Approval Workflow Engine
type: source
slug: source-gitbook-platform-platform-services-approval-workflow-engine-testing
sources:
  - gitbook/platform/platform-services/approval-workflow-engine/testing.md
related:
  - entity-awe
tags:
  - approval-workflow-engine
  - testing
  - pytest
  - platform-services
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 8c9d75dd417db590d12bc3a66cd1e420d358750bb5de3b4d93fca824d96c68e9
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/approval-workflow-engine/testing
---
## Origin

GitBook page at `gitbook/platform/platform-services/approval-workflow-engine/testing.md`, part of the OpenG2P platform-services documentation for the Approval Workflow Engine.

## Summary

The document describes a hermetic pytest smoke-test suite for the Approval Workflow Engine (AWE). Tests run entirely in-process using an in-memory SQLite database (via `aiosqlite`) and an in-process ASGI transport, with no Docker, Postgres, Keycloak, or network dependencies; the full suite completes in approximately one second. Five test modules cover service health endpoints, policy CRUD and lifecycle, end-to-end approval request flows, HMAC webhook signing, and SLA expiry monitoring. An optional path exists to run the same suite against a real Postgres instance to catch database-specific behaviour. Webhook dispatcher and SLA monitor loops run as `asyncio.Task`s during lifespan but do not tick in smoke tests, requiring a manual integration test for full delivery verification.

## Key claims

- The test suite is hermetic: no Docker, no Postgres, no Keycloak, no network required.
- SQLAlchemy schema is dropped onto in-memory SQLite via `aiosqlite`; dev-mode auth accepts unsigned JWTs.
- The full suite runs in approximately one second.
- `test_health.py` verifies `/v1/awe/health`, `/v1/awe/version`, and `/v1/awe/config` response envelopes, and asserts that `/config` does not leak Keycloak secrets.
- `test_policies.py` covers policy CRUD, versioning, activation (draft → active), approver resolution via simulate, and AuthZ (401 for unauthenticated, 403 for non-admin); editing an active or archived policy version returns `409 AWE-007`.
- `test_requests_and_tasks.py` covers a two-stage happy-path flow, a reject path, admin cancel (outstanding tasks flip to `skipped`), idempotency via `Idempotency-Key` header, and search by `artifact_type`/`artifact_id`.
- The two-stage happy path verifies event timeline events: `request_created`, `stage_started`, `stage_completed`, `request_approved`.
- HMAC webhook signature format is `"sha256=" + HMAC_SHA256(secret, timestamp + "." + body)`; two signatures with different timestamps differ for the same body, proving replay-safety.
- `test_sla_monitor.py` verifies that a task with `due_at` in the past is flipped to `expired` by one SLA monitor tick, that a `task_expired` event is appended to the timeline, and that a `webhook_delivery` row is enqueued as `pending`.
- Running against real Postgres requires only `DATABASE_URL` override; schema is ensured via `Base.metadata.create_all` so no migrations are needed.
- Webhook dispatcher and SLA monitor run as `asyncio.Task`s during lifespan; in smoke tests they start but never tick (they sleep on their poll interval).

## Terminology introduced

- **AWE** — Approval Workflow Engine; the service under test.
- **hermetic tests** — tests with zero external dependencies (no Docker, no Postgres, no Keycloak, no network), using in-memory SQLite and in-process ASGI transport.
- **`any-n` mode** — approval stage mode where any N of the assigned approvers suffices to complete the stage.
- **`all` mode** — approval stage mode where all assigned approvers must act to complete the stage.
- **`AWE-007`** — error code returned when attempting to edit an active or archived policy version.
- **`Idempotency-Key`** — HTTP header used to deduplicate `POST /requests` calls; same key returns the same `request_id`.
- **SLA monitor** — background loop that flips overdue tasks to `expired` and enqueues `webhook_delivery` rows.
- **`webhook_delivery`** — table/model tracking outbound webhook dispatch state (`pending` → `delivered`).
- **`stage_order`** — integer field ordering stages within a policy.
- **`policy_key`** — string identifier for a policy (e.g., `registry.cr.v1`).
- **`artifact_type`** — categorisation field on approval requests (e.g., `registry.change_request`).

## Cross-references

- Approval Workflow Engine (AWE) — the platform service being tested.
- Keycloak — referenced as the identity provider whose secrets must not be leaked via `/config`.
- FastAPI — web framework the AWE is built on; tests use its in-process ASGI transport.
- SQLAlchemy / asyncpg — ORM and async Postgres driver used in production path.
- Registry change request — cited as the example `artifact_type` in sample payloads (`registry.change_request`, `registry.cr.v1`).

## Notes for synthesis

- The document confirms `stage_order`, `mode` (`any-n`, `all`), `mode_value`, and `rules` as the canonical policy stage schema — useful for the AWE entity page's data model section.
- The `409 AWE-007` error code for editing non-draft policy versions is a machine-readable contract detail worth capturing in the AWE entity page's state and lifecycle section.
- The webhook signing format (`sha256=` prefix, `timestamp + "." + body` message) is an explicit contract; the entity page should characterise it rather than enumerate it.
- The note that webhook delivery integration testing is incomplete ("A dedicated integration test for this path can be added later") is a known gap.
- Dev-mode auth accepting unsigned JWTs is a test-only behaviour; the entity page should flag this as not reflecting production Keycloak validation.
