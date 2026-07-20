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
  - docker
  - helm
  - kubernetes
  - utility
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: high
source_urls:
  - >-
    https://github.com/OpenG2P/postgres-init/blob/1205e7d68d0eeec3221c8cb80a432b09a127b821/README.md
  - >-
    https://github.com/OpenG2P/postgres-init/blob/1205e7d68d0eeec3221c8cb80a432b09a127b821/Dockerfile
  - >-
    https://github.com/OpenG2P/postgres-init/blob/1205e7d68d0eeec3221c8cb80a432b09a127b821/.env.example
---
## Purpose

`postgres-init` is a shared infrastructure utility that bootstraps a PostgreSQL database before any OpenG2P application module starts. It runs as a short-lived Docker container or Kubernetes Job: given connection credentials and a target DB/user name, it creates the database and user, grants full privileges, and exits. Because the script is idempotent, it can be re-run safely across environments and upgrades. Every OpenG2P module that needs its own PostgreSQL database is expected to invoke this initializer as a prerequisite step rather than bundling equivalent DB setup logic itself.

## Public surface

There is no HTTP surface. The entire interface is the container's environment variables — seven of them, split between the PostgreSQL superuser connection (`POSTGRES_HOST`, `POSTGRES_PORT`, `POSTGRES_USER`, `POSTGRES_PASSWORD`) and the new database/user pair (`DB_NAME`, `DB_USER`, `DB_PASSWORD`). An eighth variable, `DB_EXTENSIONS`, is baked into the Dockerfile default as an empty string and allows optional PostgreSQL extensions to be installed during init — this is not documented in the README and is therefore a non-obvious capability.

The Helm chart surface wraps the same variables under `postgresql.*` and `database.*` keys in `values.yaml`, deployed as a Kubernetes Job named `<release>-postgres-initializer`.

See `raw/repos/postgres-init/.env.example` for the canonical variable list.

## Data model

This repository owns no data model. It creates databases and users in an external PostgreSQL server but does not define any tables or schemas. There are no migrations.

## Rationale

Centralising DB initialisation in a shared utility avoids duplicating this logic across every OpenG2P module's startup code. The idempotent design (check-before-create) means deployments can re-run the job on upgrades without error. Using Alpine 3.18 with only the `psql` client keeps the image minimal — the container needs no application runtime, just the PostgreSQL client tools to execute `psql` commands against a remote host.

The choice of a Kubernetes Job (rather than an init-container or a migration hook inside the application) lets platform operators control DB provisioning separately from application rollout, which matters in environments where database permissions are managed by a separate team or automated by a separate pipeline.

## State and lifecycle

The container is stateless and run-to-completion. The `init-db.sh` execution sequence is:

1. Validate required environment variables are present.
2. Poll the target PostgreSQL host until it accepts connections.
3. Create the target database if it does not exist.
4. Create the target user if it does not exist.
5. Grant all privileges on the database to the user.
6. (If `DB_EXTENSIONS` is set) install requested extensions.
7. Exit 0.

The Helm chart deploys this as a Kubernetes Job with `--rm` semantics; the pod is cleaned up after successful completion. There is no ongoing lifecycle after exit.

## Dependencies

**External:**
- PostgreSQL server — must be running and network-accessible before the container starts; the script polls until reachable.
- Docker (for direct container use) or Kubernetes + Helm 3 (for cluster deployment).

**Internal OpenG2P:** None — this is a leaf utility with no dependency on other OpenG2P services. All OpenG2P modules that provision their own databases depend on it indirectly.

## Cross-layer flows

- PostgreSQL database provisioning during OpenG2P module deployment — no flow page exists yet.

## Deployment shape

Single ephemeral container, no persistent state, no sidecar. Config surface is exactly 7–8 environment variables. Deployed either as:

- `docker run --rm --env-file .env postgres-initializer` (direct use)
- Kubernetes Job via the bundled Helm chart (`postgres-initializer-chart/`)

The container exits after the init script completes; it does not stay running. See `Dockerfile` for the image build and `postgres-initializer-chart/values.yaml` (referenced in README, not captured in structural files) for the Helm config surface.

## Where to read deeper

- `raw/repos/postgres-init/README.md` — usage instructions for Docker and Helm paths
- `raw/repos/postgres-init/Dockerfile` — image definition; note `ENV DB_EXTENSIONS=""` for extension support
- `raw/repos/postgres-init/.env.example` — canonical environment variable reference
