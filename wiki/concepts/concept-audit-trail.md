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
updated: 2026-09-13T00:00:00.000Z
confidence: high
source_urls:
  - >-
    https://github.com/OpenG2P/audit-manager/blob/b63bc7753efed44a199939a6033c99539d628295/README.md
  - >-
    https://github.com/OpenG2P/audit-manager/blob/b63bc7753efed44a199939a6033c99539d628295/docs/openapi.json
  - >-
    https://github.com/OpenG2P/audit-manager/blob/b63bc7753efed44a199939a6033c99539d628295/helm/openg2p-audit-manager/values.yaml
  - >-
    https://github.com/OpenG2P/awe/blob/201996b6919f3e74def2b6bac25cf5306c5f2e3c/README.md
  - >-
    https://github.com/OpenG2P/consent-manager/blob/954ee5f21b87245c3c5dfc2583552881f23d4f77/README.md
---
## Definition

OpenG2P implements audit trails at three complementary levels: a centralised platform-level event sink (Audit Manager) that any service can write to via CloudEvents over HTTP; module-level structured audit tables for high-stakes domain operations (AWE admin/ops actions, Consent Manager verification decisions); and queryable admin audit endpoints in AWE and CM. The platform sink is append-only, idempotent on `(id, occurred_at)` — duplicate writes on Kafka consumer replay after a crash produce no duplicate rows — and retains events for seven years by default. The sink is a leaf service: nothing in OpenG2P depends on it at runtime, so its availability does not gate any operational flow.

## Where it appears

- [[entity-audit-manager]] — the centralised sink; `POST /v1/auditmanager/events` and `/events/batch`; in-process queue → aiokafka producer → Kafka → aiokafka consumer → idempotent PostgreSQL insert; monthly range-partitioned table; default retention 84 months (7 years); HPA 2–12 replicas capped by Kafka partition count
- [[entity-awe]] — `AuditAction` table records all AWE admin and ops actions with before/after snapshots; queryable via the AWE admin audit endpoint filtered by actor, action, resource, and date range
- [[entity-consent-manager]] — `DecisionLog` appended on every `POST /consent/v1/validate` call; queryable by staff admin; `ConsentArtefact` carries `revoked_at` timestamp for the revocation audit trail

## Variants and decisions

- **Centralised sink plus per-service domain logs**: The Audit Manager provides a tamper-resistant centralised stream. AWE and CM additionally maintain domain-specific audit tables that expose structured query interfaces (filter by actor, action, resource). These are complementary — the centralised sink cannot be queried by domain semantics, but it cannot be modified by the domain service either.
- **202-first acknowledgement**: The Audit Manager returns `202 Accepted` the moment an event enters the in-process queue, not when it reaches Kafka or PostgreSQL. Events in the in-process queue are lost on a hard process crash before the Kafka producer flushes them. This is a deliberate availability trade-off: callers are never blocked by database write latency at the cost of a small crash-window exposure window.
- **Partition-level retention**: The 7-year default is enforced by dropping old monthly partitions via a single DDL statement (`DROP TABLE PARTITION`). Row-level deletion at audit-log volumes would be prohibitively slow and cause index bloat. Partition drop is near-instantaneous and requires no subsequent VACUUM.
- **HPA constraint requires manual operator attention**: The `maxReplicas` HPA setting must not exceed the Kafka topic's partition count (default 12). Excess replicas become idle consumers with no partitions assigned, wasting resources without providing additional throughput. The Helm chart documents this constraint in `questions.yaml` and `values.yaml` but cannot enforce it automatically.
- **Batch ingest is non-atomic**: `POST /events/batch` accepts up to 500 events per call but is explicitly non-atomic. If the in-process queue fills mid-batch, the response reports how many events were accepted rather than failing the whole request. Callers must handle partial acceptance.

## Related concepts

- [[concept-openg2p-security]]
- [[concept-approval-workflow]]
- [[concept-consent-management]]
- [[entity-audit-manager]]
