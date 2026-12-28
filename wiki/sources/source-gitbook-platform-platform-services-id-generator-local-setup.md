---
title: ID Generator – Local Setup
type: source
slug: source-gitbook-platform-platform-services-id-generator-local-setup
sources:
  - gitbook/platform/platform-services/id-generator/local-setup.md
related: []
tags:
  - id-generator
  - local-setup
  - platform-services
  - postgresql
  - python
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: high
source_hash: 8d5f9aa663d49a41542290002f1dc627cadae70fec4137eb4875626c523e16ab
source_urls:
  - 'https://docs.openg2p.org/platform/platform-services/id-generator/local-setup'
---
## Origin

GitBook documentation page at `gitbook/platform/platform-services/id-generator/local-setup.md`, part of the OpenG2P platform services documentation for the ID Generator service.

## Summary

This page describes how to run the ID Generator service directly with Python (without Docker) on a local machine. It covers prerequisites (Python 3.11+, PostgreSQL 14+), PostgreSQL setup options (Docker or existing local instance), virtual environment and package installation, environment variable configuration for the database connection, launching the service with Uvicorn, verifying operation via curl or the Swagger UI, and troubleshooting common startup and runtime problems. The service ships with a default config defining three ID types (`farmer`, `household`, and `test_perf_id`); a custom config file path can be supplied via `CONFIG_PATH`.

## Key claims

- Python 3.11+ and PostgreSQL 14+ are the minimum runtime prerequisites.
- The service is started with `uvicorn id_generator.main:app --host 0.0.0.0 --port 8000 --reload` from the repository root.
- On first startup the service creates a table per ID type and fills each pool; it only begins accepting requests after logging `Startup complete. All ID type pools are ready.`
- Default configuration (`config/default.yaml`) defines three ID types: `farmer` (6 digits), `household` (6 digits), and `test_perf_id` (10 digits).
- Database connection is controlled by five environment variables: `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`.
- An alternative config file path can be supplied via the `CONFIG_PATH` environment variable; `uvicorn` must be run from the repository root if `CONFIG_PATH` is not set.
- Key API endpoints available locally: `/v1/idgenerator/health`, `/v1/idgenerator/config`, `POST /v1/idgenerator/{type}/id`, and `/v1/idgenerator/{type}/id/validate/{id}`.
- A 5-digit ID space yields only 3,723 usable IDs; if `pool_min_threshold` exceeds this, all IDs are generated at startup and "ID space exhausted" is logged (service still issues pooled IDs).
- Lowering `pool_min_threshold` and `pool_generation_batch_size` speeds up development startup for long ID types.
- On macOS, `-h localhost` must be passed to `psql` when PostgreSQL runs in Docker because Docker does not expose a local Unix socket.

## Terminology introduced

- **ID type** — a named, configured category of IDs (e.g., `farmer`, `household`) each with its own digit length, pool, and filter rules.
- **pool** — the pre-generated buffer of available IDs maintained per ID type.
- **pool_min_threshold** — configuration parameter controlling the minimum number of IDs kept in the pool before regeneration is triggered.
- **pool_generation_batch_size** — configuration parameter controlling how many IDs are generated in each refill batch.
- **ID space** — the total count of valid IDs of a given length after filters are applied; at 5 digits this is 3,723.

## Cross-references

- ID Generator service (entity being configured)
- Docker Compose deployment path (`deployment.md#docker-compose-recommended-for-local`)
- Functional specifications for configuration settings and ID types (`functional-specifications.md`)
- Technical architecture for startup behaviour details (`technical-architecture.md`)
- Testing guide (`testing.md`)

## Notes for synthesis

- This page is purely operational/procedural; it does not describe the service's functional design or data model.
- The three default ID types (`farmer`, `household`, `test_perf_id`) hint at the agricultural/social-protection domain context but are not explained here — synthesis should cross-reference the functional specifications page for semantic meaning.
- The "ID space exhausted" warning behaviour (service continues to issue pooled IDs) may be a subtle operational gotcha worth surfacing in an entity page under state/lifecycle or deployment notes.
