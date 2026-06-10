---
title: Audit Trail in OpenG2P
type: concept
slug: concept-audit-trail
sources:
  - raw/repos/audit-manager/README.md
  - raw/repos/audit-manager/docs/openapi.json
  - raw/repos/audit-manager/pyproject.toml
  - raw/repos/audit-manager/helm/openg2p-audit-manager/Chart.yaml
  - raw/repos/audit-manager/helm/openg2p-audit-manager/values.yaml
related:
  - entity-audit-manager
  - concept-openg2p-security
  - concept-openg2p-platform
  - concept-openg2p-stack
tags:
  - audit
  - cloudevents
  - kafka
  - compliance
  - security
  - platform-services
  - postgresql
  - partitioning
created: 2026-06-10T00:00:00.000Z
updated: 2026-06-10T00:00:00.000Z
confidence: high
source_urls:
  - >-
    https://github.com/OpenG2P/audit-manager/blob/01daf0c352b8572ef57144299d89fde03656b037/README.md
  - >-
    https://github.com/OpenG2P/audit-manager/blob/01daf0c352b8572ef57144299d89fde03656b037/docs/openapi.json
  - >-
    https://github.com/OpenG2P/audit-manager/blob/01daf0c352b8572ef57144299d89fde03656b037/pyproject.toml
  - >-
    https://github.com/OpenG2P/audit-manager/blob/01daf0c352b8572ef57144299d89fde03656b037/helm/openg2p-audit-manager/Chart.yaml
  - >-
    https://github.com/OpenG2P/audit-manager/blob/01daf0c352b8572ef57144299d89fde03656b037/helm/openg2p-audit-manager/values.yaml
---
## Definition

Every OpenG2P registry backend service emits a CloudEvents 1.0 envelope to the centralised Audit Manager on every API call. The canonical event payload carries three required fields — `actor`, `action`, and `outcome` — forming a "who did what, and did it succeed" record. Emission is fire-and-forget: the `AuditMiddleware` in each Backend-for-Frontend service uses `asyncio.create_task` so audit I/O never delays an API response. The Audit Manager is itself async-buffered: it accepts events into a bounded in-process queue (returns 202 immediately), then asynchronously publishes to a Kafka topic, from which a consumer group drains into PostgreSQL. Audit data is retained for 7 years in monthly range-partitioned PostgreSQL tables. There are no read/query endpoints on the Audit Manager — consumers access audit data directly via PostgreSQL.

## Where it appears

- [[entity-audit-manager]] — full entity description: async buffer architecture, data model (monthly partitioning, idempotency key, DLQ), deployment shape, Kafka/PostgreSQL dependencies
- [[source-gitbook-platform-platform-services-audit-manager-readme]] — overview: who did what, when, and whether it succeeded; covers logins, permission checks, beneficiary updates, payment approvals, admin actions, system reversals
- [[source-gitbook-platform-platform-services-audit-manager-functional-specifications]] — CloudEvents v1.0 envelope specification; required `data.actor`, `data.action`, `data.outcome` fields; canonical event schema
- [[source-gitbook-platform-platform-services-audit-manager-technical-architecture]] — design rationale: why HTTP→queue→Kafka→Postgres (vs. direct DB writes); why bounded queue for backpressure; why monthly partitioning for retention
- [[source-gitbook-platform-platform-services-audit-manager-integration-with-registry-readme]] — AuditMiddleware pattern: every registry BFF service installs its own middleware; fire-and-forget `asyncio.create_task`; deliberate no-sync-wait design
- [[source-gitbook-platform-platform-services-audit-manager-integration-with-registry-audit-middleware]] — Staff Portal API `AuditMiddleware` implementation detail
- [[source-gitbook-platform-platform-services-audit-manager-integration-with-registry-partner-api]] — Partner API `AuditMiddleware` — structurally mirrors the Staff Portal implementation
- [[source-gitbook-platform-platform-services-audit-manager-testing]] — three-layer test approach: unit (no infra), e2e (docker compose with live Kafka+Postgres), performance

## Variants and decisions

**Fire-and-forget delivery is deliberate.** A failed or slow Audit Manager does not surface to the API caller. This prioritises availability over guaranteed audit completeness. Operators requiring regulatory guarantees (e.g., no missed events) must monitor the Kafka dead-letter topic (`openg2p.audit.dlq`) and the in-process queue fill rate (observable via `GET /v1/auditmanager/config`), and consider adding compensating controls if strict completeness is required.

**Bounded in-process queue as explicit backpressure.** When the queue (`queue_max_size`, default 10,000 events) is full, the service returns 503 with error code `AUD-001` rather than accepting unbounded memory growth. Callers should retry on 503; a sustained 503 rate indicates the Kafka consumer is not keeping pace with ingest.

**Monthly range partitioning for 7-year retention.** Dropping an expired partition is a single DDL statement (O(1)), vs. a row-by-row `DELETE` on a monolithic table that would be expensive at audit-data scale. New partitions are pre-created 3 months ahead (`partition_pre_create_months`) and automatically dropped after the retention window (`partition_retention_months`, default 84 months). The 7-year default aligns with common government programme data retention requirements.

**Idempotent writes on `(id, occurred_at)`.** The consumer enforces idempotency on the composite natural key derived from the CloudEvent `id` and timestamp. Kafka consumer restarts that cause a message to be re-processed do not produce duplicate audit rows.

**Read access is out-of-band via PostgreSQL.** No query API exists on the Audit Manager. This is a deliberate design choice: it keeps the ingest path simple and avoids building a query API for a use case (audit log review, compliance reporting) that is inherently infrequent and can tolerate direct database access or a reporting layer (Apache Superset) on top of PostgreSQL.

**CloudEvents 1.0 envelope standard.** Using the standard CloudEvents schema means any OpenG2P module can produce audit events without a bespoke client library, and standard CloudEvents tooling (routers, schema registries, transformers) can process the event stream.

## Related concepts

- [[concept-openg2p-security]]
- [[concept-openg2p-platform]]
- [[concept-openg2p-stack]]
