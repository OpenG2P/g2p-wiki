---
title: PostgreSQL Database Initializer (postgres-init)
type: entity
slug: entity-postgres-init
commit_sha: 1205e7d68d0eeec3221c8cb80a432b09a127b821
sources:
  - raw/repos/postgres-init/README.md
  - raw/repos/postgres-init/Dockerfile
  - raw/repos/postgres-init/.env.example
related: []
tags:
  - infrastructure
  - postgresql
  - kubernetes
  - helm
  - bootstrapping
  - devops
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_urls:
  - >-
    https://github.com/OpenG2P/postgres-init/blob/1205e7d68d0eeec3221c8cb80a432b09a127b821/README.md
  - >-
    https://github.com/OpenG2P/postgres-init/blob/1205e7d68d0eeec3221c8cb80a432b09a127b821/Dockerfile
  - >-
    https://github.com/OpenG2P/postgres-init/blob/1205e7d68d0eeec3221c8cb80a432b09a127b821/.env.example
input_hash: 4522f15852ecd412089b71d0769387a2c507aee85b6087787eb3d703ed3fee90
---
## Purpose

`postgres-init` is a run-to-completion bootstrapping utility that provisions a PostgreSQL database and a scoped database user before any OpenG2P module starts up. Rather than embedding database-creation logic (which requires superuser credentials) inside application containers, every module delegates this one-time setup to this shared initializer. It runs as a Docker container or Kubernetes Job, connects to an existing PostgreSQL server with superuser credentials, creates the target database and user if they do not already exist, grants full privileges, and exits. The script is idempotent: re-running it against an already-provisioned server is a no-op.

## Public surface

No HTTP endpoints. The tool's entire interface is its environment variable contract (see [`raw/repos/postgres-init/.env.example`](https://github.com/OpenG2P/postgres-init/blob/develop/.env.example)) and its Docker/Helm invocation pattern. Seven environment variables cover two concerns: server connection (`POSTGRES_HOST`, `POSTGRES_PORT`, `POSTGRES_USER`, `POSTGRES_PASSWORD`) and target provisioning (`DB_NAME`, `DB_USER`, `DB_PASSWORD`). An optional `DB_EXTENSIONS` variable (defaulted to empty in the Dockerfile) allows extension installation to be passed in at run time without rebuilding the image.

## Data model

None. This is a provisioning tool — it writes to a PostgreSQL server it was pointed at and owns no persistent state of its own.

## Rationale

The design separates the concern of *who can create databases* (superuser) from the concern of *who runs the application* (scoped user). OpenG2P modules should not hold or receive superuser credentials at runtime; they need only a pre-existing database and a least-privilege user. By externalising this into a short-lived Job, the modules stay credential-minimal and the provisioning step is auditable and repeatable. Idempotency (`CREATE DATABASE IF NOT EXISTS`, `CREATE USER IF NOT EXISTS`) means the Job can be re-run safely during redeployments without manual cleanup.

## State and lifecycle

The init script follows a strict linear sequence before exiting:

1. **Validate** — asserts all required env vars are set; exits with error if any are missing.
2. **Wait** — polls the PostgreSQL server until it accepts connections (startup race guard).
3. **Create database** — `CREATE DATABASE` guarded by an existence check.
4. **Create user** — `CREATE USER` guarded by an existence check.
5. **Grant privileges** — `GRANT ALL PRIVILEGES ON DATABASE … TO …`.
6. **Exit 0** — container terminates; Kubernetes Job records completion.

This is a Kubernetes Job lifecycle (run-to-completion), not a long-running service.

## Dependencies

**External:**
- PostgreSQL server — must be reachable from the container at startup; version not constrained in source.
- Alpine 3.18 base image + `postgresql-client` package (psql CLI only — no server installed in the image).

**Deployment tooling (not runtime):**
- Helm 3 — for Kubernetes Job deployment via `postgres-initializer-chart/`.
- Docker — for local or CI use.

No dependencies on other OpenG2P modules.

## Cross-layer flows

This entity participates in the database provisioning step that precedes OpenG2P module deployment — no flow page exists yet for the OpenG2P module bootstrap sequence.

## Deployment shape

Two deployment modes:

- **Docker (local/CI):** single container run with `--rm` and `--env-file`; exits after provisioning. No persistent storage.
- **Kubernetes Job:** Helm chart (`postgres-initializer-chart/`) deploys a one-shot Job. The chart exposes `postgresql.*` and `database.*` values groups. After the Job completes, `kubectl get job` and pod logs confirm success.

Config surface is exactly the seven environment variables listed in `.env.example`; there is no config file or secrets mount beyond what is passed via env.

## Where to read deeper

- [`raw/repos/postgres-init/README.md`](https://github.com/OpenG2P/postgres-init/blob/develop/README.md) — complete usage guide for both Docker and Helm paths.
- [`raw/repos/postgres-init/Dockerfile`](https://github.com/OpenG2P/postgres-init/blob/develop/Dockerfile) — base image, psql client install, `DB_EXTENSIONS` default.
- [`raw/repos/postgres-init/.env.example`](https://github.com/OpenG2P/postgres-init/blob/develop/.env.example) — canonical env var surface.
