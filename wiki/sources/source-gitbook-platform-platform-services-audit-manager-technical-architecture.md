---
title: Audit Manager – Technical Architecture
type: source
slug: source-gitbook-platform-platform-services-audit-manager-technical-architecture
sources:
  - gitbook/platform/platform-services/audit-manager/technical-architecture.md
related: []
tags:
  - audit-manager
  - kafka
  - postgres
  - partitioning
  - scalability
  - reliability
created: 2026-12-25T00:00:00.000Z
updated: 2026-12-25T00:00:00.000Z
confidence: high
source_hash: d475af070b751841a3fde6a62d8d9ee78ea973ed31d65e4204204b30339661b4
source_urls:
  - >-
    https://docs.openg2p.org/platform/platform-services/audit-manager/technical-architecture
---
## Origin

GitBook documentation page at `gitbook/platform/platform-services/audit-manager/technical-architecture.md`, part of the OpenG2P platform services documentation for the Audit Manager service.

## Summary

This document explains the design rationale, scalability model, reliability guarantees, and data-retention strategy for the Audit Manager service. The architecture centres on a three-tier pipeline: HTTP ingest (stateless, returns 202 from an in-memory queue) → Kafka (buffer and horizontal-scaling coordinator) → Postgres (append-only, monthly-partitioned sink). Each major design choice — dedicated service vs. structured logs, HTTP vs. shared library, Kafka vs. direct DB writes, Postgres vs. ClickHouse/OpenSearch/S3, single-service vs. split ingest/consumer/query — is documented alongside the specific alternatives rejected and why. The service provides at-least-once delivery with idempotent inserts and graceful pod-drain semantics, but explicitly does not guarantee durability for in-memory events across uncontrolled pod crashes. Measured throughput at 1 CPU is approximately 1,000 events/second end-to-end; the ceiling is Postgres write throughput, not the service itself.

## Key claims

- Audit events have fundamentally different requirements from application logs: multi-year retention, append-only/forensic mutability, strict typed schema, and zero loss tolerance — mixing them in one pipeline produces bad outcomes on both sides.
- HTTP was chosen as the ingest surface over a shared Python library because OpenG2P services include Odoo and potential non-Python components; HTTP is the universal integration surface.
- Kafka sits between HTTP ingest and Postgres to decouple Postgres downtime/slowness from callers, to coordinate horizontal consumer scaling via consumer groups, and to enable event replay on bad deploys.
- Postgres was chosen over ClickHouse, OpenSearch, and S3 because OpenG2P audit volume is millions-per-day (not billions), Postgres is already operated by every deployment, and the Kafka sink can be swapped later without touching producers.
- Tables are created at runtime with `CREATE TABLE IF NOT EXISTS` (not Alembic migrations), matching the OpenG2P convention established by [`openg2p/id-generator`](https://github.com/OpenG2P/id-generator).
- One combined ingest+consumer service was chosen for operational simplicity; a separate query API can be added later at a different auth boundary.
- Each pod runs both HTTP ingest (stateless, Kubernetes round-robins) and a Kafka consumer (coordinated via consumer group `openg2p-audit-consumer`); Kafka partition count (default 12) is the ceiling on consumer parallelism, so `HPA.maxReplicas` should not exceed partition count.
- Measured throughput at 1 CPU / 1 worker: ~1,000 events/second end-to-end. Prior to a December 2026 fix (versions ≤ `0.0.0-develop.26` and 1.2.0), the sender waited for Kafka ack per event, limiting throughput to ~19 events/second; a batch-send change fixed this.
- The service guarantees at-least-once delivery (Kafka offsets committed only after Postgres transaction commits), idempotent insert on `(id, occurred_at)`, backpressure signalled as 503 (never silent drop), and graceful pod-drain (queue sent to Kafka within 30 s on SIGTERM).
- The service does NOT guarantee durability for events held in the in-memory queue at the moment a pod is killed (crash, OOM, node failure); a controlled stop drains the queue safely.
- Events that Kafka permanently refuses are retried up to 5 times with exponential backoff (0.5 s base, doubling up to 10 s), then dropped with ERROR-level logging of id/source/type. Oversized events are not retried.
- Malformed events already in Kafka are logged, skipped, and forwarded to `openg2p.audit.dlq`.
- `audit_events` is range-partitioned by month on `occurred_at`; standard fields are promoted to flat columns; event-type-specific extras are in a nullable `details JSONB` column.
- Six indexes cover all forensic query patterns: PRIMARY KEY `(id, occurred_at)`, `(occurred_at DESC)`, `(actor_id, occurred_at DESC)`, `(resource_type, resource_id, occurred_at DESC)`, `(type, occurred_at DESC)`, and `(trace_id) WHERE trace_id IS NOT NULL`.
- Indexes on `(outcome, occurred_at)` and GIN on `details->'actor'->>'session_id'` were deliberately omitted as premature; guidance given for when to add them.
- Partition maintenance runs hourly: creates 3 months of forward partitions, drops partitions older than the retention window (default 7 years; `DROP TABLE` is instant).
- Monthly partitioning was chosen for investigator mental model, fast retention enforcement via `DROP TABLE`, Postgres partition pruning on `occurred_at` filters, and future compatibility with TimescaleDB/pg_partman.

## Terminology introduced

- **`openg2p-audit-consumer`** — Kafka consumer group name used by all Audit Manager replicas.
- **`database.partition_pre_create_months`** — config key controlling how many months ahead partitions are pre-created (default 3).
- **`database.partition_retention_months`** — config key controlling retention window (default 7 years; set to 0 to disable).
- **`ingest.drain_timeout_seconds`** — config key for maximum time a stopping pod spends flushing its in-memory queue to Kafka (default 30 s).
- **`kafka.producer.send_batch_size`** — config key for maximum events handed to the Kafka client per batch (default 500).
- **`kafka.producer.send_retries`** — config key for per-event Kafka retry count (default 5).
- **`openg2p.audit.dlq`** — dead-letter Kafka topic for malformed events that cannot be deserialized from the main topic.
- **`AUD-005`** — error code returned to callers during pod SIGTERM drain (after HTTP ingest is stopped).
- **`_PARENT_INDEXES`** — the constant in [`src/audit_manager/models.py`](https://github.com/OpenG2P/audit-manager/blob/develop/src/audit_manager/models.py) where index DDL is maintained.

## Cross-references

- Audit Manager service (OpenG2P platform services)
- Kafka (message broker dependency)
- Postgres (storage sink)
- ClickHouse, TimescaleDB (mentioned as future migration targets for high-volume scenarios)
- [`openg2p/id-generator`](https://github.com/OpenG2P/id-generator) (cited as the convention source for runtime table creation)
- Helm chart for Audit Manager (`terminationGracePeriodSeconds: 60`)
- KEDA (mentioned as option for Kafka consumer-lag-based HPA scaling)
- W3C `traceparent` header (trace_id correlation)
- OpenG2P open-agri-stack load test of December 2026 (referenced for the throughput regression discovery)
- Operational runbook / deployment documentation (`deployment.md`)

## Notes for synthesis

- The document cites a specific load-test dated December 2026 (`open-agri-stack/performance/load-test-2026-12.md`) that exposed both the ~19 events/second throughput bug and the 1.5–2% event loss on pod scale-down; that load test page should be ingested and cross-referenced.
- The throughput numbers (1,000 events/second end-to-end) are measured under constrained lab conditions (1 CPU, 1 worker, laptop Docker); production headroom claims should reference these constraints.
- The document explicitly defers a query API to a later addition ("a separate deployable, different auth boundary") — there is currently no query surface described here; synthesis passes should not assume one exists.
- The schema DDL table in the Retention section enumerates all columns; this is the canonical column list from documentation (not a migration file), so it may drift from the actual [`models.py`](https://github.com/OpenG2P/audit-manager/blob/develop/src/audit_manager/models.py) — flag for cross-check against the repo source.
- The `preStop` hook + `terminationGracePeriodSeconds: 60` values are load-bearing operational constants; entity page for Audit Manager should surface them in deployment shape.

## Links in the source

- [kafka/producer.py](https://github.com/OpenG2P/audit-manager/blob/develop/src/audit_manager/kafka/producer.py)
