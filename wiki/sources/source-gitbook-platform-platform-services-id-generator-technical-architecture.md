---
title: 'ID Generator: Technical Architecture'
type: source
slug: source-gitbook-platform-platform-services-id-generator-technical-architecture
sources:
  - gitbook/platform/platform-services/id-generator/technical-architecture.md
related:
  - entity-id-generator
  - entity-openg2p-deployment
tags:
  - id-generator
  - platform-services
  - postgresql
  - kubernetes
  - fastapi
  - concurrency
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 51128e21a8d1f8f5586857239143a9e1f4b9e6c974604dde627f7c4a436f0a08
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/id-generator/technical-architecture
---
## Origin

GitBook page at `gitbook/platform/platform-services/id-generator/technical-architecture.md`, documenting the internal design of the OpenG2P ID Generator service.

## Summary

The ID Generator is a FastAPI service backed by PostgreSQL that maintains pre-generated pools of numeric IDs, one table per ID type. IDs are generated in a pure in-memory pipeline (random digits → Verhoeff checksum → 10 ordered filters) and inserted in sub-batches of 100; duplicates are silently skipped via `INSERT ... ON CONFLICT DO NOTHING`. Issuing is concurrency-safe via `SELECT ... FOR UPDATE SKIP LOCKED` with a 3-retry/100ms deadlock fallback. Pool replenishment runs as a background task on every pod, coordinated by PostgreSQL advisory locks so no external leader election is required. On Kubernetes, all pods are identical (API + pool manager), and a startup probe allows up to 5 minutes for the initial pool to be generated before the service accepts traffic.

## Key claims

- Each configured ID type gets its own table (`id_pool_{id_type}`) with a partial index on `status = 'AVAILABLE'`; the table is created on startup via `CREATE TABLE IF NOT EXISTS`.
- Table-per-ID-type was chosen over a single shared table for query performance, faster VACUUM, lighter bulk inserts, and instant `DROP TABLE` when removing a type.
- ID issuing uses `SELECT ... FOR UPDATE SKIP LOCKED` in a single transaction — this gives zero contention between concurrent pods.
- Deadlock retries are capped at 3 attempts with 100ms between each.
- Pool replenishment runs every 30 seconds per pod; only one pod per ID type generates at a time, enforced by `pg_try_advisory_lock(hash(id_type))`.
- The generation pipeline runs 10 filters in cheapest-first order before inserting; `not_start_with` is first and rejects ~20% of candidates immediately.
- The Verhoeff checksum algorithm appends one check digit to each candidate ID.
- Service startup blocks until all ID types have their minimum pool generated, preventing IDG-001 (pool exhaustion) errors immediately after deployment.
- Kubernetes startup probe allows up to 5 minutes on `GET /v1/idgenerator/health`; readiness and liveness use the same endpoint.
- Configuration is managed via Pydantic Settings reading a `config/default.yaml` with environment variable overrides, suited for Kubernetes ConfigMap + env var injection.
- No external coordinator (Redis, ZooKeeper, Kubernetes leader election) is needed — PostgreSQL is the sole coordination mechanism.

## Terminology introduced

- **IDG-001** — error code for pool exhaustion (no available IDs to issue).
- **pool_min_threshold** — configurable lower bound on available IDs per type; triggers replenishment when breached.
- **`FOR UPDATE SKIP LOCKED`** — PostgreSQL locking hint used as the concurrency primitive for issuing.
- **`pg_try_advisory_lock`** — non-blocking PostgreSQL advisory lock used to elect a single replenishment worker per ID type.
- **Verhoeff checksum** — the checksum algorithm used to append a single check digit to each generated ID.
- **sub-batch insertion** — strategy of inserting generated IDs in groups of 100 rows per transaction to limit WAL pressure and lock duration.

## Cross-references

- ID Generator service (platform service within the OpenG2P platform)
- PostgreSQL (sole data store and coordination backend)
- Kubernetes / Helm (deployment target; Helm chart included in repo)
- FastAPI (web framework for the async API layer)
- SQLAlchemy async / asyncpg (async database access layer)

## Notes for synthesis

- The source is self-contained and unambiguous; all architectural decisions are explicitly documented with rationale in the "Key architectural decisions" table.
- The project structure section reveals a clean `generator` / `pool` package split — worth noting in any entity page for this service as an intentional design boundary.
- The source does not document the API surface (endpoints, request/response shapes) beyond the health probe path; a companion source covering the API specification would be needed to complete the entity page.
- No mention of authentication or authorization on the API endpoints — worth flagging as a gap for the entity synthesis pass.
