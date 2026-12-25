---
title: ID Generator
type: entity
slug: entity-id-generator
commit_sha: 6afff1cbaabc679c371cd66b3ebd7f3211a0bd3e
sources:
  - raw/repos/id-generator/docs/api.md
  - raw/repos/id-generator/docs/functional-specs.md
  - raw/repos/id-generator/docs/technical-architecture.md
  - raw/repos/id-generator/docs/helm-chart.md
  - raw/repos/id-generator/docs/openapi.json
  - raw/repos/id-generator/Dockerfile
  - raw/repos/id-generator/charts/openg2p-id-generator/Chart.yaml
  - >-
    raw/repos/id-generator/charts/openg2p-id-generator/templates/id-generator/configmap.yaml
  - raw/repos/id-generator/requirements-test.txt
related: []
tags:
  - id-generation
  - utility-service
  - python
  - fastapi
  - postgresql
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_urls:
  - >-
    https://github.com/OpenG2P/id-generator/blob/6afff1cbaabc679c371cd66b3ebd7f3211a0bd3e/docs/api.md
  - >-
    https://github.com/OpenG2P/id-generator/blob/6afff1cbaabc679c371cd66b3ebd7f3211a0bd3e/docs/functional-specs.md
  - >-
    https://github.com/OpenG2P/id-generator/blob/6afff1cbaabc679c371cd66b3ebd7f3211a0bd3e/docs/technical-architecture.md
  - >-
    https://github.com/OpenG2P/id-generator/blob/6afff1cbaabc679c371cd66b3ebd7f3211a0bd3e/docs/helm-chart.md
  - >-
    https://github.com/OpenG2P/id-generator/blob/6afff1cbaabc679c371cd66b3ebd7f3211a0bd3e/docs/openapi.json
  - >-
    https://github.com/OpenG2P/id-generator/blob/6afff1cbaabc679c371cd66b3ebd7f3211a0bd3e/Dockerfile
  - >-
    https://github.com/OpenG2P/id-generator/blob/6afff1cbaabc679c371cd66b3ebd7f3211a0bd3e/charts/openg2p-id-generator/Chart.yaml
  - >-
    https://github.com/OpenG2P/id-generator/blob/6afff1cbaabc679c371cd66b3ebd7f3211a0bd3e/charts/openg2p-id-generator/templates/id-generator/configmap.yaml
  - >-
    https://github.com/OpenG2P/id-generator/blob/6afff1cbaabc679c371cd66b3ebd7f3211a0bd3e/requirements-test.txt
input_hash: c670200f6020f4ca4b999791f1c03aea645f64ac000008368121b00c0e2eaafc
---
## Purpose

The ID Generator is a standalone FastAPI microservice that pre-generates pools of unique, random numeric functional IDs and issues them one at a time to callers. Each consuming application (farmer registry, household registry, national ID system, etc.) is assigned a named **ID type** with its own independent pool in PostgreSQL. The core design tension it resolves is that ID generation is slow and CPU-heavy (10 filter passes, Verhoeff checksum computation, uniqueness checks) while issuance must be instant under concurrent load — this is solved by decoupling the two into a pre-fill pool model with background replenishment.

## Public surface

5 endpoints under `/v1/idgenerator`, auto-documented at `/docs` and `/openapi.json`. No auth scheme is visible in the OpenAPI spec; the service is deployed as a Kubernetes ClusterIP and relies on network policy rather than application-layer auth. Full spec in [`raw/repos/id-generator/docs/openapi.json`](https://github.com/OpenG2P/id-generator/blob/develop/docs/openapi.json).

Each endpoint's semantic role:

- `POST /{id_type}/id` — the only mutating endpoint. Issues one ID from the pool and transitions it `AVAILABLE → TAKEN`. Uses `POST` (not `GET`) deliberately because issuing an ID is a state-changing operation; this is explicitly documented in the API reference.
- `GET /{id_type}/id/validate/{id}` — structural validation without a DB roundtrip: verifies Verhoeff checksum and all 10 filter rules. Returns `valid: true/false` in the response body; both outcomes return HTTP 200. Intended for downstream systems receiving user-entered IDs.
- `GET /config` — returns active ID types (names and lengths) plus global filter rule parameters. Notably, the test framework uses this endpoint to auto-discover configured ID types at session start, so no ID type names need to be hardcoded in test configuration.
- `GET /health` — Kubernetes readiness/liveness probe; checks DB connectivity.
- `GET /version` — build metadata (service version, build time, git commit) baked into the image at build time.

## Data model

One PostgreSQL table per ID type, named `id_pool_{id_type}`. The table name is the type — there is no `id_type` discriminator column. Each table holds two meaningful columns: `id_value` (the numeric string, primary key) and `status` (`AVAILABLE` or `TAKEN`), plus `created_at` and `issued_at` timestamps. A partial index on `status = 'AVAILABLE'` keeps pool draws fast as the AVAILABLE population shrinks.

The choice to encode the type in the table name rather than in a column is load-bearing: at 50M IDs per type, a single shared table's index would be proportionally larger and VACUUM would run across all types simultaneously. The table-per-type strategy keeps each table at a PostgreSQL performance sweet spot and makes DROP TABLE the O(1) path for removing an ID type. See [`raw/repos/id-generator/docs/technical-architecture.md`](https://github.com/OpenG2P/id-generator/blob/develop/docs/technical-architecture.md) §3.2 for the documented tradeoff table.

Alembic manages structural schema migrations. Per-ID-type table creation happens at startup via `CREATE TABLE IF NOT EXISTS`, not via Alembic versions.

## Rationale

**Pre-generated pool model**: Generation involves 10 filter passes plus a Verhoeff checksum and a uniqueness check against all existing IDs. This cannot happen in the hot path of an issuance request. The background replenishment task decouples it: generation runs asynchronously, issuance just does a `SELECT FOR UPDATE SKIP LOCKED` + `UPDATE` in one transaction.

**`SELECT FOR UPDATE SKIP LOCKED`**: The standard PostgreSQL job-queue concurrency pattern. With plain `FOR UPDATE`, a second pod would block waiting for the first to release. With `SKIP LOCKED`, each pod immediately grabs the next unlocked available ID, achieving zero inter-pod contention. The service documents this explicitly in the technical architecture.

**Full async stack** (FastAPI + asyncpg + SQLAlchemy async): the workload is almost entirely I/O-bound (DB reads/writes). A synchronous thread-pool approach would waste threads blocking on DB round-trips; async maps directly to the problem.

**Verhoeff checksum as last digit**: The last digit of every generated ID is a Verhoeff checksum of the preceding digits. This allows the validate endpoint to detect single-digit typos without any database lookup — a form entry can be checked client-adjacent without pool access.

**ID type as config, not API**: ID types are defined in a YAML config file (or Helm values) and loaded at startup. There is no API to create or delete ID types at runtime. This is a deliberate safety trade-off: accidental config changes restart pods rather than mutate live pool state through an API, and the database table for a removed type is never auto-dropped.

## State and lifecycle

**ID lifecycle** — a simple two-state machine, irreversible:

```
AVAILABLE → TAKEN
```

No confirmation from the caller is needed; once issued, an ID is permanently consumed. There is no REVOKED, RESERVED, or EXPIRED state.

**Pool replenishment lifecycle**:

```
pool AVAILABLE count ≥ threshold → idle (check every 30s)
pool AVAILABLE count < threshold → background generation batch fires
generation hits unique-constraint violation (concurrent insert) → silently skip that ID
consecutive generation failures ≥ exhaustion_max_attempts → mark type exhausted
```

**Space exhaustion states** (surface as distinct HTTP codes):
- `IDG-001` / `503` — pool temporarily empty; replenishment is in progress or lagging.
- `IDG-002` / `410 Gone` — ID space permanently exhausted; no more valid IDs can be generated for this type.

## Dependencies

**External**:
- PostgreSQL 14+ — externally managed; the service expects the database to exist and the user to have `CREATE TABLE`, `INSERT`, `SELECT`, `UPDATE` privileges. It does not create the database itself.

**Helm dependencies**:
- `openg2p/common` (v2.30.0) — shared label/name templates used across the OpenG2P chart ecosystem.
- `openg2p/postgres-init` — runs a pre-install job to create the database and user; deployed with `resource-policy: keep` so the database survives a Helm uninstall.

## Cross-layer flows

- ID issuance from a consuming service (e.g., farmer registry calling `POST /{id_type}/id` during beneficiary registration) — no flow page exists yet.

## Deployment shape

Single Kubernetes Deployment with a ClusterIP Service. Default replica count is 1; HPA is available (off by default, configurable up to 5 replicas on CPU/memory thresholds). Application config (ID types, filter rules, pool thresholds) is rendered into a ConfigMap and mounted as `/app/config/config.yaml`. PostgreSQL credentials are injected as environment variables from a Kubernetes Secret.

Istio VirtualService is enabled by default, routing `/v1/idgenerator/` via the `internal` gateway. The health check start period is set to 120 seconds to allow time for initial pool fill on first startup before the pod is considered ready.

The Docker image is built in two stages (builder/runtime) from `python:3.13-slim`. Build-time metadata (`GIT_COMMIT`, `BUILD_TIME`) is baked into environment variables at image build time and surfaced by the `/version` endpoint.

Point at: `raw/repos/id-generator/charts/openg2p-id-generator/` for Helm values and templates.

## Where to read deeper

- [`raw/repos/id-generator/docs/openapi.json`](https://github.com/OpenG2P/id-generator/blob/develop/docs/openapi.json) — machine-readable spec; all endpoint schemas and response envelopes.
- [`raw/repos/id-generator/docs/api.md`](https://github.com/OpenG2P/id-generator/blob/develop/docs/api.md) — API reference with error codes (IDG-001 through IDG-006) and HTTP status semantics.
- [`raw/repos/id-generator/docs/technical-architecture.md`](https://github.com/OpenG2P/id-generator/blob/develop/docs/technical-architecture.md) — concurrency design (`SELECT FOR UPDATE SKIP LOCKED`), table-per-ID-type rationale, pool replenishment algorithm, and project structure.
- [`raw/repos/id-generator/docs/functional-specs.md`](https://github.com/OpenG2P/id-generator/blob/develop/docs/functional-specs.md) — ID generation filter rules, estimated ID space by length, ID type config lifecycle (add/remove), and pool management parameters.
- [`raw/repos/id-generator/charts/openg2p-id-generator/templates/id-generator/configmap.yaml`](https://github.com/OpenG2P/id-generator/blob/develop/charts/openg2p-id-generator/templates/id-generator/configmap.yaml) — canonical mapping between Helm values and the YAML config the service reads.
- [`raw/repos/id-generator/Dockerfile`](https://github.com/OpenG2P/id-generator/blob/develop/Dockerfile) — multi-stage build, runtime environment variables, health check configuration.
