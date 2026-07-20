---
title: Audit Trail
type: concept
slug: concept-audit-trail
sources:
  - raw/repos/audit-manager/README.md
  - raw/repos/audit-manager/docs/openapi.json
  - raw/repos/audit-manager/helm/openg2p-audit-manager/values.yaml
  - raw/repos/awe/docs/openapi.json
related:
  - entity-audit-manager
  - entity-awe
  - concept-openg2p-security
  - concept-openg2p-modules
tags:
  - audit
  - cloudevents
  - kafka
  - postgresql
  - retention
  - append-only
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: high
source_urls:
  - >-
    https://github.com/OpenG2P/audit-manager/blob/b63bc7753efed44a199939a6033c99539d628295/README.md
  - >-
    https://github.com/OpenG2P/audit-manager/blob/b63bc7753efed44a199939a6033c99539d628295/docs/openapi.json
  - >-
    https://github.com/OpenG2P/audit-manager/blob/b63bc7753efed44a199939a6033c99539d628295/helm/openg2p-audit-manager/values.yaml
  - >-
    https://github.com/OpenG2P/awe/blob/201996b6919f3e74def2b6bac25cf5306c5f2e3c/docs/openapi.json
---
## Definition

OpenG2P provides a two-layer audit trail: a platform-wide audit sink ([[entity-audit-manager]]) that receives CloudEvents from any service, and service-local audit logs (e.g., AWE's `AuditAction` table) that track entity-level operations within a specific service. The two layers serve different purposes — the platform sink provides a single, tamper-resistant, long-retention store for all auditable events across the platform; the service-local logs provide queryable audit access scoped to a single service's operations. Both are append-only.

## Where it appears

**Platform-level (Audit Manager):**
- [[entity-audit-manager]] accepts CloudEvents via `POST /v1/auditmanager/events` or `/events/batch`. Calls return `202 Accepted` immediately; persistence is async via Kafka → PostgreSQL.
- Events are stored in monthly-partitioned PostgreSQL tables. Partitions older than the retention window (default 84 months / 7 years) are dropped atomically. Pre-created N months ahead (default 3).
- Inserts are idempotent on `(id, occurred_at)`, making Kafka consumer replays after crash safe — no duplicate rows.
- No authentication on the ingest endpoint — the service is assumed to be an internal cluster service behind Istio mTLS.

**Service-level (AWE `AuditAction`):**
- [[entity-awe]] maintains an `AuditAction` table recording all admin and ops actions with before/after snapshots.
- Queryable via `GET /v1/awe/admin/audit/actions`, filterable by actor, action, resource, and date range.
- This is AWE-scoped — it captures who changed which policy, who managed which delegation — not a general platform audit.

## Variants and decisions

**202-first availability trade-off**: Events in the Audit Manager's in-process queue are lost on hard crash before the Kafka producer flushes. This is an explicit trade-off: caller availability is not blocked by Kafka or PostgreSQL latency, but a sub-second window of events could be lost on pod restart. Kafka at-least-once delivery with idempotent inserts handles durability once the event leaves the in-process queue. See [[entity-audit-manager]] Rationale.

**HPA capped by Kafka partition count**: Audit Manager replicas must not exceed the Kafka topic's partition count (default 12). Each replica is both an HTTP ingest worker and a Kafka consumer; excess replicas over the partition count sit idle with no assigned partitions. This constraint is documented but not automatically enforced.

**Partition-level retention vs. row-level deletion**: Dropping a monthly partition is a single DDL statement — near-instantaneous, no index bloat, no VACUUM pressure. This is why monthly partitioning was chosen over a retention column plus periodic `DELETE`.

**Gap — audit ingestion auth**: The Audit Manager has no visible auth on its ingest endpoints; it relies on network policy (internal-only service) for access control. This means any pod in the cluster can submit audit events. Whether this is intentional (openness to encourage broad adoption) or a gap is not stated in sources — the entity page notes this as an open design question.

## Related concepts

- [[concept-openg2p-security]]
- [[entity-audit-manager]]
- [[entity-awe]]
