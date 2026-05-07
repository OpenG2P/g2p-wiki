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
created: 2026-05-07T00:00:00.000Z
updated: 2026-05-07T00:00:00.000Z
confidence: high
source_hash: 1acf89846981a4e7d0ea73eb9bb4e3e3f6dc000c6c421718c344782da7f10930
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/audit-manager/technical-architecture
---
## Origin

GitBook page at `gitbook/platform/platform-services/audit-manager/technical-architecture.md`, part of the OpenG2P platform-services documentation for the Audit Manager.

## Summary

This document explains every major design decision in the Audit Manager's architecture and the alternatives that were rejected. The service uses an HTTP ingest endpoint feeding an in-memory asyncio queue, which a Kafka producer drains into a topic, which a consumer group then writes to a monthly-partitioned Postgres table. Kafka sits in the middle to absorb Postgres slowness, enable horizontal consumer scaling via consumer-group assignment, and provide replayability for bad deploys. Postgres was preferred over ClickHouse, OpenSearch, or S3 because OpenG2P's typical audit volume (millions per day, not billions) fits Postgres comfortably and avoids introducing a new platform dependency; the Kafka topic acts as an abstraction boundary that allows the sink to be swapped later without touching producers. The schema uses flat columns for the CloudEvents envelope and the core audit fields, with a nullable JSONB `details` column for event-type-specific extras, and a background loop manages monthly partition creation and retention-window enforcement.

## Key claims

- Audit events and application logs have fundamentally different requirements (retention years vs. days, append-only vs. rotated, strict schema vs. free-form, zero loss tolerance vs. some loss OK), and mixing them degrades both.
- HTTP is the chosen ingest surface because it is language-agnostic; OpenG2P services include Odoo, potential non-Python components, CLI tools, and external webhooks — a shared Python library would force Python version/dependency coupling on all of them.
- The HTTP endpoint returns `202` from an in-memory queue in sub-millisecond time, making the extra network hop over direct-to-Kafka negligible from the caller's perspective.
- Kafka sits between HTTP ingest and Postgres to: (1) decouple producers from Postgres downtime, (2) let Kafka's consumer-group protocol handle horizontal consumer coordination with no custom code, and (3) enable event replay if a deploy corrupts the write path.
- The system delivers **at-least-once** guarantees from Kafka to Postgres via idempotent `INSERT ... ON CONFLICT DO NOTHING` on `(id, occurred_at)`; Kafka offsets are committed only after the Postgres transaction commits.
- Events in the HTTP ingest pod's in-memory queue are lost if that pod crashes before producing to Kafka — this is a known, documented gap; mitigations are ≥2 replicas or replacing the asyncio.Queue with a durable local spool.
- The `audit_events` table is range-partitioned by month on `occurred_at`; a background loop (hourly) creates future partitions (default 3-month headroom) and drops partitions beyond a configurable retention window (default 7 years) via `DROP TABLE`, which is instant.
- Tables and indexes are created at service startup using `CREATE TABLE IF NOT EXISTS` / `CREATE INDEX IF NOT EXISTS`, matching the OpenG2P convention from `openg2p/id-generator`, rather than Alembic migrations.
- Six indexes are defined on the parent table and propagated to child partitions: primary key `(id, occurred_at)`, `(occurred_at DESC)`, `(actor_id, occurred_at DESC)`, `(resource_type, resource_id, occurred_at DESC)`, `(type, occurred_at DESC)`, and a partial `(trace_id) WHERE trace_id IS NOT NULL`.
- `outcome` and GIN indexes on `details` JSONB are explicitly deferred as premature optimisation; the doc gives specific conditions under which they would become justified.
- Partition count (default 12) is the hard ceiling on concurrent Kafka consumer parallelism; `HPA.maxReplicas` should not exceed partition count. Partitions can be increased but never decreased.
- The default HPA is CPU-based (70% target, 2–12 replicas); the document recommends KEDA or a custom metrics adapter on Kafka consumer lag for more accurate scaling, since the ingest path is deliberately fast.
- The design choice to run ingest and consumer in a single service (one codebase, one image, one Helm chart) is explicitly justified by operational simplicity at OpenG2P's current scale; a separate query API with a different auth boundary is noted as a future option.
- If Postgres write throughput becomes the ceiling, the consumer sink can be moved to ClickHouse or TimescaleDB without changing producer code.
- Events are Kafka-keyed by `subject` (falling back to `actor.id`), guaranteeing per-entity ordering within a partition; cross-partition ordering is not guaranteed and is described as correct for audit semantics.
- The full CloudEvents envelope is carried in Kafka and is available for forensic replay even though only promoted flat columns (not the full envelope) are stored in Postgres.

## Terminology introduced

- **Audit Manager** — the dedicated OpenG2P service for collecting, buffering, and persisting audit events, distinct from application logging infrastructure.
- **`openg2p-audit-consumer`** — the Kafka consumer group name used by all Audit Manager replicas; Kafka auto-assigns partitions to members of this group.
- **`openg2p.audit.dlq`** — the dead-letter Kafka topic to which malformed events that pass HTTP validation but fail schema parsing in the consumer are forwarded.
- **`details` JSONB column** — the nullable column that stores event-type-specific extras (full `resource` object beyond type/id, `changes[]` diff, `context{}` object); standard fields are promoted to flat columns instead.
- **`_PARENT_INDEXES`** — the symbol in `src/audit_manager/models.py` where index DDL is registered; indexes defined there propagate automatically to all monthly partitions.
- **Partition maintenance loop** — the background hourly process inside the service that creates upcoming monthly partitions and drops partitions older than the retention window.

## Cross-references

- Audit Manager service (OpenG2P platform service)
- Kafka (message broker; OpenG2P already operates it, so no new dependency cost)
- Postgres (the chosen sink; operated by every OpenG2P deployment)
- ClickHouse (considered and deferred; noted as the right answer at billions-of-rows scale)
- TimescaleDB (noted as a future-compatible compression option)
- OpenSearch / Elasticsearch (considered and rejected for structured forensic query use)
- S3 / object storage (considered and rejected due to poor point-query ergonomics)
- `openg2p/id-generator` (the OpenG2P repo whose startup-DDL convention the Audit Manager follows)
- KEDA (mentioned as the recommended mechanism for consumer-lag-based HPA)
- CloudEvents (the envelope format used for Kafka messages and for the `id`, `source`, `type`, `time`, `subject`, `trace` fields promoted to flat columns)
- W3C `traceparent` header (the source of the `trace_id` field, used for cross-system correlation)
- Operational runbook (`deployment.md#operational-runbook`) — referenced as the source of the query patterns the indexes are designed to cover

## Notes for synthesis

- The document is unusually explicit about trade-offs and rejected alternatives, making it high-value for an entity page's `## Rationale` section; the entity page for the Audit Manager should summarise these choices rather than re-enumerate them.
- The in-memory-queue crash gap (events lost between HTTP accept and Kafka produce) is a known, documented limitation — the entity page should flag this under `## State and lifecycle` or a failure-modes callout.
- The document references `deployment.md#operational-runbook` for the query patterns that drove index selection; that document should be ingested to complete the picture of operational usage.
- The partition count ceiling on consumer parallelism (`HPA.maxReplicas ≤ partitions`) is an operator constraint that belongs in the entity's `## Deployment shape` section.
- No contradiction with other sources detected; this is the authoritative architecture rationale document for the service.
