---
title: Local Install — Staff Portal API (Audit Manager Integration)
type: source
slug: >-
  source-gitbook-platform-platform-services-audit-manager-integration-with-registry-local-install
sources:
  - >-
    gitbook/platform/platform-services/audit-manager/integration-with-registry/local-install.md
related:
  - entity-iam-service
  - entity-openg2p-deployment
  - entity-openg2p-iam-service
tags:
  - local-dev
  - staff-portal-api
  - registry
  - audit
  - setup
  - macos
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: eb7cb6c50ad3e4c3081948eb58c8cb4a8fdf85b5202f38139d9c1645280a4602
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/audit-manager/integration-with-registry/local-install
---
## Origin

GitBook page at `gitbook/platform/platform-services/audit-manager/integration-with-registry/local-install.md` — a developer runbook for running `openg2p-registry-staff-portal-api` locally as part of audit manager integration work.

## Summary

This page is a step-by-step local developer setup guide for `openg2p-registry-staff-portal-api`, written because the upstream repo README is minimal. It covers a six-phase process: creating a Python 3.11 virtualenv and installing a chain of five dependent repos in order; standing up a local Postgres container with two databases and three required extensions; port-forwarding Keycloak and IAM services from a live cluster; configuring a `.env` file; running migrations and starting the server; and verifying the `/ping` and `/docs` endpoints. The guide explicitly excludes MinIO and `master-data-service` as out of scope for the audit smoke test. Several macOS/Apple Silicon quirks are documented, most notably that the `openg2p-registry-farmer-extension` must be installed as a wheel (not editable) due to a hatchling source-rename trick that only activates on wheel builds.

## Key claims

- The repo dependency install order is: `openg2p-fastapi-common` → `openg2p-fastapi-auth` → `iam-core` → `openg2p-registry-core` → `openg2p-registry-farmer-extension` → `openg2p-registry-staff-portal-api`.
- `openg2p-registry-farmer-extension` must be installed non-editable (`pip install <path>`, no `-e`) because its `pyproject.toml` uses a hatchling `sources` rename (`openg2p_registry_farmer_extension` → `openg2p_registry_extensions`) that only applies during wheel builds; editable install leaves the original directory name and causes `ModuleNotFoundError: No module named 'openg2p_registry_extensions'` at migrate time.
- Three Postgres extensions must be enabled on `registry_db` before running migrations: `pg_trgm`, `unaccent`, and `uuid-ossp`. Omitting `pg_trgm` causes the error `operator class "gin_trgm_ops" does not exist for access method "gin"`.
- The Staff Portal API requires two databases: `registry_db` (primary registry data) and `openg2p_gen2_master_data_db` (master/reference data seeded by a separate service).
- Two cluster services must be port-forwarded to the developer's machine: Keycloak (token issuer, typically port 8080) and the IAM service (role-permission resolution, typically port 9090).
- The API operates as a resource server only — it validates incoming JWTs against realm public keys via OIDC discovery. A `client_secret` is not required in `.env`.
- On macOS/zsh, `uvicorn[standard]` must be single-quoted to prevent glob expansion; `greenlet` must be installed explicitly as it is not reliably pulled in transitively from SQLAlchemy.
- The `set -a; source .env; set +a` pattern is required for loading `.env` in zsh when values contain shell-special characters; the common `export $(grep -v '^#' .env | xargs)` pattern breaks on values containing `&`.
- MinIO env vars in `.env` are placeholders; the server starts without a real MinIO instance; only document/template endpoints actually fail.
- The server runs on `http://localhost:8001`; health check is `GET /ping` (returns `pong`); Swagger UI is at `/docs`.

## Terminology introduced

- **farmer-extension source-rename trick** — the hatchling `[tool.hatch.build.targets.wheel.sources]` mapping that exposes any concrete registry extension under the generic module name `openg2p_registry_extensions`, enabling the core to import extensions without knowing the concrete extension type.
- **audit smoke test** — the scoped local-install goal: verifying the Staff Portal API boots and responds, as a prerequisite to adding AuditMiddleware; explicitly excludes document endpoints and master-data seeding.
- **`openg2p_gen2_master_data_db`** — the second database required by the Staff Portal API, seeded by `master-data-service` (not installed in this guide).

## Cross-references

- `openg2p-registry-staff-portal-api` — the primary service being installed.
- `openg2p-fastapi-common` and `openg2p-fastapi-auth` — shared FastAPI framework libraries that must be installed first.
- `iam-core` — IAM permission decorator library installed as a local dependency.
- `openg2p-registry-gen2-core` (`openg2p-registry-core`) — registry core library.
- `openg2p-registry-gen2-extensions` (`openg2p-registry-farmer-extension`) — concrete registry extension with the wheel-only rename.
- Keycloak — cluster identity provider, port-forwarded for token issuance and JWT key discovery.
- IAM service — cluster service exposing `/user-access/get_permissions_for_roles`, port-forwarded for role-permission resolution.
- MinIO — object storage for document endpoints; deliberately excluded from this install.
- `master-data-service` — seeds `openg2p_gen2_master_data_db`; deliberately excluded.
- AuditMiddleware — the integration artefact this local setup is a prerequisite for (covered in subsequent sub-pages per the guide).

## Notes for synthesis

- This page is scoped to a developer workflow, not production deployment — claims about ports, passwords (`password`), and placeholder credentials are intentional developer defaults, not production config.
- The guide references "upcoming sub-pages" for AuditMiddleware addition; those pages may not yet be ingested and would be the next logical source to synthesise.
- The hatchling source-rename pattern for `openg2p_registry_extensions` is a cross-cutting architectural decision that affects any concrete registry extension (farmer, family, NSR are mentioned); entity pages for those extension repos should note the non-editable install requirement.
- No contradiction with other known sources, but the install order and extension-rename mechanism are not documented in any other ingested source — this page is the sole authority on these constraints.
