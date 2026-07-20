---
title: 'Audit Manager: Technical Architecture'
type: source
slug: source-gitbook-platform-platform-services-audit-manager-technical-architecture
sources:
  - gitbook/platform/platform-services/audit-manager/technical-architecture.md
related:
  - entity-audit-manager
tags:
  - audit
  - kafka
  - postgres
  - architecture
  - partitioning
  - reliability
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: high
source_hash: 4972e3609329cb001a7f53e0a14d62cc01803f2ba7506cd4cfbaef974374e3bb
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/audit-manager/technical-architecture
---
## Origin

GitBook page `platform/platform-services/audit-manager/technical-architecture.md` — the design-rationale and architecture reference for the OpenG2P Audit Manager service.

## Summary

The Audit Manager is a dedicated HTTP-ingest → Kafka buffer → Postgres-sink pipeline for compliance-grade audit events. The document explains why each structural decision was made by contrasting it against rejected alternatives: application logs (wrong retention/mutability profile), a shared Python library (couples all emitters to one runtime), direct HTTP-to-Postgres (no buffering against DB outage or replay on bad deploy), and OLAP stores such as ClickHouse or OpenSearch (over-engineered for OpenG2P's millions-per-day volume, harder to operate). The service runs as a single combined ingest-and-consumer image whose replicas coordinate via a Kafka consumer group; horizontal scaling is bounded by topic partition count (default 12). Delivery is at-least-once with idempotent Postgres inserts; the one acknowledged gap is loss of events held in the in-process `asyncio.Queue` at pod-crash time. The `audit_events` table is range-partitioned monthly on `occurred_at`, with a background loop that creates future partitions and drops partitions beyond the configurable retention window (default 7 years).

## Key claims

- Audit events and application logs have fundamentally different requirements (retention years vs days, append-only vs rotatable, strict schema vs free-form) and must not share a pipeline.
- HTTP is chosen as the ingest surface over a shared Python library because OpenG2P's emitters include Odoo, non-Python components, and external webhooks that cannot share a Python dependency.
- The HTTP endpoint returns `202` from an in-memory `asyncio.Queue` in sub-millisecond time; the caller sees negligible latency even though Kafka sits downstream.
- Kafka sits between HTTP ingest and Postgres to absorb Postgres slowness/downtime, enable horizontal consumer coordination via consumer group `openg2p-audit-consumer`, and allow replay on bad deploys.
- Postgres is chosen over ClickHouse/OpenSearch/S3 because OpenG2P already operates Postgres, audit volume is millions-per-day (not billions), and the Kafka topic is unchanged if the sink is later migrated to ClickHouse.
- Tables are created at service startup with `CREATE TABLE IF NOT EXISTS` (matching the `openg2p/id-generator` convention) rather than Alembic migrations.
- One combined service image handles both HTTP ingest and Kafka consumer; per-partition parallelism is the coordination mechanism.
- Default HPA: CPU-based, 2–12 replicas, 70% target; `HPA.maxReplicas` should not exceed topic partition count (12 default).
- Capacity envelope (modest hardware, 2 CPU / 512 MiB per pod): ~5–10k events/sec ingest, ~2–5k rows/sec consumer; ceiling is Postgres write throughput, not the service itself.
- Delivery guarantee: at-least-once from Kafka to Postgres; Kafka offsets committed only after Postgres transaction commits (crash-safe).
- Acknowledged gap: events in the in-process queue are lost on pod crash; mitigation is ≥2 replicas or replacing `asyncio.Queue` with a local durable spool.
- Kafka partition key is `subject` (falling back to `actor.id`), ensuring per-entity ordering; cross-partition global ordering is not guaranteed or required.
- `audit_events` schema: CloudEvents envelope fields and core data fields (actor, action, outcome, reason) promoted to flat columns; event-type-specific extras (resource attributes, change diffs, context) stored in a nullable `details` JSONB column.
- Six indexes cover all forensic query patterns: `(id, occurred_at)` PK (dedup key), `(occurred_at DESC)`, `(actor_id, occurred_at DESC)`, `(resource_type, resource_id, occurred_at DESC)`, `(type, occurred_at DESC)`, and a partial `(trace_id) WHERE trace_id IS NOT NULL`.
- Partition maintenance runs hourly inside the service: creates N=3 months of future partitions and drops partitions older than the retention window (default 7 years, configurable to 0 to disable).
- Monthly partitioning chosen for: simple mental model, instant retention enforcement via `DROP TABLE`, Postgres query pruning on `occurred_at` filters, and compatibility with TimescaleDB/pg_partman if adopted later.
- Malformed events already in Kafka (schema drift) are logged, skipped, and forwarded to a dead-letter queue topic `openg2p.audit.dlq`.

## Terminology introduced

- **`openg2p-audit-consumer`** — Kafka consumer group name used by all Audit Manager replicas for partition coordination.
- **`openg2p.audit.dlq`** — Dead-letter Kafka topic for events that pass HTTP validation but fail deserialization inside the consumer (schema drift).
- **`details` JSONB column** — Nullable column carrying event-type-specific extras (resource attributes, change diffs, context fields) that are not promoted to flat columns.
- **`_PARENT_INDEXES`** — Symbol in `src/audit_manager/models.py` where `CREATE INDEX IF NOT EXISTS` statements are defined and propagated to all partitions on service restart.
- **Partition maintenance loop** — Background task (runs every hour by default) that creates future monthly partitions and enforces the retention window.

## Cross-references

- Audit Manager service (openg2p/audit-manager repository)
- Kafka (message broker used as the ingest buffer)
- Postgres (primary audit event store)
- ClickHouse / TimescaleDB (alternative sinks discussed as future migration targets)
- OpenG2P `id-generator` (referenced as the source of the `CREATE TABLE IF NOT EXISTS` at-startup convention)
- `postgres-init` Helm job (creates DB and user before the service starts)
- KEDA / custom metrics adapter (mentioned as enhancement for Kafka-lag-based HPA)
- W3C `traceparent` header (basis of the `trace_id` index for cross-system correlation)
- Operational runbook (`deployment.md#operational-runbook`) — document that lists all query patterns the defined indexes cover.

## Notes for synthesis

- The source explicitly documents which failure modes result in event loss versus which are safe; the entity page for Audit Manager should surface the acknowledged gap (in-process queue loss on pod crash) and its mitigations.
- The index selection rationale (including two indexes deliberately omitted) is unusually thorough; the entity page should point here rather than reproduce the index table.
- The `details` JSONB design decision (flat columns for common fields, JSONB only for extras) is non-obvious and carries forensic implications — worth capturing in the entity page's data model section.
- The statement "Kafka still carries the full CloudEvent, so forensic replay is possible from the topic if ever needed" implies a retention dependency on the Kafka topic that is not quantified in this document; that duration may be documented elsewhere and is worth flagging as a gap.
- The "one service, one image" decision is explicitly framed as right-for-now but not permanent; the entity page should note that a separate query API with a different auth boundary is a planned future path.
