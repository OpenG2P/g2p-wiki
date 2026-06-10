---
title: ID Generator
type: entity
slug: entity-id-generator
commit_sha: 76b708ede20f43f3d2e5de8980536dfd2ebfc467
sources:
  - raw/repos/id-generator/docs/functional-specs.md
  - raw/repos/id-generator/docs/api.md
  - raw/repos/id-generator/docs/technical-architecture.md
  - raw/repos/id-generator/docs/helm-chart.md
  - raw/repos/id-generator/docs/local-setup.md
  - raw/repos/id-generator/docs/openapi.json
  - raw/repos/id-generator/Dockerfile
  - raw/repos/id-generator/charts/openg2p-id-generator/Chart.yaml
  - >-
    raw/repos/id-generator/charts/openg2p-id-generator/templates/id-generator/configmap.yaml
related: []
tags:
  - id-management
  - infrastructure
  - python
  - fastapi
  - postgresql
  - kubernetes
created: 2026-06-10T00:00:00.000Z
updated: 2026-06-10T00:00:00.000Z
confidence: high
source_urls:
  - >-
    https://github.com/OpenG2P/id-generator/blob/76b708ede20f43f3d2e5de8980536dfd2ebfc467/docs/functional-specs.md
  - >-
    https://github.com/OpenG2P/id-generator/blob/76b708ede20f43f3d2e5de8980536dfd2ebfc467/docs/api.md
  - >-
    https://github.com/OpenG2P/id-generator/blob/76b708ede20f43f3d2e5de8980536dfd2ebfc467/docs/technical-architecture.md
  - >-
    https://github.com/OpenG2P/id-generator/blob/76b708ede20f43f3d2e5de8980536dfd2ebfc467/docs/helm-chart.md
  - >-
    https://github.com/OpenG2P/id-generator/blob/76b708ede20f43f3d2e5de8980536dfd2ebfc467/docs/local-setup.md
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

A standalone FastAPI microservice that generates and dispenses unique, random numeric functional IDs for OpenG2P programs. Each consumer — farmer registry, household registry, social ID program, health ID, etc. — operates within its own named **ID type**, which carries an independent pre-generated pool of AVAILABLE IDs in PostgreSQL. The service's primary design goal is low-latency, high-concurrency ID dispensing: IDs are generated offline in the background and handed to callers from a ready pool, so issue-time latency is a single indexed DB read rather than real-time generation. Filter rules (inspired by the MOSIP UIN generator) ensure no issued ID is numerically patterned (no long sequences, repeating blocks, or known cyclic numbers) and every ID carries a Verhoeff checksum for single-digit typo detection by downstream systems.

## Public surface

Five endpoints under `/v1/idgenerator/`, all returning a standard JSON envelope `{ id, version, responsetime, response, errors }`. No application-level authentication — the service assumes cluster-internal deployment with Istio or gateway handling external exposure. Full spec in `raw/repos/id-generator/docs/openapi.json`.

Notable design points:

- `POST /{id_type}/id` — issues one ID, marking it TAKEN. Uses `POST` not `GET` because it modifies state; no request body is needed, the ID type is in the path.
- `GET /{id_type}/id/validate/{id}` — **structural validation only** (Verhoeff checksum + all 10 filter rules). Does not check DB existence or AVAILABLE/TAKEN status — designed for cheap, offline typo detection by form intake systems without a DB round-trip.
- `GET /config` — returns active ID types and filter rule parameters. Intentionally machine-readable; the test suite uses it to auto-discover ID type names and lengths at session start rather than hardcoding them.

Error semantics worth noting: pool temporarily empty → `503 IDG-001` (retry makes sense); ID space permanently exhausted → `410 IDG-002` (retry does not make sense — HTTP 410 Gone distinguishes the permanent case from transient 503).

## Data model

One PostgreSQL table per ID type (`id_pool_{id_type}`), auto-created at startup via `CREATE TABLE IF NOT EXISTS`. Each table stores an `id_value` primary key (VARCHAR 32), `status` (AVAILABLE/TAKEN), `created_at`, and `issued_at`. A partial index on `status = 'AVAILABLE'` keeps pool queries fast without scanning TAKEN rows, which accumulate over time and would otherwise dominate the index.

The table-per-type layout was chosen over a single shared table for PostgreSQL operational reasons at 50M+ rows per ID type: separate B-tree indexes, independent VACUUM scope, and instant `DROP TABLE` on ID-type removal (vs. a multi-hundred-million-row `DELETE`). See `raw/repos/id-generator/docs/technical-architecture.md` §3.2 for the full trade-off matrix.

Alembic manages structural schema migrations (column shape). Per-ID-type table creation is an application startup side-effect, not a migration.

**Orphaned tables**: When an ID type is removed from config, its table is deliberately left in place. A config typo removing an ID type must not silently wipe millions of issued IDs. Manual DBA `DROP TABLE` is the only way to reclaim the space.

## Rationale

**Pre-generated pool**: ID generation is CPU-intensive — cryptographic RNG plus up to 10 filter passes per candidate, with rejection rates of 40–85% depending on ID length and filter parameters. Decoupling generation from issuing means callers never stall on generation; the background replenishment task fills the pool asynchronously. This is the same pattern used by job queues and ticket dispensers.

**`FOR UPDATE SKIP LOCKED`**: Multi-pod Kubernetes deployments must issue concurrently without application-level coordination. PostgreSQL's `SKIP LOCKED` gives each pod an immediately available row without blocking others — zero cross-pod contention, with the database as the single source of truth. Plain `FOR UPDATE` would serialize all pods through one lock queue.

**Table-per-ID-type**: Functional at any scale; the decision is about operational simplicity at 50M rows/type. A single table works but degrades VACUUM, index maintenance, and DROP performance as row counts grow and ID types accumulate.

**Cryptographic randomness** (`secrets` module): IDs must be unpredictable by outsiders to prevent fabrication or guessing. The `secrets` module provides OS-level entropy without periodic re-seeding, appropriate for identifiers with security implications.

**Filter design (MOSIP-inspired)**: Filters eliminate IDs that are easy to guess (sequential digits), easy to mistype undetectably (repeating patterns), or mathematically notable (9 hardcoded cyclic number patterns). Together with the Verhoeff checksum they form a defense-in-depth against both accidental and deliberate ID fabrication. The cost is 40–85% of the raw ID space — a deliberate trade-off documented in the estimated-space table in `raw/repos/id-generator/docs/functional-specs.md` §7.

**No auth at the API layer**: Explicit design choice; the service assumes trusted cluster placement. Operators needing auth configure it at the Istio or gateway layer.

## State and lifecycle

```
AVAILABLE  →  TAKEN
```

IDs move one way: generated into AVAILABLE, issued to TAKEN. No RETURNED state, no re-issue, no callback from the consuming service. Pool exhaustion is permanent — once `IDG-002` (`410 Gone`) is returned, that ID type has no more valid IDs in its mathematical space.

ID-type configuration lifecycle:

- **Add**: Update config + rolling restart → tables auto-created → pool filled to `pool_min_threshold` before startup completes → health probe returns 200 → requests accepted.
- **Remove**: Update config + restart → service returns `IDG-003 Unknown ID type` → table stays in DB (orphaned, safe).
- **Re-add**: Next restart picks up existing table; all previously AVAILABLE and TAKEN IDs are intact.

**Startup blocking**: The service deliberately blocks HTTP readiness until all configured ID type pools reach `pool_min_threshold`. First startup of a new large-pool ID type can take minutes; operators should tune the Kubernetes `startupProbe`/`readinessProbe` `initialDelaySeconds` and `failureThreshold` accordingly.

## Dependencies

**External (required):**
- PostgreSQL 14+ — externally managed; the service creates tables and indexes but assumes the database (`DB_NAME`) already exists and the DB user has CREATE TABLE, CREATE INDEX, INSERT, SELECT, UPDATE privileges.

**Runtime Python stack:** FastAPI, Uvicorn (ASGI server), asyncpg (native async PostgreSQL driver), SQLAlchemy 2.x async mode, Alembic (schema migrations), Pydantic Settings (YAML + env var config), PyYAML. All permissive licenses (MIT / BSD / Apache 2.0 / PSF).

**Helm chart dependencies:**
- `common` (OpenG2P helm library — shared labels, names, `tplvalues` helpers; v2.30.0)
- `postgres-init` subchart (creates DB and DB user before the app pod starts; data is preserved across `helm uninstall` via `resource-policy: keep`)

**Optional:**
- Istio — VirtualService and Gateway resources are templated in the chart; disabled by default for gateway creation, enabled for VirtualService. Prefix: `/v1/idgenerator/`.

## Cross-layer flows

- ID issuance into farmer or household registries at beneficiary onboarding — no flow page exists yet
- Downstream form-intake systems calling the validate endpoint to check user-entered IDs — no flow page exists yet

## Deployment shape

Single Kubernetes Deployment, default 1 replica, HPA optional (up to 5 replicas, CPU/memory thresholds). One Uvicorn worker per pod by default (`UVICORN_WORKERS=1`); increase for multi-core nodes. Application config (ID types, filter rules, pool parameters) is rendered into a ConfigMap from Helm values and mounted at `/app/config/config.yaml`. The DB password arrives via a Kubernetes Secret reference — no default value is baked into the image.

Multi-stage Docker build (Python 3.13-slim), non-root `appuser` (uid 1000). Build metadata (`GIT_COMMIT`, `BUILD_TIME`) baked into image env vars at build time; exposed via `GET /version`. Kubernetes health probe targets `GET /v1/idgenerator/health`; `start-period=120s` reflects pool fill time on first startup.

Helm chart at `charts/openg2p-id-generator/`. Values reference in `raw/repos/id-generator/docs/helm-chart.md`.

## Where to read deeper

- `raw/repos/id-generator/docs/api.md` — complete endpoint reference, all error codes and HTTP semantics, response envelope format
- `raw/repos/id-generator/docs/functional-specs.md` — all 10 filter rules described, ID space estimates by length, pool management parameters, ID type add/remove procedures
- `raw/repos/id-generator/docs/technical-architecture.md` — database design trade-offs (§3.2), `FOR UPDATE SKIP LOCKED` concurrency pattern (§4), pool replenishment state machine (§5), ID space exhaustion detection (§5.3)
- `raw/repos/id-generator/docs/openapi.json` — machine-readable OpenAPI 3.1 spec
- `raw/repos/id-generator/docs/helm-chart.md` — full Helm values reference with defaults
- `raw/repos/id-generator/charts/openg2p-id-generator/templates/id-generator/configmap.yaml` — ConfigMap template showing the full config YAML structure rendered into pods
