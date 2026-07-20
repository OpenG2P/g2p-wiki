---
title: ID Generator
type: entity
slug: entity-id-generator
commit_sha: da86c41d00c48db6030005548ef6c1d31d4b6e48
sources:
  - raw/repos/id-generator/docs/functional-specs.md
  - raw/repos/id-generator/docs/api.md
  - raw/repos/id-generator/docs/technical-architecture.md
  - raw/repos/id-generator/docs/helm-chart.md
  - raw/repos/id-generator/docs/openapi.json
  - raw/repos/id-generator/Dockerfile
  - raw/repos/id-generator/charts/openg2p-id-generator/Chart.yaml
  - >-
    raw/repos/id-generator/charts/openg2p-id-generator/templates/id-generator/configmap.yaml
related: []
tags:
  - id-generation
  - numeric-ids
  - pool-management
  - fastapi
  - kubernetes
  - postgresql
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: high
source_urls:
  - >-
    https://github.com/OpenG2P/id-generator/blob/da86c41d00c48db6030005548ef6c1d31d4b6e48/docs/functional-specs.md
  - >-
    https://github.com/OpenG2P/id-generator/blob/da86c41d00c48db6030005548ef6c1d31d4b6e48/docs/api.md
  - >-
    https://github.com/OpenG2P/id-generator/blob/da86c41d00c48db6030005548ef6c1d31d4b6e48/docs/technical-architecture.md
  - >-
    https://github.com/OpenG2P/id-generator/blob/da86c41d00c48db6030005548ef6c1d31d4b6e48/docs/helm-chart.md
  - >-
    https://github.com/OpenG2P/id-generator/blob/da86c41d00c48db6030005548ef6c1d31d4b6e48/docs/openapi.json
  - >-
    https://github.com/OpenG2P/id-generator/blob/da86c41d00c48db6030005548ef6c1d31d4b6e48/Dockerfile
  - >-
    https://github.com/OpenG2P/id-generator/blob/da86c41d00c48db6030005548ef6c1d31d4b6e48/charts/openg2p-id-generator/Chart.yaml
  - >-
    https://github.com/OpenG2P/id-generator/blob/da86c41d00c48db6030005548ef6c1d31d4b6e48/charts/openg2p-id-generator/templates/id-generator/configmap.yaml
---
## Purpose

A standalone FastAPI service that pre-generates and dispenses unique, random numeric IDs for any number of consuming applications in the OpenG2P stack. Each consumer is assigned an **ID type** (e.g., `farmer`, `household`, `national_id`) and gets an independent pool of pre-generated IDs stored in PostgreSQL. A caller claims the next available ID via a single POST endpoint, which atomically marks it consumed. The service is designed for horizontal scaling on Kubernetes: multiple pods share the same PostgreSQL-backed pool, coordinated entirely via row-level locking with no application-level distributed lock.

## Public surface

Five endpoints under `/v1/idgenerator`, described by the OpenAPI 3.1 spec at `raw/repos/id-generator/docs/openapi.json`. The surface mixes REST convention with a RPC-shaped issue operation:

- `POST /v1/idgenerator/{id_type}/id` — **the core operation**: atomically issues one ID from the named pool and marks it TAKEN. Uses POST (not GET) because it modifies state. Returns 503 when the pool is momentarily empty during background replenishment; returns 410 when the ID space is permanently exhausted.
- `GET /v1/idgenerator/{id_type}/id/validate/{id}` — **structural validation only**: checks Verhoeff checksum and all 10 filter rules without any database lookup. Lets downstream systems reject typos or fabricated IDs cheaply. Both valid and invalid results return HTTP 200; the verdict is in the response body.
- `GET /v1/idgenerator/config` — returns active ID types and filter rule parameters; the test framework auto-discovers configured ID types via this endpoint at session start, so no hardcoded type names are needed in tests.
- `GET /v1/idgenerator/health` — Kubernetes readiness/liveness probe; 503 if the database is unreachable or startup is incomplete.
- `GET /v1/idgenerator/version` — build metadata (semantic version, git commit hash, build timestamp baked in at Docker image build time).

No authentication layer is visible in the source. The service is expected to run inside a cluster behind Istio, with the VirtualService matching on the `/v1/idgenerator/` prefix. Full endpoint details and error codes are in `raw/repos/id-generator/docs/api.md`.

## Data model

A single PostgreSQL database with **one table per ID type**, auto-created on startup: `id_pool_{id_type}`. Each table is fully independent — no cross-type foreign keys. A table carries all IDs for that type at every lifecycle stage (both AVAILABLE and TAKEN); there is no separate archive table. A partial index on `status = 'AVAILABLE'` serves all pool-read operations.

ID types are declared in config, not created via API. Adding a type to config triggers table creation on the next pod startup; removing one orphans the table in place as a safety measure against config typos wiping data. Manual `DROP TABLE` by a DBA is required for permanent cleanup. Full DDL in `raw/repos/id-generator/docs/technical-architecture.md` §3.1.

## Rationale

**Table-per-ID-type over a single shared table**: At up to 50 million IDs per type, partitioning by table keeps each B-tree index small, speeds VACUUM, and makes dropping a retired ID type instantaneous (`DROP TABLE` vs. a multi-million-row `DELETE`). The tradeoff is dynamic table names at runtime, managed via a table-factory pattern in `models.py`.

**`FOR UPDATE SKIP LOCKED` for issuing**: When multiple pods compete to issue IDs, SKIP LOCKED lets each pod bypass rows locked by a concurrent peer and immediately claim the next free one — zero blocking latency between pods. This is the standard PostgreSQL job-queue pattern and eliminates the need for any distributed lock.

**Pre-generated pool with background replenishment**: ID generation involves a Verhoeff checksum computation plus 10 filter passes (inspired by the MOSIP UIN generator). Running this in the hot path of an issue request would add unpredictable latency. A background task per pod checks pool levels on a configurable interval (default 30 s) and refills in batches, decoupling generation cost from issuing latency entirely.

**Cryptographic randomness (`secrets` module)**: No periodic re-seeding is needed; `secrets` is backed by the OS CSPRNG. This prevents predictable sequences even at high generation throughput.

**Full async stack**: FastAPI + asyncpg + SQLAlchemy 2.x async — all I/O is non-blocking, which maps well to a workload dominated by DB reads and writes.

## State and lifecycle

IDs follow a simple, one-way two-state machine:

```
[generated] → AVAILABLE → TAKEN
```

- **AVAILABLE**: pre-generated and inserted into the pool table; ready to be issued.
- **TAKEN**: issued to a caller; permanently consumed. Never re-issued, never reversed. No callback from the consumer is required or expected.

Pool-level exhaustion is a **terminal state per ID type**: when both the pool is empty and no further valid IDs can be generated (the effective post-filter space is roughly 15–60% of the raw numeric range, depending on digit length), the service returns HTTP 410 with error code `IDG-002`. There is no warning threshold — the transition from operational to exhausted is abrupt. Estimated effective space by digit length is tabulated in `raw/repos/id-generator/docs/functional-specs.md` §7.

## Dependencies

**Internal (OpenG2P)**: None at runtime. Modules such as farmer registry and social registry are consumers that call this service; they are not runtime dependencies of it.

**External**:
- **PostgreSQL** (required) — must be externally provisioned. The service creates its own tables but expects the named database to already exist. The Helm chart defaults to `commons-postgresql` in the OpenG2P cluster and uses the `postgres-init` subchart to create the database and user before the app starts.
- **Istio** (optional) — VirtualService routing on the `/v1/idgenerator/` prefix; Gateway creation is disabled by default.

## Cross-layer flows

- Enrollment ID assignment (a registry module calls `POST /v1/idgenerator/{id_type}/id` at the moment of beneficiary enrollment to claim a unique ID) — no flow page exists yet.
- Background pool replenishment (each pod periodically counts AVAILABLE IDs and, when below threshold, generates a batch and bulk-inserts into PostgreSQL) — no flow page exists yet.

## Deployment shape

Single Deployment with configurable replica count (default 1; HPA-ready, scaling to up to 5 replicas on CPU/memory thresholds). All pods share the same PostgreSQL database — coordination is database-mediated only. Each pod runs one Uvicorn process (adjustable via `UVICORN_WORKERS` for multi-core nodes).

**Config surface**: One ConfigMap (`<release>-config`) mounts `config.yaml` into `/app/config/`. It carries all ID types (name → `id_length`), all filter-rule thresholds, and pool management parameters (`pool_min_threshold`, `pool_generation_batch_size`, `pool_check_interval_seconds`, `exhaustion_max_attempts`, `sub_batch_size`). DB credentials arrive as environment variables from a Kubernetes Secret.

Adding or removing ID types requires only a `helm upgrade` (ConfigMap update + rolling restart); no Alembic migrations are involved because the service manages its own tables at startup.

The Docker image is a two-stage build: a builder stage produces a Python wheel; the runtime stage is `python:3.13-slim` running as non-root `appuser`. `GIT_COMMIT` and `BUILD_TIME` are injected as build args and baked into environment variables, surfaced by the `/version` endpoint.

See `raw/repos/id-generator/charts/openg2p-id-generator/` for the full Helm chart and `raw/repos/id-generator/Dockerfile` for the build.

## Where to read deeper

- `raw/repos/id-generator/docs/api.md` — full endpoint reference: response envelope, error codes, HTTP status mapping, path parameter constraints.
- `raw/repos/id-generator/docs/openapi.json` — machine-readable OpenAPI 3.1 spec (FastAPI auto-generated).
- `raw/repos/id-generator/docs/functional-specs.md` — all 10 ID generation filters, pool management design, ID space estimates by digit length, cyclic number blacklist.
- `raw/repos/id-generator/docs/technical-architecture.md` — table-per-ID-type rationale and comparison table, `FOR UPDATE SKIP LOCKED` concurrency analysis, full DDL, async stack justification.
- `raw/repos/id-generator/charts/openg2p-id-generator/` — Helm chart values, ConfigMap template, Rancher UI questions.
