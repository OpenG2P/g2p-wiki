---
title: SPAR Mapper Partner API — Developer Install
type: source
slug: source-gitbook-spar-development-developer-install-spar-mapper-api
sources:
  - gitbook/spar/development/developer-install/spar-mapper-api.md
related:
  - entity-spar
tags:
  - spar
  - mapper
  - developer-install
  - fastapi
  - g2p-connect
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: high
source_hash: 3844074c84074bdeaa92c38ecb7242a6ef85e01ff027de78118b22a6230ff364
source_urls:
  - >-
    https://docs.openg2p.org/latest/spar/development/developer-install/spar-mapper-api
---
## Origin

GitBook page at `gitbook/spar/development/developer-install/spar-mapper-api.md` in the OpenG2P documentation repo, covering local development setup for the SPAR Mapper Partner API.

## Summary

The SPAR Mapper Partner API is a FastAPI service that implements the G2P Connect Mapper specification, enabling link, resolve, update, and unlink operations between a beneficiary's national ID and a Financial Address (mobile wallet or bank account). It lives in a monorepo (`spar`) as one of four Python packages under `core/`, with a strict installation dependency chain: `openg2p-fastapi-common` → `openg2p-spar-models` → `openg2p-spar-mapper-core` → `openg2p-spar-mapper-partner-api`. All endpoints require a signed JWT from a trusted issuer (e.g., Keycloak) and, when `JWT_AUTH_ENABLED=true`, also verify a per-request JWS signature using public keys fetched from the Partner Manager service. The service manages its own PostgreSQL schema via an in-app `python main.py migrate` command, and can run as a bare uvicorn/gunicorn process or as a Docker container that auto-migrates on startup.

## Key claims

- The API implements exactly four mapper operations: `link`, `resolve`, `update`, `unlink` — all as `POST` endpoints under the `/mapper` prefix, conforming to the G2P Connect Mapper API specification.
- The monorepo contains four packages: `openg2p-spar-models` (SQLAlchemy models + Pydantic schemas), `openg2p-spar-mapper-core` (business logic), `openg2p-spar-mapper-partner-api` (FastAPI app), and `openg2p-spar-bene-portal-api` (separate beneficiary portal service).
- `openg2p-fastapi-partner-auth` is a required runtime dependency for JWT/JWS validation but is **not** declared in `pyproject.toml`; it must be installed manually from GitHub.
- Configuration uses the `SPAR_MAPPER_PARTNER_API_` prefix; all variables can be set via environment or a `.env` file in the working directory.
- Partner signature verification backend defaults to `partner-mgmt`, which fetches partner public keys from the Partner Manager service at `GET {PARTNER_MGMT_API_URL}/keys/PARTNER_<MNEMONIC>`; `local` is noted as a legacy option.
- Schema migrations are self-contained (`python main.py migrate`) and create (or update) the `id_fa_mapping` and `strategy` tables.
- Integration tests require a live PostgreSQL instance; there is no mock-database option.
- The Docker build context must be the repo root (not the api subdirectory) because the Dockerfile copies multiple packages; the external `FASTAPI_COMMON_REF` build arg defaults to `v1.1.5`.
- The container runs `python main.py migrate` automatically on startup before launching gunicorn with 4 workers (vs. 1 in local dev mode).
- `JWT_AUTH_ENABLED` defaults to `false`; production deployments must set it to `true` to enforce partner JWS signature verification.

## Terminology introduced

- **SPAR** — Social Protection Account Registry; the umbrella system this API belongs to.
- **Financial Address (FA)** — the payment destination linked to a beneficiary ID; expressed as a URI (e.g., `wallet://provider/account123`).
- **Mapper** — the G2P Connect component that holds ID-to-FA mappings and answers resolution queries.
- **G2P Connect Mapper API** — the open specification that defines the link/resolve/update/unlink contract.
- **Partner Manager** — an external OpenG2P service that holds partner public keys; SPAR fetches them for JWS verification, never stores them locally.
- **`openg2p-fastapi-common`** — shared FastAPI base library (auth, partner-auth, common utilities) maintained separately from SPAR; pinned to a git ref (e.g., `v1.1.5`) at build time.
- **`FASTAPI_COMMON_REF`** — Docker build arg used to pin the external common library version.
- **`strategy`** — a database table (alongside `id_fa_mapping`) created by the in-app migration; its domain meaning is not fully explained in this source.

## Cross-references

- SPAR (Social Protection Account Registry) — parent system containing this service and the Beneficiary Portal API.
- Partner Manager — external OpenG2P service supplying partner public keys for JWS signature verification.
- Keycloak — referenced as the expected JWT issuer for bearer-token authentication.
- G2P Connect Mapper API specification — external protocol spec governing all four endpoints.
- `openg2p-fastapi-common` (GitHub: `openg2p/openg2p-fastapi-common`) — upstream shared library dependency.

## Notes for synthesis

- The purpose of the `strategy` table created during migration is not explained; entity synthesis should look for its definition in the SQLAlchemy models (`core/models/`).
- The source does not describe what happens when a resolve request finds no mapping — error shape and status code are unstated; worth flagging as a gap for the entity page.
- The `local` crypto backend is labeled a "legacy option" but not elaborated; it may represent a dead code path worth noting.
- This source is developer-install documentation only; it does not describe production Helm/k8s deployment, which likely lives in a separate gitbook or helm-charts source.
- The `openg2p-spar-bene-portal-api` package is mentioned in the architecture table but is otherwise out of scope for this document — it may warrant its own source page when its developer-install guide is ingested.
