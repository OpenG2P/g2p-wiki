---
title: Audit Manager
type: entity
slug: entity-audit-manager
commit_sha: b63bc7753efed44a199939a6033c99539d628295
sources:
  - raw/repos/audit-manager/README.md
  - raw/repos/audit-manager/docs/openapi.json
  - raw/repos/audit-manager/Dockerfile
  - raw/repos/audit-manager/helm/openg2p-audit-manager/Chart.yaml
  - raw/repos/audit-manager/helm/openg2p-audit-manager/values.yaml
  - raw/repos/audit-manager/helm/openg2p-audit-manager/questions.yaml
  - raw/repos/audit-manager/pyproject.toml
related: []
tags:
  - audit
  - platform-service
  - cloudevents
  - kafka
  - postgresql
  - event-streaming
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: high
source_urls:
  - >-
    https://github.com/OpenG2P/audit-manager/blob/b63bc7753efed44a199939a6033c99539d628295/README.md
  - >-
    https://github.com/OpenG2P/audit-manager/blob/b63bc7753efed44a199939a6033c99539d628295/docs/openapi.json
  - >-
    https://github.com/OpenG2P/audit-manager/blob/b63bc7753efed44a199939a6033c99539d628295/Dockerfile
  - >-
    https://github.com/OpenG2P/audit-manager/blob/b63bc7753efed44a199939a6033c99539d628295/helm/openg2p-audit-manager/Chart.yaml
  - >-
    https://github.com/OpenG2P/audit-manager/blob/b63bc7753efed44a199939a6033c99539d628295/helm/openg2p-audit-manager/values.yaml
  - >-
    https://github.com/OpenG2P/audit-manager/blob/b63bc7753efed44a199939a6033c99539d628295/helm/openg2p-audit-manager/questions.yaml
  - >-
    https://github.com/OpenG2P/audit-manager/blob/b63bc7753efed44a199939a6033c99539d628295/pyproject.toml
---
## Purpose

Audit Manager is the centralised audit-event sink for the OpenG2P platform. Any OpenG2P service that wants to record an auditable action submits a CloudEvent over HTTP; the Audit Manager accepts it, enqueues it in memory, buffers it through Kafka, and persists it to a monthly-partitioned PostgreSQL table. The caller receives `202 Accepted` the moment the event enters the in-process queue — Kafka and Postgres latency are entirely off the caller's critical path. The service is designed to absorb high-volume bursts without coupling producer throughput to database write capacity.

## Public surface

Five endpoints under the `/v1/auditmanager/` prefix in two functional groups.

**Ingest (POST, 2 endpoints):** `POST /events` accepts a single CloudEvent and `POST /events/batch` accepts up to `ingest.max_batch_size` (default 500) events in one call. Both return `202 Accepted` immediately on queue admission. The batch endpoint is **non-atomic**: if the queue fills mid-batch, the response reports how many events were actually accepted rather than failing the whole request. Batching is a transport optimisation only — each event becomes a separate Postgres row.

**Ops (GET, 3 endpoints):** `/health` is the combined liveness + readiness probe and is the only endpoint Kubernetes probes are wired to; `/version` returns the git commit SHA and build timestamp baked into the image; `/config` returns effective non-sensitive tunables (queue sizes, Kafka topic names, partition settings) with secrets and bootstrap URLs deliberately excluded.

Error codes follow an `AUD-NNN` scheme. Backpressure surfaces as `503 AUD-004` (queue full) or `503 AUD-005` (startup incomplete). No authentication decorators are visible in the spec; callers are assumed to be internal platform services.

Full path and schema details: `raw/repos/audit-manager/docs/openapi.json`.

## Data model

Audit Manager owns a single PostgreSQL database with a monthly range-partitioned event table. Each row is one CloudEvent. Inserts are idempotent on `(id, occurred_at)`, making Kafka consumer replays after a crash safe — no duplicate rows in the audit store.

The retention model is partition-level, not row-level: the service's background timer (`partitionCheckIntervalSeconds`, default 3600) pre-creates N future monthly partitions (`partitionPreCreateMonths`, default 3) and drops any partition older than the configured retention window (`partitionRetentionMonths`, default 84 — seven years). Dropping a partition is a single DDL statement, avoiding the index bloat and lock cost of mass row deletion.

No migration files are present in the ingested source. The CloudEvent schema (fields, types, required attributes, `outcome` enum) is documented in the `CloudEvent` component in `raw/repos/audit-manager/docs/openapi.json`.

## Rationale

Three design choices visible in the source are worth naming:

1. **202-first, buffer-everything**: The in-process queue between the HTTP handler and the Kafka producer means callers acknowledge the moment an event is admitted to memory, not when it reaches Kafka or Postgres. This is a deliberate availability trade-off: events in the in-process queue are lost on a hard crash before the Kafka producer flushes them, but the service accepts this exposure in exchange for low-latency caller acknowledgement. Kafka's own at-least-once delivery with idempotent Postgres inserts handles the persistence guarantee once the event leaves the queue.

2. **Partitioned PostgreSQL for cheap retention**: Monthly partitions let the service enforce a multi-year retention window by dropping old partitions with a single DDL statement. At audit-log volumes, row-level deletion against a monolithic table is prohibitively slow and index-bloating; partition drop is near-instantaneous and requires no vacuuming.

3. **HPA capped by Kafka partition count**: Both `questions.yaml` and `values.yaml` call out explicitly that HPA `maxReplicas` must not exceed the audit topic's partition count (default 12). Each replica acts as both HTTP ingest worker and Kafka consumer; excess replicas over the partition count become idle consumers with no partitions assigned. The constraint is documented in the chart but not enforced automatically — operators must manage it.

## State and lifecycle

The service has a startup readiness state: `AUD-005` is returned by `/health` until the startup sequence completes and Postgres is reachable. Ingest is rejected (`503`) during this window.

Events themselves are **append-only** — there is no event-level state machine. The only lifecycle that evolves over time is the partition set: partitions are created N months ahead, age through the retention window, and are dropped automatically when they pass the retention threshold.

## Dependencies

**External (required at runtime):**
- PostgreSQL — primary event store; asyncpg driver via SQLAlchemy async. Connection details injected via `DB_HOST/PORT/NAME/USER/PASSWORD` env vars; password sourced from a Kubernetes Secret.
- Kafka — durable buffer between HTTP ingest and the Postgres consumer; two logical channels: main topic (`openg2p.audit.events`) and dead-letter queue (`openg2p.audit.dlq`). Bootstrap servers injected via `AUDIT_MANAGER__KAFKA__BOOTSTRAP_SERVERS`.

**Runtime stack:** Python 3.11+, FastAPI + Uvicorn (async HTTP), aiokafka (producer + consumer), SQLAlchemy + asyncpg.

**Internal OpenG2P dependencies:** none visible — Audit Manager is a leaf service. Other platform services call into it; it calls into nothing else within OpenG2P.

## Cross-layer flows

- Audit event ingest flow: calling service → `POST /v1/auditmanager/events` → in-process queue → aiokafka producer → Kafka topic → aiokafka consumer → idempotent PostgreSQL insert — no flow page exists yet.

## Deployment shape

Single service, single container image. Default deployment: 2 replicas with HPA scaling 2–12 (CPU 70% / memory 80% targets). Each replica hosts both the HTTP ingest server and the Kafka→Postgres consumer loop — there is no separate consumer deployment.

**Helm install sequence (hooks fire in order):**
1. `postgres-init` subchart (pre-install) creates the database and user.
2. `topic-init` job (pre-install, weight 10) provisions the Kafka audit topic and DLQ — idempotent, grows partition count if it has fallen below the configured value; skippable if topics are managed externally (e.g., Strimzi KafkaTopic CRs).
3. `postgres-checker` init container in each pod waits until the DB is reachable before the main container starts.

Application config is mounted as a YAML ConfigMap at `/app/config/config.yaml`. Istio VirtualService routes `/v1/auditmanager/` prefix to the ClusterIP service (port 80 → container port 8000). The container runs as non-root UID 1000.

Docker image: `registry.gitlab.com/openg2p/audit-manager/openg2p-audit-manager`.

## Where to read deeper

- `raw/repos/audit-manager/docs/openapi.json` — full CloudEvent schema, `AUD-NNN` error code catalogue, response shapes, backpressure semantics.
- `raw/repos/audit-manager/helm/openg2p-audit-manager/values.yaml` — all tunable defaults: queue sizes, Kafka producer/consumer settings, partition retention window, HPA bounds, topic provisioning parameters.
- `raw/repos/audit-manager/helm/openg2p-audit-manager/questions.yaml` — operator-facing knobs with plain-language descriptions; the best starting point for an ops engineer configuring a new deployment.
- `raw/repos/audit-manager/helm/openg2p-audit-manager/templates/audit-manager/topic-init-job.yaml` — Kafka topic provisioning script, including partition growth and readiness polling logic.
- `raw/repos/audit-manager/Dockerfile` — multi-stage build, env var surface, non-root user setup, `HEALTHCHECK` command.
- `raw/repos/audit-manager/pyproject.toml` — Python dependency manifest and version constraints.
