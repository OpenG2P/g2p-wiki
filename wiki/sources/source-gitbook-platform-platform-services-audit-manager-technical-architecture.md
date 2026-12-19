---
title: 'Audit Manager: Technical Architecture'
type: source
slug: source-gitbook-platform-platform-services-audit-manager-technical-architecture
sources:
  - gitbook/platform/platform-services/audit-manager/technical-architecture.md
related: []
tags:
  - audit
  - kafka
  - postgres
  - partitioning
  - reliability
  - scalability
  - platform-services
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: b6b7a2e5c31d0f18e16a070112f118e5aabbaf3ddc9a4e53d967556135049316
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/audit-manager/technical-architecture
---
## Origin

GitBook page at `gitbook/platform/platform-services/audit-manager/technical-architecture.md`, part of the OpenG2P platform services documentation for the Audit Manager component.

## Summary

The Audit Manager uses a three-layer pipeline — HTTP ingest → in-memory queue → Kafka → Postgres — where each layer was deliberately chosen over simpler alternatives on the grounds of language-agnosticism (HTTP over a Python library), decoupling under backpressure (Kafka over direct-to-Postgres), and operational familiarity (Postgres over ClickHouse/OpenSearch/S3). Every pod runs both the HTTP ingest side and the Kafka consumer side concurrently, with Kafka's consumer-group protocol handling partition assignment and rebalancing. The storage model is a range-partitioned Postgres table with monthly child partitions; five indexes plus the primary key cover all documented query patterns. Delivery is at-least-once from Kafka to Postgres with idempotent inserts, but events held only in the pod's in-memory queue are lost on a crash (not a graceful stop). A December 2026 load test identified a throughput ceiling of ~19 events/second in pre-`0.0.0-develop.26` builds caused by sequential Kafka acknowledgement; batching fixes raised throughput to ~1,000 events/second end-to-end on a single pod at 1 CPU.

## Key claims

- Audit events have fundamentally different requirements from application logs (retention years vs. days, append-only vs. rotated, strict schema vs. free-form, zero loss tolerance vs. some loss OK); mixing them degrades both.
- HTTP was chosen as the ingest surface over a shared Python library to allow non-Python producers (Odoo, webhooks, CLI tools) to emit events.
- Kafka sits between HTTP ingest and Postgres to absorb Postgres slowness/downtime, to coordinate horizontal scaling via consumer groups, and to enable event replay on bad deploys.
- Postgres was chosen over ClickHouse, OpenSearch, and S3 at OpenG2P's scale (millions-per-day) because every deployment already operates it; the design allows swapping the Kafka consumer's sink to ClickHouse later without touching producers.
- Tables are created at runtime via `CREATE TABLE IF NOT EXISTS` (following the `id-generator` convention), not via Alembic, because the schema is essentially one partitioned table.
- One combined service (not separate ingest/consumer/query services) keeps operational complexity low; a separate query service can be added later if needed.
- The `audit_events` table is range-partitioned by month on `occurred_at`; child partitions for the current month and next two are pre-created at startup and refreshed hourly.
- Flat columns carry CloudEvents envelope fields plus actor/action/outcome/reason; a nullable JSONB `details` column carries event-type-specific extras; the full CloudEvents envelope is NOT stored (Kafka retains it for forensic replay).
- Six indexes (PK + five named indexes) cover all query patterns: time-range, actor forensics, resource forensics, event-type filtering, and W3C trace correlation.
- At-least-once delivery is guaranteed from Kafka to Postgres; idempotent insert on `(id, occurred_at)` prevents duplicates from redelivery.
- In-memory queue events are lost on pod crash (OOM, node failure) but NOT on graceful stop (scale-down, upgrade, drain): the `preStop` hook + drain timeout ensure the queue is flushed to Kafka before shutdown.
- Events that cannot be sent to Kafka after 5 retries are dropped; their ids are logged at ERROR level.
- Partition retention enforces a configurable window (default 7 years); dropping a monthly partition is instantaneous (`DROP TABLE`), making long retention cheap.
- Maximum consumer parallelism is bounded by the Kafka partition count (default 12); `HPA.maxReplicas` should not exceed this.
- Measured throughput (December 2026, 1 pod, 1 CPU, ~0.7 KB events): ~1,000 events/second end-to-end; sender alone ~8,000/second; pre-fix builds ~19/second.

## Terminology introduced

- **At-least-once delivery** — Kafka-to-Postgres guarantee; duplicates resolved by idempotent insert, not exactly-once semantics.
- **In-memory queue** — the `asyncio.Queue` inside the ingest pod that buffers events between HTTP accept and Kafka produce; lost on pod crash.
- **Consumer group `openg2p-audit-consumer`** — the Kafka consumer group name used by all Audit Manager pods.
- **Dead-letter queue `openg2p.audit.dlq`** — Kafka topic to which malformed events already in Kafka (schema drift) are forwarded rather than dropped silently.
- **`details` JSONB column** — nullable column carrying event-type-specific extras (full resource object, changes diff, context map) not promoted to flat columns.
- **`database.partition_pre_create_months`** — config key controlling how many months ahead partitions are pre-created (default 3).
- **`database.partition_retention_months`** — config key controlling the retention window; set to 0 to disable retention enforcement.
- **`ingest.drain_timeout_seconds`** — config key controlling how long the pod waits to flush its queue to Kafka on graceful shutdown (default 30 s).
- **`kafka.producer.send_batch_size`** — config key controlling how many queued events are handed to the Kafka client per batch (default 500).
- **`kafka.producer.send_retries`** — config key controlling retry count for failed Kafka sends (default 5).
- **`_PARENT_INDEXES`** — the constant in `src/audit_manager/models.py` where new indexes are added as idempotent DDL.

## Cross-references

- Audit Manager service (the entity this page describes)
- Kafka (message broker dependency)
- Postgres (storage sink)
- OpenG2P id-generator (`openg2p/id-generator`) — cited as the precedent for the runtime-DDL table-creation pattern
- Helm chart for Audit Manager — referenced for `terminationGracePeriodSeconds: 60`
- Open Agri Stack load test of December 2026 (`open-agri-stack/performance/load-test-2026-12.md`) — cited as the source of the throughput findings
- Audit Manager operational runbook (`deployment.md#operational-runbook`) — referenced as the document that lists the query patterns the indexes cover
- ClickHouse, TimescaleDB, OpenSearch, S3 — alternatives considered and rejected (or deferred) for the storage sink
- KEDA — mentioned as an option for Kafka consumer-lag-based HPA scaling
- W3C `traceparent` / trace header — standard referenced for the `trace_id` column

## Notes for synthesis

- The load test reference (`open-agri-stack/performance/load-test-2026-12.md`) points to a file outside the Audit Manager's own GitBook subtree; synthesis should check whether that page exists under `raw/gitbook/` and cross-link if so.
- The source links to `src/audit_manager/models.py` on GitHub and to `deployment.md#operational-runbook` within the same docs section; synthesis of an entity page should surface both as "where to read deeper" pointers.
- The capacity table cites a specific measurement date (11 December 2026) and highly specific hardware context (laptop, Docker, 1 CPU, 1 worker); treat throughput numbers as indicative, not production benchmarks.
- The source is silent on authentication/authorisation for the HTTP ingest endpoint and for any query API — these are gaps for the entity page's public-surface section.
- The source states a query API "can be added later as a separate deployable" but does not describe one; no query API should be implied in the entity page until a source documents it.
