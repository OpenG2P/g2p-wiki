---
title: Audit Manager — Testing
type: source
slug: source-gitbook-platform-platform-services-audit-manager-testing
sources:
  - gitbook/platform/platform-services/audit-manager/testing.md
related: []
tags:
  - audit-manager
  - testing
  - platform-services
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: abe5b6fee95b6a19a6613b397bcdaf30e0916e01ffebc491e7342af753fce9d4
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/audit-manager/testing
---
## Origin

GitBook page at `gitbook/platform/platform-services/audit-manager/testing.md`, part of the OpenG2P platform services documentation for Audit Manager.

## Summary

The source documents a three-layer test strategy for the Audit Manager service. The first layer is a sub-second unit test suite (30 pytest tests) that validates Pydantic event schemas, required fields, enum constraints, and Postgres column mapping with no infrastructure dependency. The second layer is a smoke test that runs end-to-end against a `docker compose` stack, posting every event shape including batches and expected error cases, then verifying Kafka-to-Postgres settlement and idempotency. The third layer is a concurrent load test that fires N events with C workers and confirms all N land in Postgres. A Postman collection (also importable into Bruno or Insomnia) covers the same surface with built-in assertion scripts and a Runner-compatible structure.

## Key claims

- Unit tests run with no infrastructure; 30 tests cover schema validation, enum constraints, and Postgres column mapping.
- Smoke test verifies the full async path: POST → Kafka → Postgres, including idempotency (repost produces no duplicate row).
- Smoke test accepts overrides via `AUDIT_URL`, `SETTLE_SECONDS`, and `COMPOSE_PG_SERVICE` environment variables.
- Load test is parameterised by `N` (event count) and `C` (concurrency) and confirms zero message loss.
- Nine JSON fixtures under `tests/sample-events/` cover every realistic OpenG2P audit event shape and are directly usable as `curl -d @file.json` payloads.
- Postman collection is organised into four folders: service endpoints (health, version, config, docs), single-event success paths, single-event failure/denied outcomes, batch ingestion, and negative tests.
- Every Postman request ships with test-script assertions for status codes and expected payload ids.

## Terminology introduced

- **Settle seconds** — configurable wait time (`SETTLE_SECONDS`) for Kafka-to-Postgres propagation in the smoke test.
- **Batch ingestion** — a Postman folder and smoke-test case that posts multiple audit events in a single request.
- **Idempotency** — the smoke test property that reposting an identical event does not create a duplicate Postgres row.

## Cross-references

- Audit Manager service (OpenG2P platform service being tested)
- Kafka (message broker in the async event path)
- Postgres (durable store verified by smoke and load tests)
- Pydantic (schema validation library used in unit tests)
- Postman / Bruno / Insomnia (test clients for the collection)

## Notes for synthesis

- Full test details are deferred to `tests/README.md` in the audit-manager repo; the gitbook page is a summary pointer, not the authoritative test spec.
- The nine sample-event fixtures are a concrete signal about the event taxonomy the service handles (login, views, updates, payment approve/reverse, denied outcomes); an entity page for Audit Manager should note these categories as the canonical event shape inventory.
- No mention of CI integration (GitHub Actions, etc.) — unclear whether these tests run automatically on PRs.
