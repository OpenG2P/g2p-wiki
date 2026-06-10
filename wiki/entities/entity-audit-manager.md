---
title: OpenG2P Audit Manager
type: entity
slug: entity-audit-manager
commit_sha: 01daf0c352b8572ef57144299d89fde03656b037
sources:
  - raw/repos/audit-manager/README.md
  - raw/repos/audit-manager/docs/openapi.json
  - raw/repos/audit-manager/pyproject.toml
  - raw/repos/audit-manager/Dockerfile
  - raw/repos/audit-manager/helm/openg2p-audit-manager/Chart.yaml
  - raw/repos/audit-manager/helm/openg2p-audit-manager/values.yaml
  - raw/repos/audit-manager/helm/openg2p-audit-manager/questions.yaml
  - >-
    raw/repos/audit-manager/helm/openg2p-audit-manager/templates/audit-manager/configmap.yaml
  - >-
    raw/repos/audit-manager/helm/openg2p-audit-manager/templates/audit-manager/deployment.yaml
  - >-
    raw/repos/audit-manager/helm/openg2p-audit-manager/templates/audit-manager/topic-init-job.yaml
related: []
tags:
  - audit
  - cloudevents
  - kafka
  - platform-service
  - postgresql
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
    https://github.com/OpenG2P/audit-manager/blob/01daf0c352b8572ef57144299d89fde03656b037/Dockerfile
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

The Audit Manager is the centralised audit-event ingestion service for the OpenG2P platform. Any module that needs to emit an auditable event sends a CloudEvent to this service over HTTP; the service validates, buffers, and durably persists it. The design is fire-and-forget from the caller's perspective: a `202 Accepted` is returned the instant the event lands in an in-process queue — Kafka and PostgreSQL latency are never on the caller's hot path. This makes it suitable as a shared sidecar concern for all OpenG2P modules rather than requiring each module to implement its own audit persistence.

## Public surface

5 endpoints under the `/v1/auditmanager/` prefix, split into two functional groups:

**Ingest (write-only, no auth listed in spec):**
- `POST /v1/auditmanager/events` — accepts one CloudEvent, returns 202 immediately. On queue overflow or unready state returns 503 with an `AUD-00x` error code.
- `POST /v1/auditmanager/events/batch` — accepts up to `ingest.max_batch_size` events. Batching is a transport optimisation only; each event becomes a separate row in Postgres. On partial overflow, the response reports the count actually accepted — the batch is not atomic.

**Observability (read-only, no auth):**
- `GET /v1/auditmanager/health` — combined liveness and readiness probe; returns 200 only when startup is complete **and** Postgres is healthy. This is the single endpoint Kubernetes probes use.
- `GET /v1/auditmanager/version` — returns git commit and build timestamp baked into the Docker image at build time.
- `GET /v1/auditmanager/config` — returns effective non-sensitive tunables (queue sizes, Kafka topic names, partition maintenance settings). Secrets and Kafka bootstrap URLs are deliberately excluded.

The surface is unusually small for a platform service: there are no query/read endpoints. Audit data is write-only from this service's perspective — reads are expected to go direct to Postgres. Full schema in `raw/repos/audit-manager/docs/openapi.json`.

## Data model

The service owns one PostgreSQL database whose central table holds persisted CloudEvents. The key design facts:

- The table is **monthly range-partitioned** on the event timestamp (`occurred_at`). Partitions are pre-created (`partition_pre_create_months`, default 3 months ahead) and automatically dropped after the retention window (`partition_retention_months`, default 84 months / 7 years). A background loop handles partition lifecycle at a configurable interval.
- Idempotency is enforced on the composite key `(id, occurred_at)` — replaying a crashed consumer cannot produce duplicate rows.
- A **dead-letter queue** exists on the Kafka side (not a separate Postgres table) for events that fail consumer-side processing.

No migration files were present in the ingested source; the schema shape is inferred from the OpenAPI `CloudEvent` schema and the Helm config surface.

## Rationale

The async-buffer architecture (HTTP → in-process queue → Kafka → Postgres) solves a concrete conflict: audit callers need low-latency writes, but PostgreSQL inserts under high fan-in are slow. Kafka decouples the two: the HTTP layer acknowledges as soon as the event is in the bounded in-process queue, and the consumer drains into Postgres at its own pace. The in-process queue is deliberately bounded (`queue_max_size`, default 10 000) — when full, the service returns 503 rather than accepting unbounded memory growth, providing explicit backpressure to callers.

Monthly range partitioning on Postgres is chosen over a single large table because audit data has a natural time-series access pattern and a fixed retention policy. Dropping an old partition is a single DDL statement (O(1) for the database), whereas deleting rows from a monolithic table at scale is expensive. The 7-year default aligns with common government programme retention requirements.

The CloudEvents envelope standard is used for the event schema, providing a vendor-neutral wire format that any OpenG2P module can produce without a bespoke client library.

## State and lifecycle

An audit event moves through the following states:

```
RECEIVED (HTTP POST) → QUEUED (in-process) → PUBLISHED (Kafka topic)
                                                      ↓
                                             PERSISTED (PostgreSQL)
                                             
RECEIVED (HTTP POST) → REJECTED (422, schema validation fail)
QUEUED → [503 backpressure if queue full before enqueue]
PUBLISHED → DLQ (Kafka dead-letter topic, if consumer-side failure)
```

The in-process queue is the only transient state — a service restart between `QUEUED` and `PUBLISHED` can lose events in that buffer. Events that reach Kafka are durable (subject to topic retention) and will be re-attempted by the consumer group after restart.

## Dependencies

**External:**
- **PostgreSQL** — primary audit store. Connected via SQLAlchemy async + asyncpg. Host, database, and credentials injected as environment variables at runtime; password sourced from a Kubernetes Secret.
- **Apache Kafka** — event buffer between HTTP ingest and Postgres writer. Bootstrap servers injected via `AUDIT_MANAGER__KAFKA__BOOTSTRAP_SERVERS`. Default topic `openg2p.audit.events`, DLQ topic `openg2p.audit.dlq`, consumer group `openg2p-audit-consumer`.

**Runtime stack:** Python 3.13, FastAPI, Uvicorn, aiokafka, SQLAlchemy (asyncio), asyncpg, Pydantic v2.

**Helm dependencies:**
- `openg2p/common` 2.30.0 — shared Helm helpers
- `openg2p/postgres-init` 1.1.0 — optional job to create the database and user on first install

## Cross-layer flows

- Audit event ingest flow (caller → HTTP → in-process queue → Kafka producer → Kafka consumer → PostgreSQL) — no flow page exists yet
- Platform-wide module audit emission pattern (how OpenG2P modules decide what to emit and how they call this service) — no flow page exists yet

## Deployment shape

Single Deployment (`audit-manager`) in a single Kubernetes namespace. Default configuration:

- **2 replicas minimum, HPA up to 12** (CPU 70%, memory 80%). The HPA ceiling is explicitly noted to be ≤ Kafka partition count (default 12) to prevent consumers exceeding partition assignment capacity.
- **Kafka topic init job** runs as a Helm `pre-install`/`pre-upgrade` hook, idempotently creates or grows the audit topic and DLQ. Can be disabled for externally managed topics (e.g. Strimzi). The job waits up to 5 minutes for Kafka to become reachable before failing.
- **postgres-init subchart** creates the database and user on first install. Can be disabled if the database is provisioned externally.
- **Istio VirtualService** routes `/v1/auditmanager/` to the service's ClusterIP. Istio Gateway is disabled by default (expects an existing shared gateway named `internal`).
- Config is mounted as a ConfigMap at `/app/config/config.yaml` inside the container. Kafka bootstrap URL and DB password are injected as environment variables (password from a Kubernetes Secret).
- Container runs as non-root uid 1000.

## Where to read deeper

- `raw/repos/audit-manager/docs/openapi.json` — full CloudEvent schema, error codes (AUD-004 through AUD-007), and response envelopes
- `raw/repos/audit-manager/helm/openg2p-audit-manager/values.yaml` — all tunables with inline comments explaining the Kafka/HPA partition relationship and retention defaults
- `raw/repos/audit-manager/helm/openg2p-audit-manager/templates/audit-manager/topic-init-job.yaml` — topic init logic including the partition-grow-only invariant
- `raw/repos/audit-manager/helm/openg2p-audit-manager/questions.yaml` — operator-facing vocabulary for all configurable knobs (useful for operator/developer vocabulary mapping)
