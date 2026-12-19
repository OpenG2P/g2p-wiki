---
title: Audit Trail in OpenG2P
type: concept
slug: concept-audit-trail
sources:
  - raw/repos/audit-manager/README.md
  - raw/repos/audit-manager/docs/openapi.json
  - raw/repos/audit-manager/helm/openg2p-audit-manager/values.yaml
  - raw/repos/awe/README.md
  - raw/repos/consent-manager/README.md
related:
  - entity-audit-manager
  - entity-awe
  - entity-consent-manager
  - concept-openg2p-security
  - concept-approval-workflow
  - concept-consent-management
tags:
  - audit
  - compliance
  - cloudevent
  - append-only
  - retention
  - partition
  - kafka
created: 2026-09-13T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_urls:
  - >-
    https://github.com/OpenG2P/audit-manager/blob/21106840eb0f60ed7e9abb6c2eac30bcf8965172/README.md
  - >-
    https://github.com/OpenG2P/audit-manager/blob/21106840eb0f60ed7e9abb6c2eac30bcf8965172/docs/openapi.json
  - >-
    https://github.com/OpenG2P/audit-manager/blob/21106840eb0f60ed7e9abb6c2eac30bcf8965172/helm/openg2p-audit-manager/values.yaml
  - >-
    https://github.com/OpenG2P/awe/blob/934912dbd7dae04ce5e91851973b1483228d73f5/README.md
  - >-
    https://github.com/OpenG2P/consent-manager/blob/727bbbc29f6a561da26576fb45db5dd6db24a6cb/README.md
cross_input_hash: 28eb4982a1c3cff58098816cfba6447a8c7a9cdd4675c1f55b0c10c30f3126d7
---
## Definition

OpenG2P implements audit trails at three complementary levels: a centralised platform-level event sink (Audit Manager) that any service can write to via CloudEvents over HTTP; module-level structured audit stores for high-stakes domain operations (AWE admin/ops mutations, Consent Manager staff decisions); and queryable admin audit endpoints in AWE and CM. The platform sink is append-only, idempotent on `(id, occurred_at)` — duplicate writes on Kafka consumer replay after a crash produce no duplicate rows — and retains events for seven years by default. The sink is a leaf service: nothing in OpenG2P depends on it at runtime, so its availability does not gate any operational flow.

## Where it appears

- [[entity-audit-manager]] — the centralised sink; `POST /v1/auditmanager/events` and `/events/batch`; in-process asyncio queue → aiokafka producer → Kafka → aiokafka consumer → idempotent PostgreSQL insert; monthly range-partitioned table; default retention 84 months (7 years); HPA 2–12 replicas capped by Kafka partition count; dead-letter queue for events that fail Kafka or DB processing
- [[entity-awe]] — `AuditAction` table records all AWE admin and ops mutations with actor, action, resource type/id, and before/after snapshots; queryable via the AWE admin audit endpoint filtered by actor, action, resource, and date range
- [[entity-consent-manager]] — staff decisions on assisted consent requests are queryable via `GET /consent/v1/decisions` (admin-only via `decisions_controller.py`, filterable by partner and decision outcome); `ConsentArtefact` records carry a `revoked_at` timestamp for the revocation audit trail

## Variants and decisions

**Centralised sink plus per-service domain logs**: The Audit Manager provides a tamper-resistant centralised stream that modules cannot modify after writing. AWE and CM additionally maintain domain-specific audit stores that expose structured query interfaces (filter by actor, action, partner, etc.). These are complementary — the centralised sink cannot be queried by domain semantics, but it cannot be selectively modified by the domain service either.

**202-first acknowledgement**: The Audit Manager returns `202 Accepted` the moment an event enters the in-process asyncio queue, not when it reaches Kafka or PostgreSQL. Events held only in the queue are lost on a hard process crash before the Kafka producer flushes. This is a deliberate availability trade-off: callers are never blocked by database write latency at the cost of a small crash-window loss window. Kafka is the durable boundary — once an event reaches Kafka, it survives pod restarts.

**Partition-level retention**: The 7-year default is enforced by dropping old monthly partitions via a single DDL statement (`DROP TABLE PARTITION`). Row-level deletion at audit-log volumes would be prohibitively slow and cause index bloat. Partition drop is near-instantaneous and requires no subsequent VACUUM. A background loop inside the service pre-creates future partitions (default 3 months ahead) and drops expired ones on a configurable check interval (default 3600s).

**HPA constraint requires manual operator attention**: The `maxReplicas` HPA setting must not exceed the Kafka topic's partition count (default 12). Excess replicas become idle consumers with no assigned partitions, wasting resources without additional throughput. The Helm chart documents this constraint in `questions.yaml` but cannot enforce it automatically.

**Batch ingest is non-atomic**: `POST /events/batch` accepts up to 500 events per call but is explicitly non-atomic. If the in-process queue fills mid-batch, the response reports only the events accepted rather than failing the whole request. Callers must handle partial acceptance.

**Operational endpoints as audit aids**: The `/config` endpoint returns non-sensitive tunables (Kafka topic names, ingest queue sizes, retention settings) but deliberately excludes secrets and bootstrap URLs. The `/version` endpoint exposes the commit SHA and build timestamp baked into the image — useful for confirming exactly which image is deployed against an audit log entry.

## Related concepts

- [[concept-openg2p-security]]
- [[concept-approval-workflow]]
- [[concept-consent-management]]
