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
  - kafka
  - postgres
  - postman
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: abe5b6fee95b6a19a6613b397bcdaf30e0916e01ffebc491e7342af753fce9d4
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/audit-manager/testing
---
## Origin

GitBook page at `gitbook/platform/platform-services/audit-manager/testing.md`, documenting the test plan for the OpenG2P Audit Manager service.

## Summary

The Audit Manager ships three test layers: pure Python/Pydantic unit tests (no infrastructure, ~30 tests, sub-second), an end-to-end smoke test that posts sample events against a live `docker compose` stack and verifies Kafka-to-Postgres settlement including idempotency, and a concurrent load test that sends N events with C workers and confirms zero-drop delivery. A Postman collection covering all service endpoints and event shapes is also provided, with built-in assertion scripts for use with the Postman Runner.

## Key claims

- Unit tests run entirely in-process (no infra) via `pytest tests/unit/ -v` and cover pydantic schema validation, required fields, enum constraints, and Postgres column mapping; the suite is ~30 tests.
- The smoke test (`tests/smoke.sh`) posts every sample event shape including a batch, triggers an expected 4xx, waits for Kafka → Postgres settlement, queries Postgres to verify all expected ids landed, and verifies idempotency (repost yields no duplicate row).
- The load test (`tests/load.sh`) accepts `N` (event count) and `C` (concurrency) environment variables and confirms all N events appear in Postgres after the run.
- The Postman collection (`tests/postman/OpenG2P-Audit-Manager.postman_collection.json`) is structured into folders: service endpoints, single-event success paths, single-event failure/denied outcomes, batch ingestion, and negative tests with assertions.
- Nine JSON fixtures under `tests/sample-events/` cover every realistic OpenG2P audit event shape and are directly usable as `curl -d @file.json` payloads.
- The smoke test supports environment-variable overrides: `AUDIT_URL`, `SETTLE_SECONDS`, `COMPOSE_PG_SERVICE`.
- Service endpoints covered by the Postman collection include `/v1/auditmanager/health`, `/v1/auditmanager/version`, `/v1/auditmanager/config`, and `/v1/auditmanager/docs`.

## Terminology introduced

- **Kafka → Postgres settle** — the asynchronous period between an event being accepted (202) by the Audit Manager and the record appearing in Postgres, driven by Kafka consumption; the smoke test waits a configurable `SETTLE_SECONDS` for this.
- **Idempotency** — re-posting the same event must not create a duplicate Postgres row; explicitly verified by the smoke test.
- **Sample events** — nine JSON fixtures shipped with the repo representing the full range of OpenG2P audit event shapes (login, views, updates, payment approve/reverse, etc.).

## Cross-references

- Audit Manager service (OpenG2P platform component)
- Kafka (message broker used between event ingestion and Postgres persistence)
- Postgres (audit event store)
- Postman / Bruno / Insomnia (compatible API clients for the provided collection)

## Notes for synthesis

- The full test README is at `tests/README.md` in the `audit-manager` repo (develop branch); this GitBook page is a summary — the repo file is more authoritative for exact invocation details.
- The 202 Accepted response code is the contract for successful event ingestion; this is load-bearing for any entity page describing the Audit Manager's public surface.
- No mention of CI integration (e.g., GitHub Actions); it is unclear whether these tests run automatically on PRs.
