---
title: ID Generator
type: entity
slug: entity-id-generator
commit_sha: 76b708ede20f43f3d2e5de8980536dfd2ebfc467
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
related: []
tags:
  - id-generator
  - identity
  - microservice
  - python
  - fastapi
  - postgresql
  - pool
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_urls:
  - >-
    https://github.com/OpenG2P/id-generator/blob/76b708ede20f43f3d2e5de8980536dfd2ebfc467/docs/api.md
  - >-
    https://github.com/OpenG2P/id-generator/blob/76b708ede20f43f3d2e5de8980536dfd2ebfc467/docs/functional-specs.md
  - >-
    https://github.com/OpenG2P/id-generator/blob/76b708ede20f43f3d2e5de8980536dfd2ebfc467/docs/technical-architecture.md
  - >-
    https://github.com/OpenG2P/id-generator/blob/76b708ede20f43f3d2e5de8980536dfd2ebfc467/docs/helm-chart.md
  - >-
    https://github.com/OpenG2P/id-generator/blob/76b708ede20f43f3d2e5de8980536dfd2ebfc467/docs/openapi.json
  - >-
    https://github.com/OpenG2P/id-generator/blob/76b708ede20f43f3d2e5de8980536dfd2ebfc467/Dockerfile
  - >-
    https://github.com/OpenG2P/id-generator/blob/76b708ede20f43f3d2e5de8980536dfd2ebfc467/charts/openg2p-id-generator/Chart.yaml
  - >-
    https://github.com/OpenG2P/id-generator/blob/76b708ede20f43f3d2e5de8980536dfd2ebfc467/charts/openg2p-id-generator/templates/id-generator/configmap.yaml
---
## Purpose

The ID Generator is a standalone FastAPI microservice that mints unique, cryptographically random numeric IDs for OpenG2P consuming applications — farmer IDs, household IDs, social IDs, health IDs, and any other domain that needs a durable functional identifier. Each consuming application is assigned an **ID type**, which gets its own independent pre-generated pool of IDs in PostgreSQL. The service is designed to be horizontally scalable: multiple pods can issue IDs concurrently without coordination beyond what PostgreSQL's row-level locking provides. Its filter rules and checksum design are directly inspired by the MOSIP UIN Generator, making issued IDs resistant to guessing, transcription errors, and known mathematical patterns.

## Public surface

Five endpoints under `/v1/idgenerator`, no authentication in the spec (internal cluster service, accessed via Istio VirtualService). Full spec in `raw/repos/id-generator/docs/openapi.json`.

The surface is minimal and RPC-shaped:

- `POST /v1/idgenerator/{id_type}/id` — issue one ID; uses POST because the operation transitions state from AVAILABLE to TAKEN. Returns `503` with `IDG-001` when the pool is temporarily empty (replenishment in progress), `410` with `IDG-002` when the ID space is permanently exhausted, `404` with `IDG-003` for unknown ID types.
- `GET /v1/idgenerator/{id_type}/id/validate/{id}` — structural validity check only (Verhoeff checksum + all 10 filter rules). Does **not** query the pool; valid/invalid result is in the response body, not the HTTP status. Useful for downstream form validation without consuming an ID.
- `GET /v1/idgenerator/config` — returns the active ID types and filter rule thresholds. Notably, the test suite auto-discovers ID types from this endpoint at session start rather than hard-coding names.
- `GET /v1/idgenerator/health`, `GET /v1/idgenerator/version` — Kubernetes readiness/liveness probe and build metadata respectively.

All responses use a standard envelope: `{id, version, responsetime, response, errors}`. Invalid path parameter formats (e.g., wrong regex for `id_type` or `id`) are rejected at the routing layer with HTTP `422`.

## Data model

The service owns one table per configured ID type, named `id_pool_{id_type}`, auto-created at startup. Each table carries an `id_value` primary key, a `status` column (`AVAILABLE` / `TAKEN`), and timestamps for creation and issuance. A partial index on `status = 'AVAILABLE'` accelerates pool queries.

ID types are not stored as rows — they exist only in the application config. The database holds nothing about the ID type configuration itself; it only holds the generated IDs. Orphaned tables (from removed ID types) are never auto-dropped — this is a deliberate safety measure against config typos wiping millions of issued IDs.

Schema structure is managed by Alembic migrations; per-ID-type table creation is done at application startup via `CREATE TABLE IF NOT EXISTS`. See `raw/repos/id-generator/docs/technical-architecture.md` §3 for the exact DDL.

## Rationale

**Table-per-ID-type (not a single partitioned table)**: At the expected scale of ~50 million IDs per type, a single table's B-tree index would span all types. Separate tables keep each index smaller, allow per-type VACUUM scheduling, and make dropping a decommissioned ID type instant (`DROP TABLE` vs a slow `DELETE` generating WAL bloat). The tradeoff is that table names are dynamic strings, requiring a table factory pattern in the ORM and careful sanitisation to prevent SQL injection.

**Pre-generated pool (not on-demand generation)**: ID generation involves 10 filter passes and a uniqueness check; doing this inline with an HTTP request would add latency and require retries under load. The pool decouples generation from issuance — callers always get a sub-millisecond `SELECT FOR UPDATE SKIP LOCKED` response, while a background task refills the pool every 30 seconds when it drops below threshold.

**`POST` for issue, not `GET`**: The operation is state-changing (AVAILABLE → TAKEN). Using GET would violate HTTP idempotency semantics; the design note calls this out explicitly. No request body is needed — the ID type is in the path.

**Verhoeff checksum as the last digit**: The last digit of every ID is computed, not random. Downstream systems can run the validate endpoint — or reimplement the algorithm locally — to detect typos without a database lookup. This is the same approach MOSIP uses for UINs.

**`FOR UPDATE SKIP LOCKED`**: Rather than having pods block each other when contending for the same AVAILABLE row, each pod skips locked rows and takes the next available one. Zero contention across replicas; the database is the sole coordination point.

**Filter rule set**: 10 rules (length, not-start-with, ascending/descending sequences, repeating digits, repeating blocks, consecutive even digits, first-equals-last group, first-equals-reverse-last group, restricted substrings, hardcoded cyclic numbers) reduce the raw numeric space by 40–85% depending on ID length. The functional spec includes an effective space estimator table; for a 10-digit ID the effective space is ~164 million valid IDs. Filters are configurable globally; cyclic number patterns are hardcoded. See `raw/repos/id-generator/docs/functional-specs.md` §3 for the full filter parameter table.

## State and lifecycle

Each ID moves through a simple two-state machine:

```
AVAILABLE  →  TAKEN
```

- **AVAILABLE**: in the pool, eligible to be issued.
- **TAKEN**: permanently consumed; never re-issued, never deleted.

The pool itself has an implicit lifecycle driven by background replenishment:
- On startup: tables are created, pool is filled to `pool_min_threshold` before the service begins accepting requests.
- During operation: a background task (default: every 30 s) counts AVAILABLE IDs per type; if below threshold, generates `pool_generation_batch_size` new IDs and inserts them in sub-batches.
- On exhaustion: after `exhaustion_max_attempts` consecutive failed generation attempts (all candidates rejected by filters or already exist), the ID type is marked exhausted. Subsequent issue requests return `410 Gone` (`IDG-002`).

Adding an ID type requires a config change and pod restart; the service creates the new table and fills its pool before serving. Removing an ID type stops service (returns `IDG-003`) but leaves the database table intact.

## Dependencies

**Internal**: None — the ID Generator is a leaf service; it produces IDs consumed by other OpenG2P components but has no runtime dependency on other OpenG2P services.

**External**:
- **PostgreSQL** (required): connection via `DB_HOST/DB_PORT/DB_NAME/DB_USER/DB_PASSWORD` environment variables. The service requires an existing database and a user with `CREATE TABLE`, `INSERT`, `SELECT`, `UPDATE` privileges. It does not create the database itself.
- **Kubernetes + Istio** (deployment): Istio VirtualService routes `/v1/idgenerator/` prefix to the service. Istio is optional; the service runs without it.

**Python stack**: FastAPI, Uvicorn (ASGI), asyncpg (native async PostgreSQL driver), SQLAlchemy 2.x async, Alembic, Pydantic Settings (YAML + env var config), Python `secrets` stdlib (cryptographically secure randomness). All dependencies use permissive open-source licenses (MIT, BSD, Apache 2.0, PSF).

## Cross-layer flows

- ID issuance by a downstream application (e.g., farmer registry or social registry submits `POST /v1/idgenerator/farmer/id`, receives a unique ID, stores it against a beneficiary record) — no flow page exists yet.
- Pool replenishment background loop (startup and periodic: generate → filter → checksum → uniqueness check → batch insert) — no flow page exists yet.
- ID space exhaustion detection and signalling (`IDG-002`) — no flow page exists yet.

## Deployment shape

Single Deployment with configurable replica count (default 1, HPA-scalable to 5 at 80% CPU/memory). One container running Uvicorn (default: 1 worker per pod; increase `UVICORN_WORKERS` for multi-core nodes). One ConfigMap carrying the full application config (ID types, filter rules, pool parameters) rendered from Helm values. No sidecar services.

PostgreSQL is externally managed — provisioned by the `postgres-init` Helm sub-chart job, which creates the database and user before the app starts. The database persists after `helm uninstall` (resource-policy: keep).

The Docker image uses a multi-stage build (builder on Python 3.13-slim, runtime on Python 3.13-slim), runs as non-root uid 1000, and bakes `GIT_COMMIT` and `BUILD_TIME` into environment variables at build time (surfaced via `GET /v1/idgenerator/version`). `DB_PASSWORD` has no default in the image to prevent credential baking.

Helm chart: `charts/openg2p-id-generator/`. Istio VirtualService matches prefix `/v1/idgenerator/` to internal gateway by default.

## Where to read deeper

- `raw/repos/id-generator/docs/openapi.json` — machine-readable endpoint spec (OpenAPI 3.1)
- `raw/repos/id-generator/docs/api.md` — endpoint semantics, error codes, response envelope format
- `raw/repos/id-generator/docs/functional-specs.md` — ID generation rules, all 10 filters, pool management parameters, effective ID space estimates by length
- `raw/repos/id-generator/docs/technical-architecture.md` — technology stack rationale, table-per-ID-type DDL, `FOR UPDATE SKIP LOCKED` pattern, pool replenishment algorithm, exhaustion detection
- `raw/repos/id-generator/charts/openg2p-id-generator/templates/id-generator/configmap.yaml` — ConfigMap template showing the full config schema rendered into Kubernetes
- `raw/repos/id-generator/docs/helm-chart.md` — full Helm values reference including all pool, filter, scaling, and Istio parameters
