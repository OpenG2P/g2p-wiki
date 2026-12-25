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
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 4b0a585ea8200bdefc87c90b4e33cd46ea825c0377f5af0b6faa67cc5cb4d6c5
source_urls:
  - https://docs.openg2p.org/platform/platform-services/audit-manager/testing
---
## Origin

GitBook page at `gitbook/platform/platform-services/audit-manager/testing.md`; full test detail lives in [`tests/README.md`](https://github.com/OpenG2P/audit-manager/blob/develop/tests/README.md) of the `OpenG2P/audit-manager` repository.

## Summary

The Audit Manager test suite is organised into three distinct layers. Unit tests (~51 cases, sub-second, no infra) validate CloudEvent schema constraints, Kafka producer batching and back-pressure behaviour, and Postgres consumer durability semantics using fake clients. A smoke test spins up `docker compose`, posts every sample event shape, waits for the Kafka-to-Postgres pipeline to settle, and verifies idempotency. A load test fires N events across C concurrent workers and confirms all N rows land in Postgres. A Postman collection (importable into Bruno or Insomnia) mirrors the same coverage interactively with inline test-script assertions.

## Key claims

- Unit tests require no Docker; they use fake Kafka and Postgres clients and complete in about one second.
- The producer suite verifies batch sending (not one-at-a-time), per-entity keying, `503 AUD-004` on a full queue, retry of failed sends without resending the successful portion of a batch, drop-and-log for permanently unsendable events, and bounded shutdown (`503 AUD-005` during drain).
- The consumer suite verifies that a failed Postgres write is retried (not skipped), that a missing monthly partition is created on demand, that a row Postgres refuses is dropped and logged without blocking the rest, that a failed commit does not stop the consumer, and that in-flight reads are flushed and committed before a rebalance or stop.
- The consumer subscribes before starting so its first group join receives the topic's partitions.
- The smoke test verifies idempotency: reposting an event must not create a duplicate row.
- The load test accepts `N` (event count) and `C` (concurrency) as environment variables.
- The smoke test accepts `AUDIT_URL`, `SETTLE_SECONDS`, and `COMPOSE_PG_SERVICE` overrides.
- Nine JSON fixtures under [`tests/sample-events/`](https://github.com/OpenG2P/audit-manager/tree/develop/tests/sample-events) cover every realistic OpenG2P audit shape and are usable directly with `curl -d @file.json`.
- Error codes `AUD-004` (queue full) and `AUD-005` (shutdown in progress) are defined and tested.

## Terminology introduced

- **AUD-004** — error code returned (`503`) when the internal event queue is full.
- **AUD-005** — error code returned (`503`) when the service is shutting down and no longer accepting new events.
- **settle** (`SETTLE_SECONDS`) — configurable wait time between posting events and querying Postgres in the smoke test, allowing the async Kafka→Postgres pipeline to drain.

## Cross-references

- Audit Manager (the service under test)
- Kafka (event transport between producer and consumer layers)
- Postgres (durable audit store, monthly-partitioned)
- CloudEvent schema (the envelope format validated by `test_cloud_event_schema.py`)
- Docker Compose (used for smoke test infra)
- Postman / Bruno / Insomnia (collection importable into any of these)

## Notes for synthesis

- The three-layer test architecture (unit → smoke → load) is a reusable pattern worth noting in an entity page for Audit Manager under a testing or quality section.
- The explicit idempotency guarantee (repost = no duplicate row) is a load-bearing behavioural claim that should be surfaced in the Audit Manager entity page.
- The error codes `AUD-004` and `AUD-005` suggest a wider `AUD-*` error catalogue; synthesis should check whether other codes are documented elsewhere.
- Monthly partitioning of Postgres (partition created on demand when absent) is an operational detail relevant to the data model section of the entity page.

## Links in the source

- [tests/postman/OpenG2P-Audit-Manager.postman_collection.json](https://github.com/OpenG2P/audit-manager/blob/develop/tests/postman/OpenG2P-Audit-Manager.postman_collection.json)
