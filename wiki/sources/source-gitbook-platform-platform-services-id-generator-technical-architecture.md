---
title: ID Generator — Technical Architecture
type: source
slug: source-gitbook-platform-platform-services-id-generator-technical-architecture
sources:
  - gitbook/platform/platform-services/id-generator/technical-architecture.md
related: []
tags:
  - id-generator
  - platform-services
  - postgresql
  - kubernetes
  - fastapi
  - concurrency
  - pool-management
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: high
source_hash: ddb4daba06465f1d230f5e948f178743e554ae92732e276b3d27236fabf407c5
source_urls:
  - >-
    https://docs.openg2p.org/platform/platform-services/id-generator/technical-architecture
---
## Origin

GitBook documentation page at `gitbook/platform/platform-services/id-generator/technical-architecture.md`, part of the OpenG2P platform services documentation.

## Summary

This document describes the internal technical architecture of the OpenG2P ID Generator service. The service is a FastAPI application backed by PostgreSQL that pre-generates unique IDs into per-type pool tables and issues them atomically via `SELECT ... FOR UPDATE SKIP LOCKED`. Background replenishment tasks run on every pod, coordinated by PostgreSQL advisory locks so only one pod fills the pool for a given ID type at a time. The service is designed for stateless horizontal scaling on Kubernetes with no external coordinator beyond PostgreSQL. At startup the service blocks until each configured ID type has its minimum pool populated, ensuring no pool-exhaustion errors immediately after deployment.

## Key claims

- The codebase separates `generator` (pure functions, no DB) from `pool` (DB-dependent) packages to allow independent testing.
- Each configured ID type gets its own `id_pool_{id_type}` table, auto-created on startup; removing a type from config leaves the table intact until a DBA drops it.
- Table-per-ID-type was chosen over a single table for better query performance, faster VACUUM, and instant `DROP TABLE` when a type is retired.
- ID type names are restricted to lowercase letters, digits, and underscores (starting with a letter) to prevent SQL injection via dynamic table names.
- Issuing is atomic via `SELECT ... FOR UPDATE SKIP LOCKED` + `UPDATE` in a single transaction; this yields zero contention between concurrent pods.
- The issuer retries up to 3 times with 100ms delay on deadlocks under heavy load.
- Pool replenishment runs every 30 seconds per pod; each pod uses `pg_try_advisory_lock(hash(id_type))` so only one pod generates per ID type at a time, with no external coordinator (no Redis, ZooKeeper, or K8s leader election).
- Advisory locks are per-ID-type, allowing simultaneous replenishment of different types by different pods.
- IDs are inserted in sub-batches of 1,000 rows per transaction to avoid long-running locks and reduce WAL pressure.
- Generation runs in a worker thread in ~1-second steps; partial batches are saved before restarting, preventing ID loss on pod restart during a long fill.
- When a request finds the pool empty, the service generates IDs synchronously before returning `IDG-001` (temporary exhaustion, retry) or `IDG-002` (permanent exhaustion).
- If 10 million consecutive candidates fail the configured filters, the service logs an error and declares the space permanently exhausted.
- The ID generation pipeline is: `secrets.randbelow` → zero-pad → Verhoeff checksum → 10 ordered filters (cheapest-first) → `INSERT ... ON CONFLICT DO NOTHING`.
- The 10 filters in cheapest-first order are: `not_start_with`, `length`, `sequence`, `repeating_digit`, `repeating_block`, `conjugative_even`, `first_equals_last`, `first_equals_reverse`, `restricted_numbers`, `cyclic_numbers`.
- `not_start_with` rejects approximately 20% of candidates immediately.
- Startup blocks until all ID types have their minimum pool generated; the Kubernetes startup probe allows up to 5 minutes.
- Generation time scales with ID length and filter rejection rate: ~10 seconds for 20,000 IDs at 16 digits, ~35 seconds at 20 digits, ~4 minutes at 24 digits.
- Each worker process opens up to 15 PostgreSQL connections; PgBouncer is recommended when many pods are deployed.
- A `GET /v1/idgenerator/version` endpoint exposes `service_version` (from `pyproject.toml`), `git_commit`, and `build_time` (from Docker build args).
- All three Kubernetes probes (startup, readiness, liveness) use the same `GET /v1/idgenerator/health` endpoint.
- Configuration uses Pydantic Settings with a YAML file plus environment variable overrides, suited for Kubernetes ConfigMap + env-var injection.

## Terminology introduced

- **`id_pool_{id_type}`** — dynamically named PostgreSQL table holding pre-generated IDs of one type, with `AVAILABLE` / `TAKEN` status.
- **`FOR UPDATE SKIP LOCKED`** — PostgreSQL locking clause that skips already-locked rows instead of blocking, enabling zero-contention pool dispensing.
- **`pg_try_advisory_lock`** — PostgreSQL non-blocking advisory lock used to elect a single replenishment worker per ID type per replenishment cycle.
- **Sub-batch insertion** — inserting generated IDs in chunks of 1,000 rows per transaction to limit lock duration and WAL pressure.
- **`IDG-001`** — error code for temporary pool exhaustion; caller should retry.
- **`IDG-002`** — error code for permanent (declared) pool exhaustion; retrying will not help.
- **Verhoeff checksum** — checksum algorithm used to append a check digit to each generated ID.
- **Pool replenishment** — background task that periodically counts available IDs and generates more when below `pool_min_threshold`.
- **`pool_min_threshold`** — configurable minimum count of AVAILABLE IDs below which replenishment is triggered.
- **`pool_generation_batch_size`** — configurable target count of IDs to generate per replenishment cycle.

## Cross-references

- ID Generator service (broader platform services documentation)
- PostgreSQL (external dependency for pool storage and coordination)
- FastAPI (async web framework)
- asyncpg / SQLAlchemy async (async database driver stack)
- PgBouncer (recommended connection pooler for high-pod-count deployments)
- Kubernetes (deployment platform; Helm chart included)
- Verhoeff checksum algorithm
- Functional Specifications page (referenced for exhaustion detection rule and error codes)
- Deployment page (referenced for environment variables and Docker build commands)

## Notes for synthesis

- The document is self-consistent and detailed; confidence is high.
- The startup blocking behaviour has a hard dependency on the Kubernetes startup probe timeout (5 minutes); deployments with very long IDs or large `pool_min_threshold` values should be warned to lower those settings.
- The document cross-references `deployment.md` and `functional-specifications.md` within the same ID Generator section — those pages should be ingested to complete the entity picture.
- The 10-filter ordered list and their cheapest-first rationale is a meaningful design decision worth surfacing in an entity page under Rationale.
- No mention of authentication on the issue/generate API endpoints — this may be a gap worth flagging in research queue or confirmed in the functional specs page.
