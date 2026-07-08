---
title: 'Audit Manager: Technical Architecture'
type: source
slug: source-gitbook-platform-platform-services-audit-manager-technical-architecture
sources:
  - gitbook/platform/platform-services/audit-manager/technical-architecture.md
related:
  - entity-id-generator
  - entity-openg2p-deployment
  - entity-postgres-init
tags:
  - audit-manager
  - kafka
  - postgres
  - platform-services
  - scalability
  - reliability
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 1acf89846981a4e7d0ea73eb9bb4e3e3f6dc000c6c421718c344782da7f10930
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/audit-manager/technical-architecture
---
## Origin

GitBook page at `platform/platform-services/audit-manager/technical-architecture.md` in the OpenG2P documentation repository.

## Summary

This document records the deliberate design choices behind OpenG2P's Audit Manager service, explaining each alternative that was considered and rejected. The service uses an HTTP ingest endpoint that writes to an in-process queue, a Kafka topic as a durable buffer, and Postgres as the sink — with each component chosen for specific failure-mode and operational reasons. The storage model is a single Postgres table range-partitioned by month on `occurred_at`, with flat columns for common audit fields and a nullable JSONB `details` column for event-type-specific extras. Scalability is achieved by running both ingest and consumer roles on every pod, with Kafka consumer-group coordination providing partition assignment without custom code. Reliability is at-least-once delivery with idempotent insert; the only acknowledged data-loss scenario is an in-memory queue loss on a pod crash between HTTP accept and Kafka produce.

## Key claims

- Audits and application logs have fundamentally different requirements across retention, mutability, access control, schema rigidity, and loss tolerance; mixing them degrades both.
- HTTP was chosen as the ingest interface over a shared Python library to avoid coupling emitters to Python and its dependency environment; Odoo, non-Python services, CLI tools, and webhooks all need to emit audit events.
- Kafka sits between HTTP ingest and Postgres to (1) insulate callers from Postgres slowness/downtime, (2) enable horizontal scaling via consumer group partition assignment, and (3) allow event replay after a bad deploy.
- Postgres was chosen over ClickHouse, OpenSearch, and S3 because every OpenG2P deployment already operates it, and the expected volume (millions-per-day) is well within its capacity; the architecture allows migrating the Kafka consumer's sink to ClickHouse later without touching producers.
- Tables are created at runtime via `CREATE TABLE IF NOT EXISTS` (matching the `openg2p/id-generator` convention) rather than Alembic migrations, because the schema is essentially one partitioned table with ongoing partition maintenance.
- A single service image runs both HTTP ingest and Kafka consumer roles; a query API is deferred as a separate deployable if needed.
- Every pod does both ingest and consumer work; Kafka auto-assigns partitions to consumer group `openg2p-audit-consumer`; the hard ceiling on consumer parallelism equals the partition count (default 12).
- The HPA defaults to CPU-based autoscaling (70% target, 2–12 replicas); KEDA-based Kafka consumer lag metrics are recommended for more accurate scaling.
- Rough capacity envelope: ~5–10k HTTP events/sec per pod for ingest; ~2–5k rows/sec per partition consumer for the Postgres write path; overall ceiling is determined by Postgres throughput, not the service.
- At-least-once delivery is guaranteed; Kafka offsets are committed only after the Postgres transaction commits, so a pod crash between read and DB write causes re-delivery, not loss.
- In-memory queue loss on an HTTP pod crash between accept and Kafka produce is the one acknowledged data-loss window; mitigation is ≥2 replicas or replacing `asyncio.Queue` with a local durable spool.
- Events are keyed by `subject` (falling back to `actor.id`) so all events for a given entity land on the same partition, preserving per-entity ordering; cross-partition global ordering is not guaranteed and is considered correct for audits.
- Malformed events already in Kafka (schema drift) are logged, skipped, and forwarded to the `openg2p.audit.dlq` dead-letter topic.
- The `audit_events` table is range-partitioned by month; standard CloudEvents envelope fields and actor/action/outcome are promoted to flat columns; event-type-specific extras go into a nullable `details` JSONB column.
- Five indexes plus the primary key cover all expected query patterns without further tuning: primary key `(id, occurred_at)`, `(occurred_at DESC)`, `(actor_id, occurred_at DESC)`, `(resource_type, resource_id, occurred_at DESC)`, `(type, occurred_at DESC)`, and a partial index on `(trace_id)`.
- A background loop running hourly creates monthly partitions up to N months ahead (default N=3) and drops partitions older than the retention window (default 7 years, configurable to 0 to disable retention).
- Monthly partitioning enables instant retention enforcement via `DROP TABLE` rather than mass `DELETE`, and is compatible with TimescaleDB and pg_partman if adopted later.
- New indexes should be added idempotently to `_PARENT_INDEXES` in `src/audit_manager/models.py`; they propagate to all existing partitions on the next pod restart.

## Terminology introduced

- **Audit Manager** — the dedicated OpenG2P service responsible for receiving, buffering, and durably storing structured audit events, distinct from application logs.
- **`openg2p-audit-consumer`** — the Kafka consumer group name used by all Audit Manager replicas to coordinate partition assignment.
- **`openg2p.audit.dlq`** — the Kafka dead-letter queue topic to which malformed events already in Kafka are forwarded after being skipped.
- **`details` JSONB column** — the nullable column in `audit_events` that carries event-type-specific extras (full resource object, change diffs, contextual metadata) beyond the promoted flat columns.
- **`_PARENT_INDEXES`** — the list in `src/audit_manager/models.py` where index definitions are maintained; applied idempotently at startup and propagated to all child partitions.
- **`postgres-init`** — the Helm-run initialisation step (matching `openg2p/id-generator` convention) that creates the DB and user before the service creates its own tables at startup.

## Cross-references

- Kafka (message broker, already operated by OpenG2P deployments)
- Postgres (relational database, primary audit event sink)
- ClickHouse (considered and deferred as a future high-volume sink)
- TimescaleDB / pg_partman (named as compatible future options for compression)
- KEDA (Kubernetes Event-Driven Autoscaler, recommended for Kafka consumer lag metrics)
- openg2p/id-generator (the OpenG2P repo whose startup-table-creation convention the Audit Manager follows)
- OpenG2P Audit Manager deployment / operational runbook (referenced for query patterns covered by the defined indexes)
- Odoo (named as an existing OpenG2P service that motivates the HTTP-over-library choice)
- W3C `traceparent` header (the cross-system correlation mechanism surfaced via the `trace_id` index)

## Notes for synthesis

- The source is explicit and internally consistent; no contradictions detected.
- The document is forward-looking in two places: (1) a query API is described as a future separate deployable; (2) ClickHouse is described as the migration path if volume grows. Neither is currently implemented — entity synthesis should avoid stating these as current facts.
- The in-memory queue data-loss window is a documented, accepted trade-off, not a bug — entity pages should characterise this accurately rather than presenting at-least-once as an unconditional guarantee.
- The `openg2p/id-generator` convention reference is worth capturing in an entity or concept page about OpenG2P service initialisation patterns.
- Schema detail in this document is richer than typical source pages (full DDL for `audit_events`, full index list) — entity synthesis should characterise the schema and point at `src/audit_manager/models.py` rather than reproducing the DDL.
