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
  - database
  - init
  - helm
  - docker
  - utility
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/postgres-init/blob/1205e7d68d0eeec3221c8cb80a432b09a127b821/README.md
  - >-
    https://github.com/OpenG2P/postgres-init/blob/1205e7d68d0eeec3221c8cb80a432b09a127b821/Dockerfile
  - >-
    https://github.com/OpenG2P/postgres-init/blob/1205e7d68d0eeec3221c8cb80a432b09a127b821/.env.example
---
## Purpose

`postgres-init` is a shared infrastructure utility — a one-shot Docker container or Kubernetes Job — that bootstraps a PostgreSQL database for any OpenG2P module before that module starts. Given superuser credentials and the desired database/user names, it creates the database and a dedicated user with full privileges on it. The script is idempotent: re-running it against an already-initialised server is safe. Its existence as a standalone repo means every OpenG2P module can delegate DB provisioning to a common, tested tool rather than embedding init logic in each module's own startup.

## Public surface

There are no HTTP endpoints. The surface is an environment-variable contract consumed at container startup:

- **Server coordinates** — `POSTGRES_HOST`, `POSTGRES_PORT`, `POSTGRES_USER`, `POSTGRES_PASSWORD` (superuser credentials)
- **Target database** — `DB_NAME`, `DB_USER`, `DB_PASSWORD`
- **Extensions** — `DB_EXTENSIONS` (space-separated list of extensions to enable; defaults to empty)

The container is invoked via `docker run --env-file .env` or via the bundled Helm chart, which maps chart values onto these same environment variables. There is no persistent process to call; the container exits after the init script completes.

See `.env.example` for the full variable list and `Dockerfile` for the `ENV DB_EXTENSIONS=""` default.

## Data model

This utility owns no data model. It creates objects in an external PostgreSQL server — one database, one user, and the privilege grants binding them — then exits. The external server's state is the only persistent artefact. The idempotency guarantee (`CREATE ... IF NOT EXISTS` semantics) means re-runs leave the server unchanged if already set up correctly.

## Rationale

A shared init container prevents every OpenG2P module from independently solving the same DB bootstrapping problem (ordering, idempotency, wait-for-readiness). Packaging it as a Kubernetes Job that runs before the main workload integrates cleanly with Helm dependency ordering. Alpine 3.18 is chosen for a minimal image surface — only the `psql` client is installed, with no runtime besides the shell script. The sources are silent on why extensions are supported via `DB_EXTENSIONS` rather than schema migrations; it may exist to support modules that require PostgreSQL extensions (e.g., `uuid-ossp`, `pg_trgm`) at the database level before schema migrations run.

The rationale for the tool's overall shape is clear from the README framing ("can be utilized by all OpenG2P modules") but the sources do not document the decision to split this into its own repo versus a script embedded in, say, the deployment helm umbrella.

## State and lifecycle

The init script follows a fixed, linear lifecycle — no branching once the happy path is confirmed:

1. **Validate** — all required environment variables present; fail fast if any are missing
2. **Wait** — poll the PostgreSQL server with `psql` until it accepts connections
3. **Create database** — create `DB_NAME` if it does not exist
4. **Create user** — create `DB_USER` if it does not exist
5. **Grant** — grant all privileges on `DB_NAME` to `DB_USER`
6. **Extensions** — install any extensions listed in `DB_EXTENSIONS`
7. **Exit** — container exits with success code

State is entirely in the external PostgreSQL server; the container itself is stateless and ephemeral.

## Dependencies

**External:**
- PostgreSQL server — must be network-accessible from where the container runs; no version constraint is stated in the sources
- Alpine 3.18 base image
- `postgresql-client` (psql) — the only installed package

**Internal (OpenG2P):**
- No direct code dependencies on other OpenG2P modules; it is a leaf utility that other modules depend on, not the reverse

## Cross-layer flows

- Database bootstrap before module startup — every OpenG2P module that manages its own PostgreSQL database can use this job as an init step; no flow page exists yet

## Deployment shape

Two deployment modes, both one-shot:

- **Docker**: `docker run --rm --env-file .env postgres-initializer` — runs to completion and exits. Suitable for local setup or CI.
- **Kubernetes Job via Helm**: the bundled `postgres-initializer-chart` deploys a Job that runs the same container image. Helm `--set` flags override connection parameters. The Job is checked via `kubectl get job <release>-postgres-initializer`.

No persistent service, no replicas, no message broker, no object storage. The Helm chart's values surface mirrors the Docker env-var surface.

See `Dockerfile` for image build and `postgres-initializer-chart/values.yaml` (not included in the structural file set) for Kubernetes configuration.

## Where to read deeper

- `raw/repos/postgres-init/README.md` — full usage guide for both Docker and Helm modes
- `raw/repos/postgres-init/Dockerfile` — image definition; reveals `DB_EXTENSIONS` default
- `raw/repos/postgres-init/.env.example` — canonical env-var reference
