---
title: Audit Manager — Testing
type: source
slug: source-gitbook-platform-platform-services-audit-manager-testing
sources:
  - gitbook/platform/platform-services/audit-manager/testing.md
related:
  - entity-audit-manager
tags:
  - audit-manager
  - testing
  - unit-tests
  - smoke-test
  - load-test
  - postman
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: high
source_hash: 41af523e82e10a438088154f382cfc4991972413a348b0c928369dcb86924853
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/audit-manager/testing
---
## Origin

GitBook page at `gitbook/platform/platform-services/audit-manager/testing.md`, documenting the three-layer test strategy for the Audit Manager service.

## Summary

The Audit Manager test suite has three layers: unit tests (pure pydantic, no infrastructure), an end-to-end smoke test against `docker compose`, and a concurrent load test. Unit tests cover schema validation, enum constraints, and Postgres column mapping for all sample event shapes. The smoke test posts every event shape and verifies idempotency — a reposted event must not create a duplicate row. The load test sends N unique events with C concurrent workers and confirms all N land in Postgres. A Postman collection ships with request-level assertions and covers the full surface: health/version/config/docs endpoints, single-event success and failure paths, batch ingestion, and negative tests.

## Key claims

- Unit tests are sub-second and require no infrastructure; they validate every sample event shape, required fields, enum constraints, and Postgres column mapping (30 tests total).
- The smoke test verifies idempotency: reposting the same event must not create a duplicate row.
- The smoke test waits for Kafka → Postgres settle before querying; settle time is configurable via `SETTLE_SECONDS`.
- The load test parameters are `N` (event count) and `C` (concurrent workers); it confirms all N events land in Postgres with no drops.
- The Postman collection covers four service endpoint types (`/health`, `/version`, `/config`, `/docs`) plus single-event success, single-event failure/denied, batch ingestion, and negative tests — each request includes test-script assertions.
- Nine JSON fixtures under `tests/sample-events/` cover every realistic OpenG2P audit event shape and are usable directly with `curl`.
- Full test documentation lives in `tests/README.md` in the `audit-manager` GitLab repo.

## Terminology introduced

- **Settle time** — deliberate wait after posting events to allow Kafka-to-Postgres propagation before querying for verification; controlled by `SETTLE_SECONDS`.
- **Idempotency (audit context)** — reposting an event with the same id must not produce a duplicate Postgres row.
- **Sample events** — nine canonical JSON fixtures covering the realistic range of OpenG2P audit event shapes, usable as both test input and `curl` examples.

## Cross-references

- Audit Manager service (the system under test)
- Kafka (event bus between the API and Postgres; settle time is Kafka → Postgres propagation)
- Postgres (audit event store; the final verification point for smoke and load tests)
- Postman / Bruno / Insomnia (compatible clients for the Postman collection)
- GitLab repo `openg2p/audit-manager` (hosts `tests/README.md`, sample events, Postman collection, smoke and load scripts)

## Notes for synthesis

- The smoke test's idempotency assertion is a strong claim about the service's deduplication behaviour — worth surfacing in the entity page's State and lifecycle or Data model section if the mechanism is documented elsewhere.
- The existence of `COMPOSE_PG_SERVICE` as an override suggests the smoke test can target a non-default Postgres service name in the compose file; this implies the compose setup may support multiple Postgres instances or naming variants.
- No mention of CI integration (GitHub Actions, GitLab CI) — unclear whether these tests run automatically on PR or are manual only.
