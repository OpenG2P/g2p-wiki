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
  - concept-approval-workflow-engine
  - concept-consent-data-sharing
tags:
  - audit
  - compliance
  - cloudevent
  - append-only
  - retention
  - partition
  - kafka
created: 2026-09-13T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: high
source_urls:
  - >-
    https://github.com/OpenG2P/audit-manager/blob/21106840eb0f60ed7e9abb6c2eac30bcf8965172/README.md
  - >-
    https://github.com/OpenG2P/audit-manager/blob/21106840eb0f60ed7e9abb6c2eac30bcf8965172/docs/openapi.json
  - >-
    https://github.com/OpenG2P/audit-manager/blob/21106840eb0f60ed7e9abb6c2eac30bcf8965172/helm/openg2p-audit-manager/values.yaml
  - >-
    https://github.com/OpenG2P/awe/blob/dc4d45a260d19270d34aaa4b285d3d8dfb5c1229/README.md
  - >-
    https://github.com/OpenG2P/consent-manager/blob/727bbbc29f6a561da26576fb45db5dd6db24a6cb/README.md
cross_input_hash: bd19de396765923143f249919d25a770aaf0917da7bd76f5984934951e58cb39
---
## Definition

OpenG2P implements audit trails at three complementary levels: a centralised platform-level event sink ([[entity-audit-manager]]) that any service can write to via CloudEvents over HTTP; module-level structured audit stores for high-stakes domain operations (AWE admin/ops mutations, Consent Manager staff decisions); and queryable admin audit endpoints in AWE and CM. The platform sink is append-only, idempotent on `(id, occurred_at)` — duplicate writes on Kafka consumer replay after a crash produce no duplicate rows — and retains events for seven years by default. The sink is a leaf service: nothing in OpenG2P depends on it at runtime, so its availability does not gate any operational flow.

## Where it appears

- [[entity-audit-manager]] — the centralised sink. `POST /v1/auditmanager/events` (single) and `/events/batch` (up to `max_batch_size`, default 500 per call); in-process asyncio queue → Kafka producer → Kafka → Kafka consumer → idempotent PostgreSQL insert. Monthly range-partitioned table; default retention 84 months (7 years); HPA 2–12 replicas capped by Kafka partition count; dead-letter queue (DLQ) for events that fail Kafka or DB processing. Three additional operational endpoints: `/health` (combined liveness + readiness probe), `/version` (commit SHA and build timestamp baked into image), `/config` (non-sensitive tunables snapshot — Kafka topic names, ingest queue sizes, retention settings; secrets excluded). Error codes `AUD-004` through `AUD-007` are part of the public contract: queue-full (503), service starting/stopping (503), DB unhealthy (503), and batch-too-large (400).

- [[entity-awe]] — the `audit_action` table records all AWE admin and ops mutations (delivery retries, policy activations, request cancellations, task reassignments) with actor, action, resource type/id, and before/after snapshots. Queryable via the AWE admin audit endpoint, filterable by actor, action, resource, and date range. `AWE_ADMIN` and `AWE_VIEWER` roles govern access. This is distinct from the `approval_event` table, which is the append-only lifecycle event log read by the webhook dispatcher.

- [[entity-consent-manager]] — staff decisions on assisted consent requests are queryable via `GET /consent/v1/decisions` (admin-only via `decisions_controller.py`, filterable by partner and decision outcome); `ConsentArtefact` records carry a `revoked_at` timestamp for the revocation audit trail. The decisions endpoint is scoped to `AWE_ADMIN` / `AWE_VIEWER`-equivalent Keycloak roles.

## Variants and decisions

**Centralised sink plus per-service domain logs.** The Audit Manager provides a tamper-resistant centralised stream that modules cannot modify after writing. AWE and CM additionally maintain domain-specific audit stores that expose structured query interfaces (filter by actor, action, partner, decision, etc.). These are complementary — the centralised sink cannot be queried by domain semantics, but it cannot be selectively modified by the domain service either. Neither replaces the other: compliance auditors use the sink; operational teams use the domain-specific endpoints.

**202-first acknowledgement.** The Audit Manager returns `202 Accepted` the moment an event enters the in-process asyncio queue, not when it reaches Kafka or PostgreSQL. Events held only in the queue are lost on a hard process crash before the Kafka producer flushes. This is a deliberate availability trade-off: callers are never blocked by database write latency, at the cost of a small crash-window loss. Kafka is the durable boundary — once an event reaches Kafka, it survives pod restarts.

**At-least-once delivery with idempotent insert.** The Kafka consumer uses manual offset commit (`enableAutoCommit: false`). A pod crash before commit causes redelivery; the idempotent PostgreSQL insert keyed on `(id, occurred_at)` absorbs replays without producing duplicate rows. The combination guarantees exactly-once persistence across normal restarts and crash-recovery cycles.

**Partition-level retention.** The 7-year default is enforced by dropping old monthly partitions via a single DDL statement. Row-level deletion at audit-log volumes would be prohibitively slow and cause index bloat; partition drop is near-instantaneous and requires no subsequent VACUUM. A background loop inside the service pre-creates a configurable number of future partitions (default 3 months) and drops old ones on a configurable check interval (default 3600s).

**HPA ceiling coupled to Kafka partition count.** Each replica runs one Kafka consumer; Kafka assigns at most one partition per consumer in the group. Scaling replicas beyond the partition count produces idle consumers — a waste of resources with no throughput benefit. The Helm chart encodes this constraint in its `questions.yaml` description for `maxReplicas`.

**Non-sensitive config endpoint.** `GET /v1/auditmanager/config` exposes Kafka topic names, ingest queue sizes, and retention settings without exposing secrets or bootstrap URLs. This enables operational introspection (confirming which topic the service is writing to, what retention is active) without granting access to the secret plane.

**Cluster-internal only.** The Audit Manager exposes no external-facing routes. The assumed boundary is the Istio VirtualService, which routes only cluster-internal traffic. No authentication mechanism is declared in the OpenAPI spec — trust is enforced at the network layer, not at the service layer. This keeps the ingest hot path as lightweight as possible.

## Related concepts

- [[concept-openg2p-security]] — audit trail as a security control: tamper-resistance, 7-year retention, before/after snapshots in AWE domain logs
- [[concept-approval-workflow-engine]] — AWE's `audit_action` table is the per-service domain log complementing the centralised sink
- [[concept-consent-data-sharing]] — CM's decisions audit and `revoked_at` timestamps complete the consent lifecycle audit record
