---
title: Local Install — Staff Portal API (Audit-Registry Integration)
type: source
slug: >-
  source-gitbook-platform-platform-services-audit-manager-integration-with-registry-local-install
sources:
  - >-
    gitbook/platform/platform-services/audit-manager/integration-with-registry/local-install.md
related: []
tags:
  - audit-manager
  - staff-portal
  - local-dev
  - registry
  - setup-guide
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 190df809f3065ea5a3aa703663770b1fb5a1c7f6005453ee8e431c1c7a9f790a
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/audit-manager/integration-with-registry/local-install
---
## Origin

GitBook page at `gitbook/platform/platform-services/audit-manager/integration-with-registry/local-install.md`, scoped to the Audit Manager → Integration with Registry section of the platform-services documentation.

## Summary

This page is a practitioner-authored local-setup guide for running `openg2p-registry-staff-portal-api` on a developer laptop, filling gaps left by the upstream repo's minimal README. It documents a six-phase setup process: Python venv + repo chain installation, local Postgres with required extensions, kubectl port-forwarding of cluster Keycloak and IAM services, `.env` configuration, database migration, and smoke-test verification. The guide explicitly scopes itself to the audit integration smoke test and excludes S3, the master-data service, and local Keycloak/IAM installations. It includes macOS / Apple Silicon–specific workarounds and a detailed troubleshooting table covering the most common failure modes.

## Key claims

- The dependency install order is bottom-up: `openg2p-fastapi-common` → `openg2p-fastapi-auth` → `iam-core` → `openg2p-registry-core` → `openg2p-registry-farmer-extension` → `openg2p-registry-staff-portal-api`.
- `openg2p-registry-farmer-extension` must be installed **without** `-e` (non-editable) because its `pyproject.toml` uses a hatchling source-rename trick (`src/openg2p_registry_farmer_extension` → `openg2p_registry_extensions`) that only activates in wheel builds, not editable installs; installing editable causes `ModuleNotFoundError: No module named 'openg2p_registry_extensions'` at migrate time.
- Two Postgres databases are required locally: `registry_db` and `openg2p_gen2_master_data_db`.
- Three Postgres extensions must be enabled on `registry_db` before migration: `pg_trgm` (required for a GIN trigram index on intake form sections), `unaccent`, and `uuid-ossp`; skipping `pg_trgm` produces the error `operator class "gin_trgm_ops" does not exist for access method "gin"`.
- Two cluster services must be port-forwarded: Keycloak (token issuer, typically `commons-keycloak`) and the IAM service (exposes `/user-access/get_permissions_for_roles`).
- The Staff Portal API acts as a **resource server** — it only validates incoming JWTs against the realm's public keys via the OIDC discovery URL; `client_secret` is not needed in `.env`.
- Pydantic-settings reads `.env` from the current working directory automatically; the `export $(grep -v '^#' .env | xargs)` pattern is broken for `.env` files containing shell-special characters (`&`, `=`, `!`, `#`) — use `set -a; source .env; set +a` instead.
- `gunicorn`, `uvicorn[standard]`, and `greenlet` must be installed explicitly; `greenlet` is a missing transitive dependency from SQLAlchemy's async extra on Apple Silicon + Python 3.11.
- zsh treats `[...]` in pip install specs as a glob; specs with extras must be single-quoted or `noglob pip` aliased.
- The `master_data_db` can remain empty for the audit smoke test — endpoints that depend on it fail gracefully while all other endpoints (register-data, change-requests, registry-config) work.
- The service starts on `http://localhost:8001`; `/ping` returns `pong` and Swagger UI is at `/docs`.

## Terminology introduced

- **farmer-extension source-rename trick** — a hatchling `[tool.hatch.build.targets.wheel.sources]` entry that renames the farmer extension's package directory to the generic `openg2p_registry_extensions` name during wheel build, allowing concrete extension types to be swapped while keeping import paths stable.
- **audit integration smoke test** — the specific testing scope this guide targets: verifying the Staff Portal API runs and is reachable, without full infrastructure (S3, master-data-service, local Keycloak/IAM).
- **resource server** — the guide's characterisation of the Staff Portal API's auth posture: it validates JWTs but does not issue them, so it needs the OIDC discovery URL but not the client secret.
- **`auth_provider_api_url`** — the env-var name for the IAM service endpoint that returns role-to-permission mappings (`/user-access/get_permissions_for_roles`).

## Cross-references

- `openg2p-registry-staff-portal-api` — the service being installed.
- `openg2p-fastapi-common` / `openg2p-fastapi-auth` — base framework packages that must be installed first.
- `iam-service` / `iam-core` — IAM package installed as part of the dependency chain; cluster service also port-forwarded.
- `openg2p-registry-gen2-core` / `openg2p-registry-core` — registry core package.
- `openg2p-registry-gen2-extensions` / `openg2p-registry-farmer-extension` — registry farmer extension (concrete registry type).
- `openg2p-registry-gen2-apis` — parent repo containing the Staff Portal API.
- Keycloak (`commons-keycloak`) — cluster identity provider, port-forwarded for local dev.
- `master-data-service` — explicitly out of scope; seeds `openg2p_gen2_master_data_db`.
- Audit Manager — the broader platform feature this local-install guide serves (parent section in GitBook).

## Notes for synthesis

- The guide sits under the Audit Manager section of the docs, but its content is a general Staff Portal API local-setup procedure — it is scoped to audit smoke testing but most of the material applies to any local Staff Portal API development. Future synthesis of an entity page for `openg2p-registry-staff-portal-api` or for the Audit Manager should note this dual applicability.
- The `openg2p_registry_extensions` generic-name pattern (allowing farmer / family / NSR extensions to be swapped) is a non-obvious architectural choice not documented elsewhere in this source; it warrants a note in any entity page covering the registry extension model.
- The guide implies that `master-data-service` is a separate service with its own deployment footprint, but provides no further detail on what it seeds or which endpoints require it — a gap for the entity page covering master data.
- Python 3.12 compatibility is explicitly noted as untested; this may become stale quickly and should not be asserted as a permanent constraint in any entity page.
