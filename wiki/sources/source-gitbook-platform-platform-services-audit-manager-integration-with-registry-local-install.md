---
title: Local Install — Staff Portal API (Audit Manager Integration)
type: source
slug: >-
  source-gitbook-platform-platform-services-audit-manager-integration-with-registry-local-install
sources:
  - >-
    gitbook/platform/platform-services/audit-manager/integration-with-registry/local-install.md
related:
  - entity-openg2p-registry-gen2-core
tags:
  - local-dev
  - staff-portal
  - audit-manager
  - registry
  - setup-guide
  - keycloak
  - iam
created: 2026-05-07T00:00:00.000Z
updated: 2026-05-07T00:00:00.000Z
confidence: high
source_hash: f302a9b614e96e30d340ea3c89bd61d1802c1c38b3d66966d1c2fc9cf208cdc1
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/audit-manager/integration-with-registry/local-install
---
## Origin

GitBook page at `gitbook/platform/platform-services/audit-manager/integration-with-registry/local-install.md` — a developer runbook for running `openg2p-registry-staff-portal-api` locally as a prerequisite for the audit integration smoke test.

## Summary

This source is a detailed step-by-step local setup guide for the Staff Portal API, explicitly filling gaps left by the upstream repo's one-line README. It covers a six-phase install process: Python venv setup with a specific dependency install order, a local Postgres container with required extensions, port-forwarding cluster Keycloak and IAM services, `.env` configuration, database migration, and server startup verification. The guide is scoped to the audit integration smoke test — MinIO, master-data-service, and local Keycloak/IAM are deliberately excluded. It calls out several non-obvious failure modes specific to macOS/Apple Silicon (zsh glob expansion, greenlet missing, farmer-extension editable-install breakage).

## Key claims

- The dependency install order is load-bearing: `openg2p-fastapi-common` → `openg2p-fastapi-auth` → `iam-core` → `openg2p-registry-core` → farmer-extension → `openg2p-registry-staff-portal-api`.
- `openg2p-registry-farmer-extension` must be installed **non-editable** (`pip install <path>`, not `-e`) because its `pyproject.toml` uses a hatchling source-rename trick (`openg2p_registry_farmer_extension` → `openg2p_registry_extensions`) that only activates during a wheel build, not in editable mode.
- Two Postgres databases are required: `registry_db` and `openg2p_gen2_master_data_db`.
- Three Postgres extensions must be enabled on `registry_db` before migration: `pg_trgm`, `unaccent`, `uuid-ossp`. Skipping `pg_trgm` causes migration failure with `gin_trgm_ops` does not exist.
- The Staff Portal API is a resource server only — it validates incoming JWTs against the realm's public keys via OIDC discovery; `client_secret` is not needed in `.env`.
- `greenlet` is not reliably pulled in transitively from SQLAlchemy's async extra on Apple Silicon + Python 3.11 and must be installed explicitly.
- On zsh, `uvicorn[standard]` must be quoted to prevent glob expansion.
- The `export $(grep -v '^#' .env | xargs)` pattern breaks on `.env` values containing `&`, `=`, `!`, `#`; `set -a; source .env; set +a` is the correct alternative.
- The IAM service returns 404 on its root path; this is normal — liveness should be verified against a real endpoint such as `POST /user-access/get_permissions_for_roles`.
- `master_data_db` can remain empty for the audit smoke test; endpoints that touch it fail gracefully while other endpoints work.

## Terminology introduced

- **farmer-extension source-rename trick** — hatchling `[tool.hatch.build.targets.wheel.sources]` config that remaps `openg2p_registry_farmer_extension` to the generic `openg2p_registry_extensions` namespace during wheel build only.
- **audit integration smoke test** — the specific scope this local install targets; document/template endpoints and master-data-service are explicitly out of scope.
- **resource server** — the role the Staff Portal API plays in the OAuth2 model: it validates tokens but does not issue them.

## Cross-references

- `openg2p-registry-staff-portal-api` — the primary service being installed.
- `openg2p-registry-gen2-core` / `openg2p-registry-core` — core registry library dependency.
- `openg2p-registry-gen2-extensions` / `openg2p-registry-farmer-extension` — registry extension with the source-rename quirk.
- `openg2p-fastapi-common` and `openg2p-fastapi-auth` — shared FastAPI base libraries.
- `openg2p-iam-service` / `iam-core` — IAM library and service providing role-to-permission mappings via `/user-access/get_permissions_for_roles`.
- Keycloak — OIDC token issuer; used from the cluster via port-forward.
- MinIO — object storage for document/template endpoints; explicitly excluded from this guide.
- `master-data-service` — seeds `openg2p_gen2_master_data_db`; also excluded from scope.
- Audit Manager — the broader feature this local install supports (referenced in the page path).

## Notes for synthesis

- This page exists entirely because the upstream repo README is insufficient — the entity page for `openg2p-registry-staff-portal-api` should note that local setup requires a chain of sibling repos and cluster dependencies.
- The farmer-extension editable-install breakage is a non-obvious footgun that any entity page covering the registry extension model should flag.
- The `openg2p_registry_extensions` generic namespace pattern (used by farmer-, family-, NSR-extensions) is an architectural detail worth capturing in a concept or entity page covering the registry extension system.
- The guide references "upcoming sub-pages" for AuditMiddleware integration, suggesting this is one of a series — the full audit integration guide may not yet be ingested.
