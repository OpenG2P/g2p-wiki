---
title: ID Generator
type: entity
slug: entity-id-generator
commit_sha: 27df3c02e70208816e8e271bd1e95069cc6c7995
sources:
  - raw/repos/id-generator/README.md
  - raw/repos/id-generator/docs/openapi.json
  - raw/repos/id-generator/pyproject.toml
  - raw/repos/id-generator/Dockerfile
  - raw/repos/id-generator/charts/openg2p-id-generator/values.yaml
  - raw/repos/id-generator/charts/openg2p-id-generator/Chart.yaml
  - raw/repos/id-generator/charts/openg2p-id-generator/questions.yaml
  - >-
    raw/repos/id-generator/charts/openg2p-id-generator/templates/id-generator/configmap.yaml
  - >-
    raw/repos/id-generator/charts/openg2p-id-generator/templates/id-generator/deployment.yaml
related: []
tags:
  - platform-service
  - identity
  - id-generation
  - pool
  - registry
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: high
source_urls:
  - >-
    https://github.com/OpenG2P/id-generator/blob/27df3c02e70208816e8e271bd1e95069cc6c7995/README.md
  - >-
    https://github.com/OpenG2P/id-generator/blob/27df3c02e70208816e8e271bd1e95069cc6c7995/docs/openapi.json
  - >-
    https://github.com/OpenG2P/id-generator/blob/27df3c02e70208816e8e271bd1e95069cc6c7995/pyproject.toml
  - >-
    https://github.com/OpenG2P/id-generator/blob/27df3c02e70208816e8e271bd1e95069cc6c7995/Dockerfile
  - >-
    https://github.com/OpenG2P/id-generator/blob/27df3c02e70208816e8e271bd1e95069cc6c7995/charts/openg2p-id-generator/values.yaml
  - >-
    https://github.com/OpenG2P/id-generator/blob/27df3c02e70208816e8e271bd1e95069cc6c7995/charts/openg2p-id-generator/Chart.yaml
  - >-
    https://github.com/OpenG2P/id-generator/blob/27df3c02e70208816e8e271bd1e95069cc6c7995/charts/openg2p-id-generator/questions.yaml
  - >-
    https://github.com/OpenG2P/id-generator/blob/27df3c02e70208816e8e271bd1e95069cc6c7995/charts/openg2p-id-generator/templates/id-generator/configmap.yaml
  - >-
    https://github.com/OpenG2P/id-generator/blob/27df3c02e70208816e8e271bd1e95069cc6c7995/charts/openg2p-id-generator/templates/id-generator/deployment.yaml
input_hash: 221ca42bea5e8b0c88a71210bee46fcd88df56523d557ecbfe4db85621e2b23a
---
## Purpose

The ID Generator is a standalone microservice that supplies unique, random-looking numeric functional IDs to other OpenG2P platform components — primarily registries that need to assign program-specific identifiers (e.g., farmer IDs, household IDs) without depending on MOSIP or any external identity system. It operates on a **pre-generated pool** model: IDs are generated and filtered in background batches, then issued from the pool on demand. This decouples the latency-sensitive issuance path from the computationally heavier generation and filtering work.

## Public surface

6 operations in a single `/v1/idgenerator/` namespace (2 POST, 4 GET). No authentication scheme is declared in the OpenAPI spec; access control is delegated to the Istio service mesh layer.

The surface falls into three functional groups:
- **Issuance** — `POST /{id_type}/id` (single) and `POST /{id_type}/ids` (bulk). The bulk endpoint is all-or-nothing: if the pool cannot supply the full requested count, nothing is taken and the caller gets an error rather than a partial result. Neither endpoint starts background replenishment — the pool manager handles that independently.
- **Validation** — `GET /{id_type}/id/validate/{id_value}` checks whether an existing numeric string is structurally valid for a given ID type (length, format constraints). Useful for ingest pipelines that need to verify externally-supplied IDs before persisting them.
- **Operations** — `GET /health`, `GET /version`, `GET /config`. The `/config` endpoint exposes the active ID types and filter rules at runtime — useful for integration tests and diagnostics without hardcoding type names.

The `id_type` path parameter is constrained to `^[a-z][a-z0-9_]{1,63}$`; `id_value` to `^\d{1,32}$`. These patterns enforce the service's numeric-only identity contract.

Full operation details in [`raw/repos/id-generator/docs/openapi.json`](https://github.com/OpenG2P/id-generator/blob/develop/docs/openapi.json).

## Data model

The service owns a single PostgreSQL database (`idgenerator` by default). Each configured ID type gets its own table containing pre-generated, pre-filtered numeric IDs. The separation means farmer IDs and household IDs occupy distinct namespaces with no risk of cross-issuance, and each can have different ID length without schema gymnastics.

There are no migration files visible in the structural inputs; schema is likely created on first run or via the `postgres-init` Helm sub-chart. The only tunable schema-shaping parameter exposed to operators is `id_length` per ID type.

The pool state is implicit in row count: a pool table fills via batch generation and empties as IDs are issued. Pool depth relative to `pool_min_threshold` drives the background replenishment loop.

## Rationale

**Pool-based generation**: ID generation involves applying several filter rules (no leading sequences, no repeating digits beyond threshold, no "pattern" runs, restricted prefixes, restricted numbers). Applying these filters at issuance time — especially under high concurrency — would add non-trivial latency and create unpredictable tail latency spikes. Pre-generating in configurable batches (default: 20,000 at a time) means issuance is a cheap table read-and-delete.

**Filter rules exist for human-ergonomics, not security**: The configmap template exposes `sequence_limit`, `repeating_limit`, `repeating_block_limit`, `conjugative_even_digits_limit`, `digits_group_limit`, and `not_start_with` controls. These prevent IDs like `111222333`, `12345678`, or `10000000` — numbers humans might guess, misread, or mistakenly duplicate on paper forms. The service is not trying to make IDs cryptographically unpredictable; it is making them look random enough to resist transcription errors.

**Per-type DB tables rather than a tagged single table**: Makes pool depth queries trivial (`SELECT COUNT(*) FROM farmer_ids`), avoids range-partitioning complexity, and lets each type be dropped/recreated independently during development without touching other namespaces.

**No auth in the API layer**: The service is an internal platform primitive expected to run inside the cluster mesh. Callers are other OpenG2P services. Auth is enforced at the Istio VirtualService layer rather than duplicated in every service-to-service call.

**All-or-nothing bulk issuance**: Prevents partial ID allocation that would require the caller to handle reconciliation. If the pool is low, the caller gets a clear failure and can retry after replenishment — simpler than a "here are 7 of your requested 10" response.

## State and lifecycle

The pool lifecycle drives the operational model:

```
POOL NORMAL (count > pool_min_threshold)
   → POOL LOW (count <= pool_min_threshold)
       → REPLENISHMENT TRIGGERED (background job starts batch generation)
           → REPLENISHMENT COMPLETE (pool_generation_batch_size IDs added)
               → POOL NORMAL
   → POOL EXHAUSTED (exhaustion_max_attempts consecutive already-existing IDs encountered during generation)
       → ERROR — service returns failure on issuance; operator intervention required
```

`exhaustion_max_attempts` (default: 1000) is the escape hatch for the edge case where the available numeric space for a given ID length is nearly full. At 12-digit IDs the practical ceiling is effectively unreachable; at shorter lengths (e.g., 6 digits) exhaustion is a real operational concern.

Pool checks run every `pool_check_interval_seconds` (default: 30). Replenishment happens in `sub_batch_size` increments (default: 10,000) within each `pool_generation_batch_size` cycle, allowing the generation loop to yield and avoid holding DB locks for the full batch duration.

## Dependencies

**Internal (OpenG2P)**:
- None declared. The ID Generator is a leaf service — it has no upstream OpenG2P dependencies.

**External**:
- PostgreSQL — sole data store; connection required at startup (init container blocks until reachable)
- Istio service mesh — ingress and inter-service routing via VirtualService; no Istio means no external reachability in the reference deployment
- `openg2p-helm/common` chart (v2.30.0) — shared Helm helpers for labels, images, affinity
- `openg2p-helm/postgres-init` — optional job to provision the database user and schema before first run

**Runtime**: Python 3.13, FastAPI ≥0.115, Uvicorn, SQLAlchemy async ≥2.0, asyncpg ≥0.29.

## Cross-layer flows

- Beneficiary/registrant onboarding — when a registry creates a new registrant record, it calls this service to obtain a program-scoped functional ID before persisting the record — no flow page exists yet.
- Bulk registration import — batch ingest pipelines may call `POST /ids` with `count` equal to the import batch size to pre-allocate IDs in a single all-or-nothing call — no flow page exists yet.

## Deployment shape

Single-container deployment managed by the `openg2p-id-generator` Helm chart. Standard Kubernetes primitives: Deployment, Service (ClusterIP), HPA (optional, CPU/memory triggers, default 1–5 replicas), Istio Gateway + VirtualService for external access.

The application configuration (ID types, filter rules, pool parameters) is rendered into a Kubernetes ConfigMap and mounted read-only at `/app/config/config.yaml`. Changing ID types or pool parameters requires a ConfigMap update and pod restart — there is no live reload.

The DB password is consumed from a Kubernetes Secret (never baked into the image). The Docker image enforces a non-root user (uid/gid 1000). The multi-stage build produces a minimal wheel-based image from Python 3.13-slim.

Health, liveness, and readiness probes all hit `GET /v1/idgenerator/health`. Startup probe allows up to 300 seconds (30 × 10s) for cold start including DB connection and initial pool check.

Helm install and configuration reference: `https://docs.openg2p.org/platform/platform-services/id-generator/deployment`

## Where to read deeper

- [`raw/repos/id-generator/docs/openapi.json`](https://github.com/OpenG2P/id-generator/blob/develop/docs/openapi.json) — full operation specs including path patterns and response schemas
- [`raw/repos/id-generator/charts/openg2p-id-generator/values.yaml`](https://github.com/OpenG2P/id-generator/blob/develop/charts/openg2p-id-generator/values.yaml) — canonical config surface: all tunable knobs with defaults and inline comments
- [`raw/repos/id-generator/charts/openg2p-id-generator/templates/id-generator/configmap.yaml`](https://github.com/OpenG2P/id-generator/blob/develop/charts/openg2p-id-generator/templates/id-generator/configmap.yaml) — the config schema rendered into the container; shows every filter rule and pool parameter name
- [`raw/repos/id-generator/Dockerfile`](https://github.com/OpenG2P/id-generator/blob/develop/Dockerfile) — build and runtime environment; env var defaults; health check command
- [`raw/repos/id-generator/pyproject.toml`](https://github.com/OpenG2P/id-generator/blob/develop/pyproject.toml) — Python dependency versions
