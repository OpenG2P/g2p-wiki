---
title: PostgreSQL Database Initializer (postgres-init)
type: entity
slug: entity-postgres-init
commit_sha: 6af857dc90b87002c89bcc4ea1a4f14eccc77c9b
sources:
  - raw/repos/postgres-init/README.md
  - raw/repos/postgres-init/Dockerfile
  - raw/repos/postgres-init/.env.example
related: []
tags:
  - infrastructure
  - postgresql
  - database
  - initialization
  - docker
  - helm
  - kubernetes
created: 2026-06-10T00:00:00.000Z
updated: 2026-06-10T00:00:00.000Z
confidence: high
source_urls:
  - >-
    https://github.com/OpenG2P/postgres-init/blob/6af857dc90b87002c89bcc4ea1a4f14eccc77c9b/README.md
  - >-
    https://github.com/OpenG2P/postgres-init/blob/6af857dc90b87002c89bcc4ea1a4f14eccc77c9b/Dockerfile
  - >-
    https://github.com/OpenG2P/postgres-init/blob/6af857dc90b87002c89bcc4ea1a4f14eccc77c9b/.env.example
---
## Purpose

`postgres-init` is a run-once bootstrap utility that provisions a PostgreSQL database and a dedicated user (with full privileges on that database) before an OpenG2P module starts. It is not a persistent service — it runs as a Kubernetes Job or a short-lived Docker container, reads its target configuration from environment variables, performs idempotent SQL operations against an existing PostgreSQL server, and exits. Every OpenG2P module that needs its own database schema can declare this initializer as a Helm dependency or init-container prerequisite rather than bundling its own provisioning logic.

## Public surface

There is no HTTP surface. The container's single interface is its entrypoint script (`init-db.sh`) driven entirely by environment variables. The env var contract — superuser connection (`POSTGRES_HOST`, `POSTGRES_PORT`, `POSTGRES_USER`, `POSTGRES_PASSWORD`) plus new-resource spec (`DB_NAME`, `DB_USER`, `DB_PASSWORD`) — is the complete public API. An additional `DB_EXTENSIONS` variable is declared in the Dockerfile but is not documented in the README; it implies extension-installation capability in the script, whose full logic is not included in the ingested structural files.

Full env var contract in `raw/repos/postgres-init/.env.example`.

## Data model

This tool owns no data model. Its outputs are external PostgreSQL resources: one database and one user, with `GRANT ALL PRIVILEGES` connecting them. The only durable artefact is the state of the target PostgreSQL server after the job completes — there is no schema to migrate, no tables to create.

## Rationale

The design solves a specific Kubernetes bootstrapping problem: modules that need a pre-existing database can fail or loop on startup if that database doesn't yet exist. A dedicated Job that runs to completion before the module Deployment starts — and is idempotent so Kubernetes can safely retry it on transient failures — eliminates that race. Alpine 3.18 is chosen for minimal image footprint appropriate to a run-once utility. Keeping provisioning logic in a separate image rather than in each module's entrypoint avoids duplicating the wait-retry-grant pattern across the entire platform.

## State and lifecycle

The script's internal lifecycle is linear and terminates:

1. Validate required env vars are present.
2. Poll `POSTGRES_HOST:POSTGRES_PORT` until the server accepts connections.
3. Create database (`DB_NAME`) if it does not exist.
4. Create user (`DB_USER`) if it does not exist.
5. Grant all privileges on `DB_NAME` to `DB_USER`.
6. (If `DB_EXTENSIONS` is set) install extensions — scope and exact behavior not visible in ingested files.
7. Exit 0.

Idempotency means steps 3–5 are no-ops on re-run. The Job pattern means Kubernetes considers the workload complete once the container exits successfully.

## Dependencies

**External only** — this tool has no OpenG2P module dependencies.

- **PostgreSQL server** — any version reachable at `POSTGRES_HOST:POSTGRES_PORT`; requires superuser credentials for provisioning.
- **`postgresql-client`** (via Alpine package) — the only runtime dependency; installed in the image build, not at runtime.

No message brokers, object storage, or identity services are involved.

## Cross-layer flows

- Database bootstrap for OpenG2P module initialization — no flow page exists yet.

## Deployment shape

Two deployment modes, both run-to-completion:

- **Docker container** — `docker run --rm --env-file .env postgres-initializer`. Exits after provisioning.
- **Kubernetes Job** — deployed via the bundled Helm chart (`postgres-initializer-chart/`). Values configure the PostgreSQL connection and new-resource details; the Job is created in-cluster, runs once, and is cleaned up per standard Kubernetes Job lifecycle.

No Deployment, no Service, no PersistentVolumeClaim — this is purely a provisioning artefact.

See `raw/repos/postgres-init/Dockerfile` for image build details and the Helm chart values reference in the README.

## Where to read deeper

- `raw/repos/postgres-init/Dockerfile` — image build: base image choice, installed packages, entrypoint wiring, `DB_EXTENSIONS` env declaration.
- `raw/repos/postgres-init/.env.example` — authoritative env var contract.
- `raw/repos/postgres-init/README.md` — Helm chart value keys and Docker usage walkthrough.
- `init-db.sh` (in repository root, not included in structural file extract) — the authoritative source for provisioning logic, wait-retry behaviour, and extension handling.
