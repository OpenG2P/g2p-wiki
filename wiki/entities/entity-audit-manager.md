---
title: Audit Manager
type: entity
slug: entity-audit-manager
commit_sha: 21106840eb0f60ed7e9abb6c2eac30bcf8965172
sources:
  - raw/repos/audit-manager/README.md
  - raw/repos/audit-manager/docs/openapi.json
  - raw/repos/audit-manager/pyproject.toml
  - raw/repos/audit-manager/Dockerfile
  - raw/repos/audit-manager/helm/openg2p-audit-manager/Chart.yaml
  - raw/repos/audit-manager/helm/openg2p-audit-manager/values.yaml
  - raw/repos/audit-manager/helm/openg2p-audit-manager/questions.yaml
related: []
tags:
  - audit
  - cloudevents
  - kafka
  - postgresql
  - platform-service
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/audit-manager/blob/21106840eb0f60ed7e9abb6c2eac30bcf8965172/README.md
  - >-
    https://github.com/OpenG2P/audit-manager/blob/21106840eb0f60ed7e9abb6c2eac30bcf8965172/docs/openapi.json
  - >-
    https://github.com/OpenG2P/audit-manager/blob/21106840eb0f60ed7e9abb6c2eac30bcf8965172/pyproject.toml
  - >-
    https://github.com/OpenG2P/audit-manager/blob/21106840eb0f60ed7e9abb6c2eac30bcf8965172/Dockerfile
  - >-
    https://github.com/OpenG2P/audit-manager/blob/21106840eb0f60ed7e9abb6c2eac30bcf8965172/helm/openg2p-audit-manager/Chart.yaml
  - >-
    https://github.com/OpenG2P/audit-manager/blob/21106840eb0f60ed7e9abb6c2eac30bcf8965172/helm/openg2p-audit-manager/values.yaml
  - >-
    https://github.com/OpenG2P/audit-manager/blob/21106840eb0f60ed7e9abb6c2eac30bcf8965172/helm/openg2p-audit-manager/questions.yaml
input_hash: 2d858945fc49580fb75c17ad09bf03312a69d8103671f47c8a4d54555041f3d4
---
## Purpose

OpenG2P Audit Manager is a centralised audit-event ingestion service for the OpenG2P platform. Any module that needs to record an audit trail posts a CloudEvent to this service over HTTP; the service immediately returns 202 Accepted and handles durable persistence asynchronously through a Kafka buffer into partitioned PostgreSQL. Its role in the stack is to decouple audit writes from the hot path of every other service, provide a single schema-validated ingest point for platform-wide audit events, and retain those events with configurable multi-year retention — without imposing database latency on callers.

## Public surface

Five endpoints under the `/v1/auditmanager/` prefix. No authentication mechanism is declared in the OpenAPI spec; the assumed boundary is the Istio VirtualService, which routes only cluster-internal traffic to the prefix.

Two `POST` ingest endpoints — single-event and batch (up to `max_batch_size`, default 500). Both return `202 Accepted` the moment the event lands in the in-process queue; Kafka and Postgres latency are fully hidden from the caller. Batch acceptance is non-atomic: if the queue fills mid-batch, the response reports only the events actually accepted, not an error.

Three `GET` operational endpoints: `/health` (combined liveness + readiness, used by all three Kubernetes probes), `/version` (commit SHA and build timestamp baked into the image — useful for confirming which image is deployed), `/config` (non-sensitive tunables snapshot — Kafka topic names, ingest queue sizes, retention settings; secrets and bootstrap URLs are deliberately excluded).

Error codes `AUD-004` through `AUD-007` are part of the public contract: queue-full (503), service starting/stopping (503), DB unhealthy (503), and batch-too-large (400). Full schema, response shapes, and error catalogue in [`raw/repos/audit-manager/docs/openapi.json`](https://github.com/OpenG2P/audit-manager/blob/develop/docs/openapi.json).

## Data model

The service owns a single logical data store: a time-partitioned PostgreSQL table of audit events, one row per CloudEvent. Partitioning is monthly; a background loop inside the service pre-creates a configurable number of future partitions (default 3 months) and drops partitions older than a configurable retention threshold (default 84 months = 7 years). Partition management runs on a configurable check interval (default 3600s). This design makes retention enforcement O(1) and lock-free — a critical property at audit-log volumes where bulk `DELETE` would be prohibitive.

The CloudEvent payload is the unit of storage. Each event carries at minimum an `id`, a time (`occurred_at`), and an `outcome` enum field — the only application-level field the service validates beyond CloudEvents spec compliance. Idempotent inserts keyed on (`id`, `occurred_at`) ensure replays after a crash never produce duplicate rows.

The Kafka layer owns two topics: the main audit events topic and a dead-letter queue (DLQ) for events that fail during Kafka or DB processing. Topic names, partition count, replication factor, and retention are all Helm-configurable. No database migration file was present in the ingested structural files; the schema definition lives in the application source under `src/`.

## Rationale

The fire-and-forget design (HTTP → in-process asyncio queue → Kafka producer → consumer → Postgres) is a deliberate choice to keep audit writes off the hot path of every caller. A synchronous write to Postgres on every audit call would couple DB latency into every audited operation across the platform; the async Kafka buffer absorbs bursts and lets the consumer pace Postgres writes independently.

The in-process queue — rather than an external queue — means the HTTP handler can return 202 with zero network I/O. The tradeoff is that events held only in the queue are lost on a hard crash before they reach Kafka. Kafka is therefore the durable boundary: once an event is on Kafka, it survives pod restarts. The `at-least-once delivery + idempotent insert` pattern closes the gap.

Monthly time-partitioning was chosen for retention manageability: partition-drop is instant and non-blocking, whereas a 7-year rolling `DELETE` on an unpartitioned table at audit-log scale would be operationally untenable. The comment in `values.yaml` (`partitionRetentionMonths: 84 — 7 years`) makes the compliance-driven retention requirement explicit.

The HPA ceiling is architecturally coupled to Kafka partition count: each replica runs one consumer, and Kafka assigns at most one partition per consumer in the group. The Helm chart encodes this constraint in its `questions.yaml` description for `maxReplicas`.

## State and lifecycle

No per-event state machine — an event is either accepted into the queue or immediately rejected (422 for schema failure, 503 for backpressure). The service's own operational lifecycle has three states:

- **Starting** — health probe returns 503 (`AUD-005`). Postgres connection is being established; monthly partitions are pre-created; Kafka consumer joins the group. Kubernetes startup probe allows up to 300s (30 attempts × 10s).
- **Ready** — health probe returns 200. All ingest traffic is served. HPA scales replicas; Kafka partition assignment distributes consumer load across replicas in the group.
- **Stopping** — on SIGTERM, the in-process queue drains to Kafka for up to `drainTimeoutSeconds` (default 30s), then the Kafka consumer commits offsets and leaves the group within `stopTimeoutSeconds` (default 10s).

The Kafka consumer uses manual offset commit (`enableAutoCommit: false`). A pod crash before commit causes redelivery; the idempotent Postgres insert absorbs it without duplicates.

## Dependencies

**Internal (OpenG2P)**:
- `commons-postgresql` — shared PostgreSQL instance; provisioned via the bundled `postgres-init` Helm subchart.
- `commons-kafka` — shared Kafka cluster; reached at `commons-kafka:9092` in the same namespace by default.

**External**:
- PostgreSQL — asyncpg driver via SQLAlchemy async; connection injected via `DB_*` environment variables, password from a Kubernetes Secret.
- Apache Kafka — aiokafka producer and consumer; bootstrap servers injected via `AUDIT_MANAGER__KAFKA__BOOTSTRAP_SERVERS`.

**Runtime**:
- Python 3.13, FastAPI + Uvicorn; built as a Python wheel in a multi-stage Docker image (builder stage + slim runtime stage, non-root uid/gid 1000).

## Cross-layer flows

- Audit event ingestion (caller → Audit Manager HTTP ingest → in-process queue → Kafka producer → Kafka topic → Kafka consumer → PostgreSQL) — no flow page exists yet.

## Deployment shape

Single Deployment, 2–12 replicas (HPA, CPU 70% / memory 80% targets). One container per pod; application config is rendered from Helm values into a ConfigMap and mounted read-only at `/app/config/config.yaml`. Istio VirtualService routes the `/v1/auditmanager/` prefix to the ClusterIP Service (port 80). Postgres connectivity is validated by a `postgres-checker` init container before the main process starts.

Two Helm pre-install/pre-upgrade hooks: `postgres-init` (creates the database and user) and `topic-init` (idempotently provisions the audit topic and DLQ, can grow partition count but never shrink it; disable if topics are managed externally via Strimzi). Both hooks can be toggled independently.

The constraint that HPA `maxReplicas` must not exceed the Kafka partition count (default 12) is documented in the Helm `questions.yaml` and must be honoured when scaling. Full chart in `raw/repos/audit-manager/helm/openg2p-audit-manager/`.

## Where to read deeper

- [`raw/repos/audit-manager/docs/openapi.json`](https://github.com/OpenG2P/audit-manager/blob/develop/docs/openapi.json) — full CloudEvent schema, error code catalogue (`AUD-004`–`AUD-007`), response shapes.
- [`raw/repos/audit-manager/helm/openg2p-audit-manager/values.yaml`](https://github.com/OpenG2P/audit-manager/blob/develop/helm/openg2p-audit-manager/values.yaml) — all configurable tunables with defaults and inline rationale comments (retention, Kafka producer/consumer tuning, drain timeouts).
- [`raw/repos/audit-manager/helm/openg2p-audit-manager/questions.yaml`](https://github.com/OpenG2P/audit-manager/blob/develop/helm/openg2p-audit-manager/questions.yaml) — operator-facing configuration surface (groups: General, Ingest & Buffering, Kafka, Retention, Scaling).
- [`raw/repos/audit-manager/Dockerfile`](https://github.com/OpenG2P/audit-manager/blob/develop/Dockerfile) — runtime environment variables, non-root user setup, health check command, multi-stage build.
- [`raw/repos/audit-manager/pyproject.toml`](https://github.com/OpenG2P/audit-manager/blob/develop/pyproject.toml) — Python dependency set (FastAPI, SQLAlchemy async, asyncpg, aiokafka, pydantic-settings).
