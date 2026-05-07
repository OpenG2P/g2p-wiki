---
title: ID Generator Service — Technical Architecture
type: source
slug: source-gitbook-platform-platform-services-id-generator-technical-architecture
sources:
  - gitbook/platform/platform-services/id-generator/technical-architecture.md
related: []
tags:
  - id-generator
  - platform-services
  - fastapi
  - postgresql
  - kubernetes
  - concurrency
created: 2026-05-07T00:00:00.000Z
updated: 2026-05-07T00:00:00.000Z
confidence: high
source_hash: 51128e21a8d1f8f5586857239143a9e1f4b9e6c974604dde627f7c4a436f0a08
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/id-generator/technical-architecture
---
## Origin

GitBook page at `gitbook/platform/platform-services/id-generator/technical-architecture.md`, part of the OpenG2P platform services documentation.

## Summary

This source describes the internal technical architecture of the ID Generator service. The service uses an async Python stack (FastAPI + asyncpg + SQLAlchemy async) backed by a PostgreSQL pool with one table per ID type. Concurrency between pods is handled entirely through PostgreSQL primitives: `SELECT ... FOR UPDATE SKIP LOCKED` for zero-contention issuing, and `pg_try_advisory_lock` per ID type to coordinate background pool replenishment without a leader pod or external coordinator. IDs are generated through a pipeline of cryptographic randomness, a Verhoeff checksum, and ten ordered filters (cheapest-first), then inserted in sub-batches. On startup the service blocks until each ID type's minimum pool is populated, backed by a Kubernetes startup probe with a 5-minute timeout.

## Key claims

- The codebase separates `generator/` (pure functions, no DB dependency) from `pool/` (DB-dependent), making filters and the Verhoeff checksum independently testable.
- Each ID type gets its own PostgreSQL table (`id_pool_{id_type}`), auto-created on startup; this provides isolated indexes, faster VACUUM, and instant `DROP TABLE` when a type is removed.
- ID issuing uses `SELECT ... FOR UPDATE SKIP LOCKED` within a single transaction to achieve zero contention between concurrent pods.
- Pool replenishment runs as a background task every 30 seconds per pod; `pg_try_advisory_lock(hash(id_type))` ensures only one pod generates for a given type at a time, with no Redis or ZooKeeper dependency.
- Advisory locks are per-ID-type, so Pod A and Pod B can concurrently replenish different types.
- Sub-batch insertion (100 rows per transaction) avoids long-running transactions and reduces WAL pressure.
- The ID generation pipeline runs 10 filters in cheapest-first order before any DB write; `not_start_with` alone rejects ~20% of candidates.
- `INSERT ... ON CONFLICT DO NOTHING` handles duplicate IDs silently.
- Deadlock retry logic (up to 3 retries, 100ms delay) guards the issuing path under heavy load.
- Startup blocks until all ID types have their minimum pool; Kubernetes startup probe allows up to 5 minutes.
- All pods are identical (API server + pool manager); horizontal scaling increases API throughput.
- Configuration uses Pydantic Settings with YAML defaults and environment variable overrides, designed for Kubernetes ConfigMap + env var patterns.
- Three Kubernetes probes (startup, readiness, liveness) all target `GET /v1/idgenerator/health`.

## Terminology introduced

- **ID pool** — pre-generated, quality-filtered IDs stored in PostgreSQL and issued on demand.
- **Pool replenishment** — background task that refills the pool when AVAILABLE count drops below `pool_min_threshold`.
- **Table-per-ID-type** — the strategy of creating one PostgreSQL table per configured ID type rather than a single shared table.
- **`FOR UPDATE SKIP LOCKED`** — PostgreSQL concurrency primitive used to issue IDs without blocking between pods.
- **`pg_try_advisory_lock`** — non-blocking PostgreSQL advisory lock used to elect a single pod for replenishment per ID type.
- **Verhoeff checksum** — check-digit algorithm appended to each generated ID candidate.
- **IDG-001** — error code indicating the pool was empty at request time (prevented by the blocking startup behaviour).
- **Sub-batch insertion** — inserting generated IDs in chunks of 100 rows per transaction rather than one large bulk insert.

## Cross-references

- ID Generator service (platform service)
- PostgreSQL (database backend)
- FastAPI (web framework)
- asyncpg / SQLAlchemy async (async DB layer)
- Kubernetes (deployment target, probes, ConfigMap)
- Helm chart (deployment packaging, referenced in project structure)
- Verhoeff algorithm (checksum scheme)

## Notes for synthesis

- The source is purely technical architecture; it does not describe the API surface (endpoints beyond the health probe) or business-level use cases for ID types — those likely live in sibling GitBook pages.
- The project structure listing names specific source files (`engine.py`, `filters.py`, `manager.py`, `issuer.py`) that would be valuable pointers in a `Where to read deeper` section of an entity page.
- No mention of authentication or authorization on API endpoints — worth flagging as a gap if an entity page is created.
- The table showing table-per-ID-type vs single-table trade-offs is explicit rationale that should be preserved in any entity page's `## Rationale` section.
