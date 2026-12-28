---
title: OpenG2P Audit Manager
type: entity
slug: entity-audit-manager
commit_sha: 21106840eb0f60ed7e9abb6c2eac30bcf8965172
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
related: []
tags:
  - audit
  - platform-services
  - cloudevents
  - kafka
  - postgresql
  - python
  - fastapi
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: high
source_urls:
  - >-
    https://github.com/OpenG2P/audit-manager/blob/21106840eb0f60ed7e9abb6c2eac30bcf8965172/README.md
  - >-
    https://github.com/OpenG2P/audit-manager/blob/21106840eb0f60ed7e9abb6c2eac30bcf8965172/docs/openapi.json
  - >-
    https://github.com/OpenG2P/audit-manager/blob/21106840eb0f60ed7e9abb6c2eac30bcf8965172/Dockerfile
  - >-
    https://github.com/OpenG2P/audit-manager/blob/21106840eb0f60ed7e9abb6c2eac30bcf8965172/pyproject.toml
  - >-
    https://github.com/OpenG2P/audit-manager/blob/21106840eb0f60ed7e9abb6c2eac30bcf8965172/helm/openg2p-audit-manager/Chart.yaml
  - >-
    https://github.com/OpenG2P/audit-manager/blob/21106840eb0f60ed7e9abb6c2eac30bcf8965172/helm/openg2p-audit-manager/values.yaml
  - >-
    https://github.com/OpenG2P/audit-manager/blob/21106840eb0f60ed7e9abb6c2eac30bcf8965172/helm/openg2p-audit-manager/questions.yaml
  - >-
    https://github.com/OpenG2P/audit-manager/blob/21106840eb0f60ed7e9abb6c2eac30bcf8965172/helm/openg2p-audit-manager/templates/audit-manager/configmap.yaml
  - >-
    https://github.com/OpenG2P/audit-manager/blob/21106840eb0f60ed7e9abb6c2eac30bcf8965172/helm/openg2p-audit-manager/templates/audit-manager/deployment.yaml
  - >-
    https://github.com/OpenG2P/audit-manager/blob/21106840eb0f60ed7e9abb6c2eac30bcf8965172/helm/openg2p-audit-manager/templates/audit-manager/topic-init-job.yaml
input_hash: e0d33eb9def484c9f005a43e5d0326b61313d1dba6b436950856ccbd20aa971d
---
## Purpose

The Audit Manager is OpenG2P's centralised audit-event ingestion service. Any OpenG2P module that needs to record who-did-what-when emits a CloudEvent via HTTP to this service instead of writing directly to a database. The service immediately acknowledges the caller (202 Accepted), buffers the event through an in-process queue and Kafka, and persists it to a monthly-partitioned PostgreSQL table. The result is that audit logging never adds latency to the calling module's hot path, while still providing durable, queryable, retention-managed records across the entire platform.

## Public surface

5 endpoints under the `/v1/auditmanager/` prefix, grouped in two functional sets:

**Ingest (2 POST endpoints):** Single-event and batch ingest. Both return 202 Accepted the moment the event enters the in-process queue — Kafka and Postgres are entirely off the critical path. Batch ingest is *not* atomic: if the in-process queue fills mid-batch, only the events accepted before overflow are confirmed. The response echoes accepted IDs. Error codes are structured (`AUD-004` queue full, `AUD-005` starting/stopping, `AUD-006` DB health check failed, `AUD-007` batch too large) so callers can distinguish backpressure from hard faults and apply appropriate retry logic (exponential backoff with jitter for `AUD-004`/`AUD-005`).

**Operations (3 GET endpoints):** `/health` is the combined liveness+readiness probe used by both Kubernetes and the Docker HEALTHCHECK; it returns 200 only when startup is complete *and* Postgres connectivity is confirmed. `/version` returns the git commit SHA and build timestamp baked into the Docker image. `/config` returns a non-sensitive snapshot of effective configuration (ingest tunables, Kafka topic names, partition settings) — secrets and bootstrap URLs are excluded.

No authentication is specified in the OpenAPI spec; access control is expected to be enforced at the Istio VirtualService layer. Full spec: [`raw/repos/audit-manager/docs/openapi.json`](https://github.com/OpenG2P/audit-manager/blob/develop/docs/openapi.json).

## Data model

The Audit Manager owns one logical domain: **audit events**. Each event follows the CloudEvents 1.0 envelope (`id`, `source`, `type`, `time`, `specversion`) extended with OpenG2P-specific fields including `outcome` (enum indicating success/failure) and `subject` (the entity acted upon). The PostgreSQL table is **monthly-partitioned by `occurred_at`**, which makes time-bounded queries efficient and partition drop (rather than DELETE) the mechanism for enforcing retention — zero table bloat on expiry.

Deduplication key is the composite `(id, occurred_at)`: the consumer uses idempotent inserts on this pair, so at-least-once Kafka delivery never produces duplicate rows even after a consumer crash and replay.

There are no migration files in the structural snapshot; the partition management logic (pre-create N months ahead, drop partitions older than the retention window, run hourly) is configured through Helm values (`partitionPreCreateMonths`, `partitionRetentionMonths`, `partitionCheckIntervalSeconds`).

## Rationale

**Fire-and-forget ingest.** Audit logging is a cross-cutting concern that every module emits, so its latency characteristics matter. By returning 202 immediately from an in-process queue and doing all durable work asynchronously, the Audit Manager avoids becoming a synchronous bottleneck. The in-process queue provides backpressure (503 when full) rather than unbounded memory growth.

**Kafka as the durable buffer.** Kafka decouples ingest rate from Postgres write rate and provides natural replay capability if the consumer crashes or Postgres is unavailable. The DLQ topic (`openg2p.audit.dlq`) catches events that the consumer cannot persist after retries, preserving them for operator inspection rather than silently discarding.

**CloudEvents standard.** Using the CNCF CloudEvents 1.0 envelope rather than a bespoke schema gives callers a well-known contract and makes the ingest surface interoperable with any CloudEvents-aware tooling (routing, schema registries, event gateways).

**Monthly partitioning for retention.** A 7-year default retention on 84 monthly partitions means partition drops remove data in O(1) without vacuuming or reindexing. This is the right choice for an append-only audit store with long regulatory retention requirements.

**HPA replica count ≤ Kafka partition count.** Consumer parallelism is bounded by the number of Kafka partitions assigned to the consumer group. The Helm chart enforces this relationship: `topicInit.partitions` defaults to 12 and `autoscaling.maxReplicas` defaults to 12. Operators who change either value must keep them aligned.

## State and lifecycle

An audit event passes through three internal stages:

```
HTTP ingest (202 Accepted)
  → IN-PROCESS QUEUE (bounded ring buffer, default 10 000 slots)
      ↓ overflow → 503 AUD-004 to caller
  → KAFKA TOPIC (openg2p.audit.events)
      ↓ after retries exhausted → DLQ (openg2p.audit.dlq)
  → POSTGRESQL (monthly partition, idempotent insert on id+occurred_at)
```

The service itself carries minimal state: the in-process queue depth is the only transient runtime state. Kafka offsets are committed manually after a successful DB flush batch (`enableAutoCommit: false`), so a consumer crash reprocesses uncommitted messages — idempotent inserts on the DB side make this safe.

Startup and shutdown have defined grace periods: `drainTimeoutSeconds` (default 30s) governs how long the service keeps flushing the in-process queue to Kafka after a SIGTERM, and `consumer.stopTimeoutSeconds` (default 10s) governs how long the consumer finishes writing and committing before leaving the Kafka consumer group.

## Dependencies

**Internal (OpenG2P stack):**
- Any OpenG2P module that emits audit events is a caller — the Audit Manager is a platform service with no dependency on specific domain modules.

**External:**
- **PostgreSQL** — append-only event store with monthly partitioning; init handled by the `postgres-init` Helm subchart.
- **Kafka** — event buffer; topics provisioned by the `topic-init` Helm pre-install hook (idempotent, can be disabled if Strimzi or external topic management is in use). Default bootstrap: `commons-kafka:9092` (OpenG2P shared Kafka in the same namespace).
- **Istio** — VirtualService routes `/v1/auditmanager/` to the service; the chart ships Istio resources and defaults `istio.enabled: true`.

**Python runtime:**
- FastAPI + Uvicorn (HTTP layer)
- SQLAlchemy asyncio + asyncpg (async Postgres driver)
- aiokafka (async Kafka producer/consumer)
- Pydantic v2 + pydantic-settings (config and event schema validation)

## Cross-layer flows

- Audit event ingest from any OpenG2P module → HTTP POST → in-process queue → Kafka → PostgreSQL — no flow page exists yet.

## Deployment shape

Single deployment (`audit-manager`) running a Python 3.13 FastAPI application under Uvicorn. The default Helm configuration runs 2 replicas with HPA enabled (2–12 replicas, CPU 70% / memory 80% targets). The constraint that `maxReplicas ≤ Kafka partition count` (both 12 by default) is documented in both Helm questions and inline chart comments.

Three additional Kubernetes objects accompany the deployment:
- **Init container** (`postgresCheckerInit`): polls Postgres with `SELECT 1` before the main container starts.
- **Topic-init Job** (Helm pre-install/pre-upgrade hook): provisions the audit topic and DLQ, grows partition count if needed (can only increase), idempotent.
- **ConfigMap**: rendered from Helm values into `/app/config/config.yaml` and mounted read-only into the container.

Istio VirtualService is enabled by default, routing the `/v1/auditmanager/` prefix to the internal ClusterIP service. No Gateway resource is created by default (external access is assumed to come through a shared gateway named `internal`).

The image is multi-stage (builder + slim runtime), runs as a non-root user (`uid/gid 1000`), and bakes `GIT_COMMIT` and `BUILD_TIME` into environment variables at build time (exposed via `/v1/auditmanager/version`).

> **Operator note:** As of August 2025 `bitnami/kafka` is no longer freely pullable from Docker Hub. The topic-init job uses `apache/kafka:3.7.2` (official ASF KRaft image). The values.yaml contains a comment warning about this.

## Where to read deeper

- [`raw/repos/audit-manager/docs/openapi.json`](https://github.com/OpenG2P/audit-manager/blob/develop/docs/openapi.json) — full CloudEvent schema, error code catalogue, and all response envelopes.
- [`raw/repos/audit-manager/helm/openg2p-audit-manager/values.yaml`](https://github.com/OpenG2P/audit-manager/blob/develop/helm/openg2p-audit-manager/values.yaml) — complete config surface with inline rationale comments (ingest tunables, Kafka producer/consumer settings, partition management, HPA constraints).
- [`raw/repos/audit-manager/helm/openg2p-audit-manager/templates/audit-manager/configmap.yaml`](https://github.com/OpenG2P/audit-manager/blob/develop/helm/openg2p-audit-manager/templates/audit-manager/configmap.yaml) — the YAML shape of the application config as mounted in-container.
- [`raw/repos/audit-manager/helm/openg2p-audit-manager/templates/audit-manager/topic-init-job.yaml`](https://github.com/OpenG2P/audit-manager/blob/develop/helm/openg2p-audit-manager/templates/audit-manager/topic-init-job.yaml) — the shell script that provisions and grows Kafka partitions, including DNS diagnostics and the bitnami → apache/kafka migration note.
- [`raw/repos/audit-manager/pyproject.toml`](https://github.com/OpenG2P/audit-manager/blob/develop/pyproject.toml) — Python dependency versions and package structure.
- [`raw/repos/audit-manager/Dockerfile`](https://github.com/OpenG2P/audit-manager/blob/develop/Dockerfile) — multi-stage build, non-root runtime, env-var config surface.
