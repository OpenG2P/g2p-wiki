---
title: Testing — Audit Manager
type: source
slug: source-gitbook-platform-platform-services-audit-manager-testing
sources:
  - gitbook/platform/platform-services/audit-manager/testing.md
related: []
tags:
  - audit-manager
  - testing
  - platform-services
created: 2026-05-07T00:00:00.000Z
updated: 2026-05-07T00:00:00.000Z
confidence: high
source_hash: abe5b6fee95b6a19a6613b397bcdaf30e0916e01ffebc491e7342af753fce9d4
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/audit-manager/testing
---
## Origin

GitBook page at `gitbook/platform/platform-services/audit-manager/testing.md`, describing the test plan for the OpenG2P Audit Manager service.

## Summary

The Audit Manager test suite is structured in three layers: pure-Python unit tests for pydantic schema validation (30 tests, no infrastructure required), an end-to-end smoke test that runs against a Docker Compose stack and verifies event ingestion through the Kafka → Postgres pipeline including idempotency checks, and a concurrent load test that posts N events with C workers and confirms all arrive in Postgres. A Postman collection (also compatible with Bruno/Insomnia) covers service health endpoints, single-event success and failure paths, batch ingestion, and negative tests. Nine JSON fixture files under `tests/sample-events/` serve as reusable test data covering the main OpenG2P audit event shapes.

## Key claims

- Unit tests are pydantic-based and validate every sample event, required fields, enum constraints, and Postgres column mapping; they run in sub-second with no infrastructure.
- The smoke test posts every sample event shape including a batch, triggers an expected 4xx, waits for Kafka → Postgres settlement, queries Postgres to verify all expected IDs landed, and verifies idempotency (reposting the same event produces no duplicate row).
- Load test parameters `N` (event count) and `C` (concurrency) are configurable via environment variables; the test confirms all N events appear in Postgres after the run.
- The smoke test supports environment variable overrides: `AUDIT_URL`, `SETTLE_SECONDS`, `COMPOSE_PG_SERVICE`.
- The Postman collection is organized into folders: service endpoints, single-event success paths, single-event failure/denied paths, batch ingestion, and negative tests with assertions.
- Each Postman request includes test-script assertions (e.g., `202 Accepted`, expected IDs, 4xx on invalid input).
- Nine sample event fixtures cover login, views, updates, payment approve/reverse, and other realistic OpenG2P audit shapes.
- Full test documentation lives in `tests/README.md` in the audit-manager repo.

## Terminology introduced

- **Smoke test** — end-to-end test against Docker Compose verifying the full Kafka → Postgres pipeline.
- **Settle time** — configurable wait period (`SETTLE_SECONDS`) between posting events and querying Postgres, allowing asynchronous Kafka consumption to complete.
- **Sample events** — nine JSON fixtures covering the main audit event shapes in OpenG2P, usable directly with `curl`.

## Cross-references

- Audit Manager service (OpenG2P platform)
- Kafka (message broker used in the ingestion pipeline)
- Postgres (persistence layer verified by smoke and load tests)
- Postman / Bruno / Insomnia (API testing clients)
- Docker Compose (local test infrastructure)

## Notes for synthesis

- The test documentation references `tests/README.md` in the GitHub repo for full details; that file is not present under `raw/` and may contain additional context not captured here.
- The smoke test's idempotency guarantee (repost = no duplicate row) is a notable behavioral claim about the service's deduplication semantics — worth surfacing in an entity page for Audit Manager if one is created.
- The Kafka → Postgres pipeline implies the service is asynchronous; the `SETTLE_SECONDS` parameter acknowledges eventual consistency between event posting and persistence.
