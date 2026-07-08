---
title: OpenG2P Audit Manager
type: entity
slug: entity-audit-manager
commit_sha: 01daf0c352b8572ef57144299d89fde03656b037
sources:
  - raw/repos/audit-manager/README.md
  - raw/repos/audit-manager/docs/openapi.json
  - raw/repos/audit-manager/Dockerfile
  - raw/repos/audit-manager/pyproject.toml
  - raw/repos/audit-manager/helm/openg2p-audit-manager/Chart.yaml
  - raw/repos/audit-manager/helm/openg2p-audit-manager/values.yaml
  - raw/repos/audit-manager/helm/openg2p-audit-manager/questions.yaml
  - >-
    raw/repos/audit-manager/helm/openg2p-audit-manager/templates/audit-manager/configmap.yaml
  - >-
    raw/repos/audit-manager/helm/openg2p-audit-manager/templates/audit-manager/deployment.yaml
  - >-
    raw/repos/audit-manager/helm/openg2p-audit-manager/templates/audit-manager/topic-init-job.yaml
related:
  - entity-postgres-init
  - entity-openg2p-helm
  - entity-openg2p-deployment
tags:
  - audit
  - cloudevents
  - kafka
  - postgresql
  - platform-service
  - observability
created: 2026-07-08T00:00:00.000Z
updated: 2026-07-08T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/audit-manager/blob/01daf0c352b8572ef57144299d89fde03656b037/README.md
  - >-
    https://github.com/OpenG2P/audit-manager/blob/01daf0c352b8572ef57144299d89fde03656b037/docs/openapi.json
  - >-
    https://github.com/OpenG2P/audit-manager/blob/01daf0c352b8572ef57144299d89fde03656b037/Dockerfile
  - >-
    https://github.com/OpenG2P/audit-manager/blob/01daf0c352b8572ef57144299d89fde03656b037/pyproject.toml
  - >-
    https://github.com/OpenG2P/audit-manager/blob/01daf0c352b8572ef57144299d89fde03656b037/helm/openg2p-audit-manager/Chart.yaml
  - >-
    https://github.com/OpenG2P/audit-manager/blob/01daf0c352b8572ef57144299d89fde03656b037/helm/openg2p-audit-manager/values.yaml
  - >-
    https://github.com/OpenG2P/audit-manager/blob/01daf0c352b8572ef57144299d89fde03656b037/helm/openg2p-audit-manager/questions.yaml
  - >-
    https://github.com/OpenG2P/audit-manager/blob/01daf0c352b8572ef57144299d89fde03656b037/helm/openg2p-audit-manager/templates/audit-manager/configmap.yaml
  - >-
    https://github.com/OpenG2P/audit-manager/blob/01daf0c352b8572ef57144299d89fde03656b037/helm/openg2p-audit-manager/templates/audit-manager/deployment.yaml
  - >-
    https://github.com/OpenG2P/audit-manager/blob/01daf0c352b8572ef57144299d89fde03656b037/helm/openg2p-audit-manager/templates/audit-manager/topic-init-job.yaml
---
## Purpose

The Audit Manager is OpenG2P's centralised audit-event ingestion service. Any module in the platform that needs to record an auditable action (login, approval, data change, etc.) fires a CloudEvents-formatted HTTP call at this service and gets an immediate 202 Accepted back. The service decouples the caller from the audit store: events land in an in-process queue, are published to Kafka by a background producer, consumed by a local consumer, and persisted to a monthly-partitioned PostgreSQL table. Kafka and Postgres are never on the HTTP hot path. Designed as a shared platform service rather than a per-module component — all OpenG2P modules route audit events here.

## Public surface

Five endpoints under the `/v1/auditmanager/` prefix:

- Two ingest endpoints (`POST /events` and `POST /events/batch`) — both fire-and-forget with 202 Accepted. The batch endpoint accepts up to `ingest.max_batch_size` events per request; events in a batch are not atomic — overflow mid-batch returns a partial accepted count, not a rollback.
- `GET /health` — combined liveness + readiness probe; returns 200 only when startup is complete and Postgres is reachable. All Kubernetes probes in the shipped chart point here.
- `GET /version` — image build metadata (git commit, build timestamp) useful in smoke tests.
- `GET /config` — non-sensitive snapshot of effective runtime config (queue sizes, Kafka topic names, partition-maintenance settings). DB credentials and Kafka bootstrap URLs are deliberately excluded.

No auth scheme is declared in the OpenAPI spec — the service appears to trust callers on the network level (Istio service mesh handles mTLS). The error code namespace uses `AUD-xxx` prefixes (AUD-004 through AUD-007) for machine-parseable failure reasons.

Full spec: `raw/repos/audit-manager/docs/openapi.json`.

## Data model

The audit store is a single PostgreSQL database, partitioned by month. Each ingested CloudEvent becomes one row. Deduplication is enforced at insert time on the composite key `(id, occurred_at)` — at-least-once delivery from Kafka therefore never produces duplicate rows in the audit store.

No migration files are present in the structural sources, so column-level detail is not available here. What the config surface reveals:

- Monthly partitions are pre-created up to N months ahead (`partition_pre_create_months`, default 3) to avoid partition-creation overhead at insert time.
- Old partitions are dropped wholesale when they age past the retention threshold (`partition_retention_months`, default 84 — 7 years). Partition-drop is far cheaper than row-level `DELETE` at audit-log scale.
- A background maintenance loop runs every `partition_check_interval_seconds` (default 3600) to manage pre-creation and pruning.

The CloudEvent schema (as validated at ingest) includes at minimum `id`, `occurred_at`, and an `outcome` enum field (exact values visible in `docs/openapi.json` under the `CloudEvent` component schema).

## Rationale

The 202-immediate / Kafka-buffered architecture is a deliberate latency isolation choice: audit recording should never slow down or block the operation being audited. The in-process queue (default 10 000 events) absorbs bursts; the 503 backpressure response at queue overflow is an explicit admission that the caller must retry rather than silently losing events.

Monthly partitioning rather than a flat table is chosen for retention manageability at scale — dropping a partition is a metadata operation, whereas `DELETE WHERE occurred_at < X` on a multi-year audit table would be slow and write-amplifying.

Idempotent inserts on `(id, occurred_at)` are the mechanism that allows at-least-once Kafka delivery without application-level dedup logic in the consumer.

The Kafka topic init job (`topicInit`) runs as a Helm pre-install/pre-upgrade hook and is idempotent — safe to re-run, and can be disabled when topics are managed externally (e.g. via Strimzi `KafkaTopic` CRs). Partition count can only be increased by the job, never decreased, matching Kafka's own constraint.

## State and lifecycle

The service does not own application-level state machines. The relevant lifecycle is the partition lifecycle in the audit store:

- **Pre-created** — monthly partition exists but contains no rows (created up to 3 months ahead).
- **Active** — current month's partition receiving inserts.
- **Retained** — historical partitions within the retention window (default 7 years).
- **Dropped** — partition detached and deleted when older than `partition_retention_months`.

The in-process queue carries ephemeral event state between HTTP acceptance and Kafka publication; events in the queue are lost on pod crash (Kafka's at-least-once delivery covers replay for events that reached the topic but not yet the DB).

## Dependencies

**Internal:**
- `postgres-init` chart (OpenG2P Helm) — provisions the audit database and user before the service starts.
- `openg2p-helm` common library — shared Helm helpers used across all OpenG2P charts.

**External:**
- **PostgreSQL** — primary audit store. Connected via asyncpg (async driver). Host and credentials injected via environment variables.
- **Kafka** — event buffer between HTTP ingest and Postgres writer. aiokafka used for both producer and consumer. Default topic: `openg2p.audit.events`; DLQ: `openg2p.audit.dlq`. Bootstrap servers injected via `AUDIT_MANAGER__KAFKA__BOOTSTRAP_SERVERS`.
- **Istio** — service mesh handles network-level auth and TLS; no application-layer auth appears in the OpenAPI spec.
- **Python 3.11+**, FastAPI, Uvicorn — runtime stack.

## Cross-layer flows

- Audit event ingest from platform modules: a module posts a CloudEvent to `/v1/auditmanager/events`, receives 202, and the event is persisted asynchronously — no flow page exists yet.
- Kafka DLQ handling for malformed or undeliverable events — no flow page exists yet.

## Deployment shape

Single Deployment with default 2 replicas and HPA (min 2, max 12, CPU 70% / memory 80%). HPA max replicas should be kept ≤ Kafka topic partition count (default 12) to avoid idle consumers.

Startup sequence on a fresh install:
1. `topic-init` Helm pre-install hook provisions the Kafka topic and DLQ (idempotent, retries 3 times).
2. `postgres-checker` init container polls until the database is reachable.
3. Main container starts; `/health` returns 503 until internal startup completes and Postgres is confirmed healthy, then becomes 200.

Configuration is mounted as a YAML ConfigMap (`/app/config/config.yaml`). DB password is injected from a Kubernetes Secret. Image runs as non-root (uid 1000). Istio VirtualService routes `/v1/auditmanager/` to the ClusterIP service.

See: `raw/repos/audit-manager/helm/openg2p-audit-manager/values.yaml` for all tunables; `raw/repos/audit-manager/helm/openg2p-audit-manager/questions.yaml` for the Rancher UI surface.

## Where to read deeper

- `raw/repos/audit-manager/docs/openapi.json` — full endpoint and schema definitions, including the CloudEvent field set and AUD-xxx error codes.
- `raw/repos/audit-manager/helm/openg2p-audit-manager/values.yaml` — all runtime tunables (queue sizes, Kafka producer/consumer settings, partition maintenance, HPA bounds).
- `raw/repos/audit-manager/helm/openg2p-audit-manager/templates/audit-manager/topic-init-job.yaml` — Kafka topic provisioning logic, including partition-growth idempotency and Strimzi coexistence notes.
- `raw/repos/audit-manager/Dockerfile` — multi-stage build; environment variable surface for DB and Uvicorn config.
- `raw/repos/audit-manager/pyproject.toml` — Python dependency set and version constraints.
