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
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: 1acf89846981a4e7d0ea73eb9bb4e3e3f6dc000c6c421718c344782da7f10930
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/audit-manager/technical-architecture
---
## Origin

GitBook page at `gitbook/platform/platform-services/audit-manager/technical-architecture.md`, documenting the design rationale, scalability model, delivery guarantees, and storage strategy for the OpenG2P Audit Manager service.

## Summary

The Audit Manager is a dedicated HTTP-ingest → Kafka → Postgres pipeline for compliance-grade audit events, intentionally kept separate from application logs because audits require multi-year append-only retention, strict schema, and zero-loss guarantees that the log pipeline cannot provide. Callers submit events over HTTP (universal integration surface); an in-process asyncio queue absorbs spikes and produces to Kafka; consumer pods within a single consumer group write batched rows to a monthly-partitioned Postgres table. Postgres was chosen over ClickHouse or OpenSearch because OpenG2P's volume (millions/day) fits comfortably, and the Kafka topic acts as a migration seam — the sink can be replaced without touching producers. Every pod runs both ingest and consumer roles; the Kafka consumer group handles partition assignment and rebalancing automatically. Delivery is at-least-once with idempotent insert on `(id, occurred_at)`; the only acknowledged gap is in-memory queue loss on a pod crash between HTTP accept and Kafka produce.

## Key claims

- A dedicated audit service is preferred over structured application logs because the two have incompatible requirements: retention (years vs days), mutability (append-only vs rotated), loss tolerance (serious incident vs acceptable), and access audience.
- HTTP was chosen as the ingest interface over a shared Python library to support non-Python emitters (Odoo, external webhooks, CLI tools, scripts). The HTTP endpoint returns `202` from an in-memory queue in sub-millisecond time, making the extra network hop negligible.
- Kafka decouples ingest from Postgres for three reasons: Postgres unavailability must not block audit emission; Kafka consumer groups handle horizontal write scaling without custom code; events in Kafka can be replayed after a bad deploy or schema migration.
- Postgres was chosen over ClickHouse, OpenSearch, and S3 because OpenG2P already operates it, and audit volume (millions/day) fits easily with monthly partitioning. The Kafka topic boundary means the sink can be swapped to ClickHouse later without changing producer code.
- Table schema is runtime-created via `CREATE TABLE IF NOT EXISTS` (not Alembic), following the `id-generator` convention. Schema evolution is handled as idempotent DDL in `src/audit_manager/models.py`.
- One unified service image runs both HTTP ingest and Kafka consumer; query API, if ever needed, would be added as a separate deployable.
- Horizontal scaling: every pod handles both ingest (stateless, round-robined) and consumer (auto-assigned partitions). Consumer parallelism is capped at the Kafka topic's partition count (default 12); `HPA.maxReplicas` should not exceed this.
- Default HPA: CPU-based, 70% target, 2–12 replicas. KEDA-based Kafka consumer lag metric is recommended for more accurate scaling.
- Rough capacity envelope: ~5–10k events/sec ingest per pod; ~2–5k rows/sec per partition consumer; ceiling is Postgres write throughput, not the service.
- Delivery guarantees: at-least-once from Kafka to Postgres; idempotent insert on `(id, occurred_at)`; `503` under backpressure (no silent drop); crash-safe (Kafka offsets committed only after Postgres transaction commits).
- Known gap: events in a pod's in-process asyncio queue are lost if that pod crashes before producing to Kafka. Mitigation: run ≥2 replicas; optionally replace the queue with a local durable spool.
- Event ordering: events keyed by `subject` (fallback: `actor.id`), so all events for a given entity land on the same partition and are ordered. Cross-partition ordering is not guaranteed and is considered correct for audits.
- Schema: CloudEvents envelope fields (id, source, type, time, subject, trace) and core data fields (actor, action, outcome, reason) are promoted to flat columns; event-type-specific extras go into a nullable `details JSONB` column.
- The full CloudEvents envelope is retained in Kafka, enabling forensic replay from the topic even if the Postgres copy is damaged.
- Six index groups are defined on the parent partitioned table: PRIMARY KEY `(id, occurred_at)`, `(occurred_at DESC)`, `(actor_id, occurred_at DESC)`, `(resource_type, resource_id, occurred_at DESC)`, `(type, occurred_at DESC)`, and a partial `(trace_id) WHERE trace_id IS NOT NULL`.
- Two indexes were deliberately not added (`(outcome, occurred_at DESC)` and a GIN on `details->'actor'->>'session_id'`) with explicit low-cardinality or selectivity reasoning.
- Partition maintenance runs every hour inside the service: creates partitions for the next N months (default N=3) and drops partitions older than the retention window (default 7 years, configurable to 0 to disable). Dropping a monthly partition is instant.
- Monthly partitioning was chosen for investigator readability, fast retention enforcement via `DROP TABLE`, query pruning on `occurred_at` filters, and future compatibility with TimescaleDB or pg_partman.

## Terminology introduced

- **Audit Manager** — the OpenG2P service that ingests, buffers, and persists compliance-grade audit events, distinct from the application log pipeline.
- **openg2p-audit-consumer** — the Kafka consumer group name used by all Audit Manager pod replicas.
- **openg2p.audit.dlq** — the dead-letter queue Kafka topic to which malformed events already in Kafka (schema drift) are forwarded after being skipped.
- **`details` JSONB** — the nullable column on `audit_events` carrying event-type-specific extras (full resource object, change diffs, context fields) not promoted to flat columns.
- **Partition headroom** — the number of future monthly partitions pre-created by the maintenance loop (default 3 months).
- **`_PARENT_INDEXES`** — the constant in `src/audit_manager/models.py` listing idempotent `CREATE INDEX IF NOT EXISTS` statements applied at startup to the parent table.

## Cross-references

- Audit Manager service (OpenG2P platform services)
- Kafka (event streaming broker used as the ingest buffer)
- Postgres (audit event store, monthly-partitioned)
- ClickHouse (considered and rejected as sink; noted as a future upgrade path at scale)
- TimescaleDB (noted as a future-compatible compression option)
- OpenSearch / Elasticsearch (considered and rejected)
- S3 / object storage (considered and rejected)
- KEDA (referenced as an optional Kafka consumer lag custom metrics source for HPA)
- `openg2p/id-generator` (the OpenG2P repo whose `postgres-init` + runtime DDL convention the Audit Manager follows)
- W3C `traceparent` header (used to populate `trace_id` for cross-system correlation)
- CloudEvents (the event envelope format whose fields are partially promoted to flat columns)
- HPA (Kubernetes Horizontal Pod Autoscaler, enabled by default on the service)

## Notes for synthesis

- The in-memory queue loss on pod crash is explicitly acknowledged as a known gap. If entity pages for the Audit Manager are written, this should be surfaced in State and lifecycle or Dependencies rather than treated as a reliability claim.
- The "start on Postgres, migrate sink to ClickHouse later" pattern is a deliberate architectural seam worth noting in any entity or concept page about audit infrastructure extensibility.
- Retention default of 7 years is stated but not tied to a specific compliance regulation — synthesis should flag this as a reasonable default, not a regulatory mandate, unless a separate source confirms otherwise.
- The source references `deployment.md#operational-runbook` for query patterns, suggesting a companion page exists; that page should be ingested and cross-linked.
- The source links to `src/audit_manager/models.py` in the `OpenG2P/audit-manager` repo on GitHub — that file is the authoritative schema and index definition source.
