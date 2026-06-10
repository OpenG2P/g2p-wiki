---
title: Local Install — Staff Portal API (Audit Manager Integration)
type: source
slug: >-
  source-gitbook-platform-platform-services-audit-manager-integration-with-registry-local-install
sources:
  - >-
    gitbook/platform/platform-services/audit-manager/integration-with-registry/local-install.md
related: []
tags:
  - local-dev
  - staff-portal
  - audit-manager
  - registry
  - installation
  - macos
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: f302a9b614e96e30d340ea3c89bd61d1802c1c38b3d66966d1c2fc9cf208cdc1
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/audit-manager/integration-with-registry/local-install
---
## Origin

GitBook page at `platform/platform-services/audit-manager/integration-with-registry/local-install.md` — a developer-authored step-by-step guide for running `openg2p-registry-staff-portal-api` locally as a prerequisite for audit integration smoke testing.

## Summary

This guide walks through the full local setup of the Staff Portal API beyond what its upstream one-line README covers. It is structured in six phases: Python venv with a carefully ordered multi-repo install chain, a local Postgres container with required extensions enabled, port-forwarding of cluster Keycloak and IAM services, `.env` configuration, database migration, and endpoint verification. The guide explicitly scopes out MinIO, the master-data-service, and local Keycloak/IAM — three components not needed for the audit smoke test. Throughout, it calls out macOS/Apple Silicon-specific pitfalls (zsh glob expansion, `greenlet` missing transitively, `set -a` for `.env` loading). The most non-obvious install detail is that the farmer registry extension must be installed as a wheel (non-editable), not with `pip install -e`, because its hatchling source-rename trick — which re-exports the package under the generic name `openg2p_registry_extensions` — only fires during wheel builds.

## Key claims

- The install dependency graph is bottom-up: `openg2p-fastapi-common` → `openg2p-fastapi-auth` → `iam-core` → `openg2p-registry-core` → farmer extension → staff-portal-api.
- `openg2p-registry-farmer-extension` must be installed without `-e` (non-editable); editable install causes `ModuleNotFoundError: No module named 'openg2p_registry_extensions'` at migrate time because the hatchling source-rename (`src/openg2p_registry_farmer_extension` → `openg2p_registry_extensions`) only applies during wheel builds.
- Local Postgres requires `pg_trgm`, `unaccent`, and `uuid-ossp` extensions enabled on `registry_db` before migration; omitting `pg_trgm` causes `operator class "gin_trgm_ops" does not exist for access method "gin"`.
- Two databases must exist: `registry_db` (primary registry data) and `openg2p_gen2_master_data_db` (master data, seeded by a separate service not needed here).
- Cluster Keycloak and the IAM service (`/user-access/get_permissions_for_roles`) must be port-forwarded; they cannot be replaced with locally-run instances because the realm/client/role-permission mappings live on the cluster.
- Staff Portal API is a resource server — it validates incoming JWTs against Keycloak's public keys via OIDC discovery; `client_secret` is not required in `.env`.
- `greenlet` must be installed explicitly on Apple Silicon + Python 3.11; it is not reliably pulled in transitively from SQLAlchemy's async extras.
- The `master_data_db` can remain empty; endpoints depending on it fail gracefully while all other endpoints (registry-data, change-requests, registry-config) continue to work.
- MinIO env vars are required for the app to start but the MinIO service itself need not be running; document/template endpoints are the only ones that fail.

## Terminology introduced

- **farmer-extension source-rename trick** — a hatchling `[tool.hatch.build.targets.wheel.sources]` entry that remaps the physical package directory to the generic name `openg2p_registry_extensions` during wheel builds, allowing any concrete registry extension (farmer, family, NSR) to be referenced by a single generic module name.
- **openg2p_registry_extensions** — the generic Python module name under which all concrete registry extensions expose themselves after wheel installation.
- **`auth_provider_api_url`** — the env-var key pointing to the IAM service that resolves role mnemonics to permissions; used by staff-portal-api for authorization decisions.
- **audit smoke test** — the scoping term used in this guide for the minimal local setup needed to verify audit middleware integration, explicitly excluding MinIO-dependent document endpoints.

## Cross-references

- `openg2p-registry-staff-portal-api` — the primary service being installed.
- `openg2p-registry-gen2-core` / `openg2p-registry-core` — direct dependency in the install chain.
- `openg2p-registry-gen2-extensions` / `openg2p-registry-farmer-extension` — extension layer, installs under the generic `openg2p_registry_extensions` name.
- `openg2p-fastapi-common` and `openg2p-fastapi-auth` — shared FastAPI base libraries, installed first.
- `openg2p-iam-service` / `iam-core` — IAM integration library.
- Keycloak — OIDC token issuer; cluster instance port-forwarded, not run locally.
- IAM service — provides `/user-access/get_permissions_for_roles`; cluster instance port-forwarded.
- MinIO — object storage for document/template uploads; deliberately excluded from this setup.
- `master-data-service` — seeds `openg2p_gen2_master_data_db`; excluded from this setup.

## Notes for synthesis

- The hatchling source-rename pattern for farmer (and by analogy family/NSR) extensions is a significant non-obvious architectural constraint — any entity page for the registry extensions layer should document that concrete extensions must be distributed as wheels and cannot be developed with editable installs without workarounds.
- The guide is scoped to a specific smoke-test scenario (audit integration) and deliberately skips MinIO and master-data-service; synthesis passes should not generalise the "what we skipped" list as permanent omissions from the full production stack.
- The two-database layout (`registry_db` + `openg2p_gen2_master_data_db`) is treated as given, with no explanation of why master data lives in a separate database — this is a gap worth flagging for entity-level synthesis.
- Port-forward dependency on cluster services (Keycloak, IAM) means this local setup is not fully air-gapped; a developer without cluster access cannot use this guide as written.
