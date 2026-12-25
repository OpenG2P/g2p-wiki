---
title: OpenG2P Developer Setup
type: entity
slug: entity-openg2p-developer
commit_sha: 087b35094c8ee0bcf1f95fae57d2bec2dd77386b
sources:
  - raw/repos/openg2p-developer/README.md
  - raw/repos/openg2p-developer/.env.example
  - raw/repos/openg2p-developer/docs/extension-stack-setup.md
  - raw/repos/openg2p-developer/docs/extension-stack-runbook.md
  - raw/repos/openg2p-developer/docs/adding-a-register-or-field.md
  - raw/repos/openg2p-developer/docs/vsss-pbms-connect.md
related: []
tags:
  - developer-tooling
  - local-dev
  - orchestration
  - docker
  - makefile
  - devex
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/openg2p-developer/blob/087b35094c8ee0bcf1f95fae57d2bec2dd77386b/README.md
  - >-
    https://github.com/OpenG2P/openg2p-developer/blob/087b35094c8ee0bcf1f95fae57d2bec2dd77386b/.env.example
  - >-
    https://github.com/OpenG2P/openg2p-developer/blob/087b35094c8ee0bcf1f95fae57d2bec2dd77386b/docs/extension-stack-setup.md
  - >-
    https://github.com/OpenG2P/openg2p-developer/blob/087b35094c8ee0bcf1f95fae57d2bec2dd77386b/docs/extension-stack-runbook.md
  - >-
    https://github.com/OpenG2P/openg2p-developer/blob/087b35094c8ee0bcf1f95fae57d2bec2dd77386b/docs/adding-a-register-or-field.md
  - >-
    https://github.com/OpenG2P/openg2p-developer/blob/087b35094c8ee0bcf1f95fae57d2bec2dd77386b/docs/vsss-pbms-connect.md
input_hash: e8fe4cb214d0fcf671ca18499961f61af89cdadbb2e68c94060e5191ddd51433
---
## Purpose

`openg2p-developer` is the local developer bootstrap repo for the OpenG2P platform. It is not a deployable service — it is the orchestration layer a developer clones once to bring up any combination of the OpenG2P stack on their own machine. It manages shared Docker infrastructure (Postgres, Redis, MinIO, Keycloak) and coordinates launching the registry platform, PBMS, and connector as either native Python processes or Docker images. A single `EXT=<token>` environment variable selects which extension variant (Farmer, NSR, VSSS, or any custom product) the scripts configure; the same Makefile targets work unchanged across all variants.

## Public surface

This repo exposes no API or network surface of its own. Its interface is a Makefile. Targets fall into four groups:

- **Extension stack targets** — `ext-up`, `ext-registry-up`, `ext-connector-up`, `ext-pbms-up`, `ext-verify`, `ext-down` and their `PIECES=` subsets. These are the primary targets for day-to-day work. Each is idempotent: a healthy piece is left alone, a missing piece is started, `FORCE_RECREATE=1` overrides.
- **Docker quick-start targets** — `docker-farmer-up`, `docker-vsss-up`, `docker-nsr-up`, `vsss-pbms-connector-up` and matching teardown variants. Used for pre-built image stacks where native checkout is not needed.
- **Infra / utility targets** — `infra-up`, `sync-images`, `clone`, `setup`, `extension-package`, `start-pbms-bg-tasks`. Setup and maintenance.
- **Migration targets** — `vsss-registry-migrate` and analogues: apply Alembic migrations for a specific extension's registry DB.

`make help` is the authoritative target list.

## Data model

This repo owns no data model. Configuration state lives in two places:

- **`.env`** (developer-local, copied from `.env.example`) — the primary config surface: port assignments, workspace paths, Git ref pins, feature flags, registry variant, PBMS connector mode. `.env.example` is the canonical reference; it is extensively commented. Full surface: [`raw/repos/openg2p-developer/.env.example`](https://github.com/OpenG2P/openg2p-developer/blob/main/.env.example).
- **`generated/`** (gitignored, machine-generated) — derived configs written by scripts at bring-up time. The most important are `generated/pbms/celery-workers.env`, `generated/pbms/staff-portal-api.env`, and `generated/pbms/celery-beat.env`, which carry `REGISTRY_ADAPTERS_<REGISTER>_CONNECTOR` and `REGISTRY_ADAPTERS_<REGISTER>_CONNECTION_STRING` derived from `.env` values. These are what PBMS Celery actually reads; they must be regenerated whenever registry connection details change.

## Rationale

**Three-piece independent architecture** (Registry/SR, Connector, PBMS): each piece has distinct dependencies and is useful without the others. `ext-verify` checks only the pieces that are running and reports `SKIP` for missing ones rather than failing. This means partial stacks are first-class — a developer working only on the connector does not need PBMS up.

**Idempotent scripts**: every `ext-*-up` script checks its prerequisites before acting. A piece that is already healthy is a no-op. The check for PBMS is notably deep — it verifies that `g2p_pbms`, `base`, `queue_job`, and `g2p_registry_addon` are `installed` in `ir_module_module`, not merely that Odoo responds on its port. Odoo starts cleanly with no apps installed, which is the most common failure mode.

**`EXT=<token>` convention**: the token drives variant selection across all scripts without forking the Makefile. Each product ships a `.openg2p-extension.yaml` manifest declaring its port assignments, database names, `pbms_register` default, and other variant-specific values. Absent a manifest, the token falls back to naming conventions (`farmer`, `nsr`, `vsss`). This means adding a new extension product does not require modifying the developer repo.

**`db` vs `dci` PBMS connector mode**: PBMS can read the registry either by querying its Postgres directly (`PBMS_REGISTRY_CONNECTOR=db`) or by calling the partner API's DCI search endpoint (`dci`). The `db` mode is simpler and the default for local development; the `dci` mode exercises the production integration path. The env variable is per-workspace and does not affect the registry itself.

**`linux/amd64` platform pin**: all OpenG2P registry platform images are published only for `linux/amd64`. On Apple Silicon, Docker defaults to `linux/arm64`, fails to find a manifest, and reports a misleading "missing tag" error. The pin in `.env.example` (`DOCKER_DEFAULT_PLATFORM=linux/amd64`) enables Rosetta emulation and is harmless on Intel hosts.

**Dead `BG_TASK_CELERY_WORKERS_DB_*_SR` variables**: a historical note documented in `extension-stack-setup.md` — older PBMS env templates emitted these variables but no code ever read them. If a stack shows zero PBMS beneficiaries from a populated SR, the first check is whether the `REGISTRY_ADAPTERS_<REGISTER>_*` variables are present in the generated env files.

## State and lifecycle

Not applicable. This repo has no service lifecycle of its own. The processes it launches carry their own state (Postgres, Celery beat schedules); those belong to the respective service repos.

## Dependencies

**Internal OpenG2P repos launched by this tooling** (checked out into `OPENG2P_WORKSPACE`, default `../openg2p-workspace`):
- `registry-platform` — staff API, partner API, Celery, staff UI (all extensions share the same platform code)
- `iam-service`, `awe` (Approval Workflow Engine), `master-data-service`
- `farmer-registry`, `national-social-registry` — extension repos with metadata and migrations
- `pbms`, `pbms-connectors` — PBMS Odoo modules and registry adapters
- `openg2p-connector` — the connector service (registry-connector repo)
- `g2p-bridge`, `spar` — payments bridge and beneficiary address resolution
- `openg2p-data` — sample data and country packs (e.g. `XKM` Kamuntu demo pack)
- `odoo17` — Odoo 17.0 source, shallow clone, required for PBMS native mode

**External infrastructure** (Docker Compose, started by `infra-up`):
- Postgres (default port 5433 to avoid conflicts with local 5432)
- Redis (default 6379, or 6380 if 6379 is occupied)
- MinIO (9000 / 9001)
- Keycloak (8080)

**Runtime**: Python 3 for orchestration scripts; Bash for Makefile and lib scripts; Docker and Docker Compose for infra and Docker-mode app images.

## Cross-layer flows

- ODK inbound data to registry via connector — the `ext-odk-pipeline` target creates a sample pipeline wired through the mock ODK Central (`scripts/lib/odk_mock_central.py`) to the registry partner API (`POST /partner/ingest_data`). No flow page exists yet.
- SR ↔ PBMS beneficiary list build — PBMS Celery reads `g2p_register_<register>` via the `db` or `dci` connector, builds an enrolment list, and stores it in PBMS. No flow page exists yet.

## Deployment shape

This repo runs only on a developer's local machine. There is no Helm chart, Dockerfile, or production deployment for this repo itself. All processes — native Python venvs for registry/connector/PBMS, Docker Compose services for infra — run on `localhost`. Generated configs, PID files, and process logs land under `generated/run/` (gitignored). The repo is designed to coexist with existing local Postgres or Redis instances by using non-default ports (5433, 6379/6380).

A `make sync-images` pre-pull step pulls all referenced Docker images from `registry.gitlab.com` before bringing up the stack, since images are AMD64-only and large; this avoids timeouts during first bring-up.

## Where to read deeper

- [`raw/repos/openg2p-developer/.env.example`](https://github.com/OpenG2P/openg2p-developer/blob/main/.env.example) — complete config surface with inline explanations for every variable, including historical notes on dead variables and platform quirks.
- [`raw/repos/openg2p-developer/docs/extension-stack-runbook.md`](https://github.com/OpenG2P/openg2p-developer/blob/main/docs/extension-stack-runbook.md) — per-piece bring-up sequences, flags, health check URLs, restart recipes, and the full `EXT=` variant table.
- [`raw/repos/openg2p-developer/docs/adding-a-register-or-field.md`](https://github.com/OpenG2P/openg2p-developer/blob/main/docs/adding-a-register-or-field.md) — the authoritative guide to the code-vs-UI boundary: what must be in extension code (ORM model, Alembic migration, seed SQL) vs what can be done in the Staff Portal UI alone. Critical for understanding why the developer setup includes SQL seeding steps.
- [`raw/repos/openg2p-developer/docs/extension-stack-setup.md`](https://github.com/OpenG2P/openg2p-developer/blob/main/docs/extension-stack-setup.md) — three-piece architecture overview and the `SR ↔ PBMS` wiring explanation, including the two connector kinds.
- [`raw/repos/openg2p-developer/docs/vsss-pbms-connect.md`](https://github.com/OpenG2P/openg2p-developer/blob/main/docs/vsss-pbms-connect.md) — step-by-step VSSS-to-PBMS wiring, including the diagnostic table for empty beneficiary lists.
