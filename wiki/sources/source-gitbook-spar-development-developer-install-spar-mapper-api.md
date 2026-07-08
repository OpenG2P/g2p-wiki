---
title: SPAR Mapper Partner API — Developer Install Guide
type: source
slug: source-gitbook-spar-development-developer-install-spar-mapper-api
sources:
  - gitbook/spar/development/developer-install/spar-mapper-api.md
related:
  - entity-spar
tags:
  - spar
  - mapper
  - developer-setup
  - g2p-connect
  - fastapi
  - postgresql
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 8480f86917fb23a5fb53ede290bef17224c0c13b1481374e6f7518e3e4c6a4bf
source_urls:
  - >-
    https://docs.openg2p.org/latest/spar/development/developer-install/spar-mapper-api
---
## Origin

GitBook page at `gitbook/spar/development/developer-install/spar-mapper-api.md` in the OpenG2P documentation repo — a developer setup guide for the SPAR Mapper Partner API.

## Summary

The SPAR Mapper Partner API is a FastAPI service that implements the G2P Connect Mapper specification, enabling beneficiary ID–to–Financial Address (ID–FA) linking, resolution, updating, and unlinking. The service lives in the `spar` monorepo alongside three sibling Python packages (`openg2p-spar-models`, `openg2p-spar-mapper-core`, `openg2p-spar-bene-portal-api`), which must be installed in dependency order. All four mapper endpoints (`/mapper/link`, `/mapper/resolve`, `/mapper/update`, `/mapper/unlink`) require a signed JWT validated against a configured Keycloak issuer. The application uses PostgreSQL as its backing store and manages its own schema via an in-app `python main.py migrate` command that creates the `id_fa_mapping` and `strategy` tables. Partner request signatures are verified against keys fetched from a Partner Manager service (the preferred backend), not locally held keys — SPAR verifies but never signs.

## Key claims

- SPAR Mapper Partner API is a FastAPI service implementing the G2P Connect Mapper specification.
- The `spar` repo is a monorepo with four Python packages under `core/`: `openg2p-spar-models`, `openg2p-spar-mapper-core`, `openg2p-spar-mapper-partner-api`, and `openg2p-spar-bene-portal-api`.
- The dependency chain is: `openg2p-fastapi-common` → `openg2p-spar-models` → `openg2p-spar-mapper-core` → `openg2p-spar-mapper-partner-api`; packages must be installed in this order.
- `openg2p-fastapi-partner-auth` is a required runtime dependency for JWT validation but is not declared in `pyproject.toml` and must be installed explicitly.
- All mapper endpoints require a signed JWT (`Authorization: Bearer`) from a configured Keycloak issuer.
- Partner JWS signature verification uses `CRYPTO_BACKEND=partner-mgmt` by default, fetching public keys from Partner Manager via `GET {url}/keys/PARTNER_<MNEMONIC>`; `local` and `keymanager` backends are described as legacy.
- The application manages its own database schema via `python main.py migrate`, which creates/updates the `id_fa_mapping` and `strategy` tables.
- All config is read from environment variables prefixed `SPAR_MAPPER_PARTNER_API_`; a `.env` file in the working directory is also supported.
- The Docker build context must be the repo root (not the API subdirectory) because the Dockerfile copies multiple packages.
- The container runs `python main.py migrate` automatically on startup before launching gunicorn.
- Integration tests require a live PostgreSQL instance; no mock database is used.
- Tested with Python 3.11 and PostgreSQL 15 in CI.
- The external `openg2p-fastapi-common` library is pinned to `v1.1.5` in the Dockerfile reference.

## Terminology introduced

- **SPAR** — Social Protection Account Registry; the system that maps beneficiary IDs to Financial Addresses.
- **Financial Address (FA)** — the destination payment identifier linked to a beneficiary ID (e.g., mobile wallet URI, bank account number).
- **ID–FA mapping** — the core data object SPAR manages: a relationship between a beneficiary's identification number and their Financial Address.
- **G2P Connect Mapper specification** — the interoperability protocol that defines the link/resolve/update/unlink API shape; SPAR implements this specification.
- **Partner Manager** — an external OpenG2P service that holds partner public keys; SPAR fetches keys from it at `GET {url}/keys/PARTNER_<MNEMONIC>` to verify inbound JWS signatures.
- **`openg2p-fastapi-common`** — an external shared library providing FastAPI base classes, auth helpers, and partner-auth middleware used across OpenG2P services.
- **`openg2p-fastapi-partner-auth`** — a sub-package of `openg2p-fastapi-common` that handles partner JWS signature verification; must be installed explicitly.
- **`CRYPTO_BACKEND`** — config switch controlling which key-fetch mechanism SPAR uses for partner signature verification (`partner-mgmt`, `local`, or `keymanager`).
- **`strategy`** — a database table managed by SPAR migrations, alongside `id_fa_mapping`; purpose not fully explained in this source.

## Cross-references

- SPAR (Social Protection Account Registry) — the parent system this API belongs to.
- G2P Connect — the interoperability standard whose Mapper specification this API implements.
- Keycloak — the JWT issuer used for authenticating API callers.
- Partner Manager (`openg2p-commons` / `commons-services-pm-partner-api`) — the service from which SPAR fetches partner public keys for JWS verification.
- `openg2p-fastapi-common` — shared FastAPI library hosted under `github.com/openg2p/openg2p-fastapi-common`.

## Notes for synthesis

- The `strategy` table is created by migrations but its domain purpose (what a "strategy" is in the FA mapping context) is not explained in this source; entity synthesis should look for it in the mapper-core package.
- The source notes `local` and `keymanager` as legacy crypto backends without deprecation dates or migration guidance — worth flagging in entity page rationale.
- `openg2p-fastapi-partner-auth` being a runtime dependency not declared in `pyproject.toml` is a packaging gap that may cause silent failures for developers who follow only the standard install path; the entity page should call this out as a known sharp edge.
- The guide does not explain the G2P Connect Mapper wire format beyond a single `link` curl example; the full message envelope schema lives in the G2P Connect specification, not in this source.
