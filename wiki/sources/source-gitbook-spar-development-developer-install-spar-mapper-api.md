---
title: SPAR Mapper Partner API — Developer Install Guide
type: source
slug: source-gitbook-spar-development-developer-install-spar-mapper-api
sources:
  - gitbook/spar/development/developer-install/spar-mapper-api.md
related: []
tags:
  - spar
  - mapper
  - developer-install
  - fastapi
  - g2p-connect
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: 5ef2c5c17e93393da8b4946e08fc4acfbf4e4a43f4e8bbc8afec31eb0880cd51
source_urls:
  - >-
    https://docs.openg2p.org/latest/spar/development/developer-install/spar-mapper-api
---
## Origin

GitBook page at `gitbook/spar/development/developer-install/spar-mapper-api.md` — the official local development setup guide for the SPAR Mapper Partner API.

## Summary

The SPAR Mapper Partner API is a FastAPI service that implements the G2P Connect Mapper specification, enabling beneficiary ID-to-Financial Address (ID–FA) linking, resolution, update, and unlinking. The service lives in a monorepo (`spar/`) as one of four Python packages under `core/`, with a strict install-order dependency chain from `openg2p-fastapi-common` through `openg2p-spar-models` and `openg2p-spar-mapper-core` to the API package itself. All endpoints require a signed JWT from a trusted issuer (e.g., Keycloak) and optionally verify a detached JWS partner signature using keys fetched from a Partner Manager service. The application manages its own PostgreSQL schema via an in-app `python main.py migrate` command, and the Docker entrypoint runs migrations automatically before starting gunicorn.

## Key claims

- SPAR stands for Social Protection Account Registry; the Mapper Partner API implements the G2P Connect Mapper specification.
- The four core capabilities are: link an ID to a Financial Address, resolve an ID to its linked FA, update an existing ID–FA mapping, and unlink an ID from an FA.
- The monorepo has four Python packages under `core/`: `openg2p-spar-models`, `openg2p-spar-mapper-core`, `openg2p-spar-mapper-partner-api`, and `openg2p-spar-bene-portal-api`; the last is a separate service (beneficiary portal).
- Install order is mandatory: `openg2p-fastapi-common` → `openg2p-spar-models` → `openg2p-spar-mapper-core` → `openg2p-spar-mapper-partner-api`.
- `openg2p-fastapi-partner-auth` must be installed explicitly; it is a runtime dependency for JWT/JWS validation but is not declared in `pyproject.toml`.
- All configuration is via environment variables prefixed `SPAR_MAPPER_PARTNER_API_`; the app also reads from a `.env` file in the working directory.
- Partner signature verification (`JWT_AUTH_ENABLED`) uses a `partner-mgmt` backend that fetches partner public keys from Partner Manager via `GET {PARTNER_MGMT_API_URL}/keys/PARTNER_<MNEMONIC>`; SPAR only verifies, never signs.
- The application exposes four POST endpoints under `/mapper`: `/mapper/link`, `/mapper/resolve`, `/mapper/update`, `/mapper/unlink`.
- Schema migration is handled by `python main.py migrate`, which creates or updates the `id_fa_mapping` and `strategy` tables.
- Integration tests require a live PostgreSQL instance; there is no mock-database path.
- The Docker build context must be the repo root (not the API subdirectory) because the Dockerfile copies multiple packages from `core/`.
- The container default worker count is 4 (vs. 1 for local dev).
- Pre-commit hooks use Black, Ruff (line length 110, checks E/W/F/I/C/B), and pyupgrade; hooks are installed under `core/`, not the repo root.

## Terminology introduced

- **SPAR** — Social Protection Account Registry; the system that maps beneficiary IDs to Financial Addresses.
- **Financial Address (FA)** — the payment destination (e.g., mobile wallet URI, bank account) linked to a beneficiary ID.
- **ID–FA mapping** — the record binding one beneficiary identifier to one Financial Address; stored in the `id_fa_mapping` table.
- **G2P Connect Mapper specification** — the interoperability protocol that defines the link/resolve/update/unlink operations and message envelope format.
- **Partner Manager** — an external service (deployed as `commons-services-pm-partner-api`) from which SPAR fetches partner public keys for JWS verification.
- **detached JWS signature** — the `signature` field in the request body; SPAR verifies it against the partner's public key but does not produce signatures itself.
- **strategy** — a named FA-resolution strategy stored in its own database table; referenced via `strategy_id` in link requests.

## Cross-references

- OpenG2P SPAR repository (`github.com/OpenG2P/spar`)
- `openg2p-fastapi-common` shared library (external dependency, `github.com/openg2p/openg2p-fastapi-common`)
- G2P Connect Mapper API specification
- Keycloak (identity provider for JWT issuance)
- Partner Manager service (`commons-services-pm-partner-api`)
- SPAR Beneficiary Portal API (`openg2p-spar-bene-portal-api`, sibling package in the same monorepo)

## Notes for synthesis

- The `openg2p-spar-bene-portal-api` package is mentioned in the architecture table but not covered by this guide; it is a separate service with its own setup path.
- The `strategy` table is created by migrations but its purpose and schema are not explained in this document — synthesis of the data model page should note this gap.
- The guide pins `openg2p-fastapi-common` at `v1.1.5`; this version is load-bearing for the install commands and Dockerfile arg, but the guide does not explain what would break on newer versions.
- Two `CRYPTO_BACKEND` options are mentioned (`partner-mgmt` and `local`), with `local` labelled a legacy option — the entity page should flag `local` as deprecated.
- The guide notes that `JWT_AUTH_ENABLED` defaults to `false`, meaning out-of-the-box local installs run without signature verification — worth flagging in security-facing synthesis.
