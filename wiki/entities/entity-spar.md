---
title: SPAR — Social Protection Account Registry
type: entity
slug: entity-spar
commit_sha: 617df81e8a6f89c51d1657ce80b8de8c93819755
sources:
  - >-
    raw/repos/spar/core/bene-portal-api/src/openg2p_spar_bene_portal_api/controllers/__init__.py
  - >-
    raw/repos/spar/core/bene-portal-api/src/openg2p_spar_bene_portal_api/controllers/dfsp_controller.py
  - >-
    raw/repos/spar/core/bene-portal-api/src/openg2p_spar_bene_portal_api/controllers/mapper_controller.py
  - >-
    raw/repos/spar/core/mapper-partner-api/src/openg2p_spar_mapper_partner_api/controllers/__init__.py
  - >-
    raw/repos/spar/core/mapper-partner-api/src/openg2p_spar_mapper_partner_api/controllers/mapper_controller.py
related:
  - entity-g2p-bridge
  - flow-bridge-spar-resolution
tags:
  - spar
  - financial-address
  - id-mapper
  - payment
  - beneficiary
  - g2p
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/spar/blob/617df81e8a6f89c51d1657ce80b8de8c93819755/core/bene-portal-api/src/openg2p_spar_bene_portal_api/controllers/__init__.py
  - >-
    https://github.com/OpenG2P/spar/blob/617df81e8a6f89c51d1657ce80b8de8c93819755/core/bene-portal-api/src/openg2p_spar_bene_portal_api/controllers/dfsp_controller.py
  - >-
    https://github.com/OpenG2P/spar/blob/617df81e8a6f89c51d1657ce80b8de8c93819755/core/bene-portal-api/src/openg2p_spar_bene_portal_api/controllers/mapper_controller.py
  - >-
    https://github.com/OpenG2P/spar/blob/617df81e8a6f89c51d1657ce80b8de8c93819755/core/mapper-partner-api/src/openg2p_spar_mapper_partner_api/controllers/__init__.py
  - >-
    https://github.com/OpenG2P/spar/blob/617df81e8a6f89c51d1657ce80b8de8c93819755/core/mapper-partner-api/src/openg2p_spar_mapper_partner_api/controllers/mapper_controller.py
---
## Purpose

SPAR (Social Protection Account Registry) is OpenG2P's ID-to-Financial Address mapper. It maintains the authoritative table of which payment destination (bank account, mobile wallet, or other digital financial address) belongs to a given beneficiary identity. Programs and payment orchestrators query SPAR at disbursement time to discover _where_ to send money; beneficiaries use SPAR to register and manage their own payment preferences. The module is the payment-routing complement to the Social Registry: Social Registry answers "who is eligible and for how much," SPAR answers "where do we send the funds."

## Public surface

SPAR ships as a monorepo with two distinct FastAPI services, each serving a different caller audience with a different trust model:

**`bene-portal-api`** — for beneficiaries directly (web portal, self-service). Two endpoint groups:
- `/mapper` — four POST operations (link, resolve, unlink, update). Auth via `AuthFactory()` (OIDC bearer token); the token's `sub` claim is extracted and used as the beneficiary's ID, overriding any ID the client sends. This prevents a beneficiary from manipulating another person's mapping.
- `/dfsp` — three read-only POST operations (fetch-banks, fetch-branches, fetch-wallet-service-providers). Provides the pick-list data a beneficiary needs to fill in their financial address. No auth dependency is injected on these endpoints — they serve as open reference data.

**`mapper-partner-api`** — for trusted partner systems (G2P programs, payment gateways, other OpenG2P services). One endpoint group:
- `/mapper` — the same four link/resolve/unlink/update operations, but authenticated via `JWTSignatureValidator` (partner JWT signature verification, not end-user OIDC). The caller's asserted ID is taken at face value after signature validation; no `sub` override occurs.

Both services delegate to the same shared `MapperService` from `openg2p_spar_mapper_core`, so the four core operations carry identical semantics regardless of which surface is called.

## Data model

SPAR's core data is the ID↔FA (Identity to Financial Address) mapping record. Each record stores a beneficiary ID, a Financial Address string (opaque at rest — constructed from a typed FA object via a pluggable strategy), and a `strategy_id` in the record's `additional_info`, identifying which FA format/parser was used. The `strategy_id` is stored at link time so downstream consumers can reconstruct or validate the FA format without re-parsing the opaque string.

Supporting reference data: banks, branches, and wallet service providers (DFSP — Digital Financial Service Providers) are maintained as separate lookup tables, queried by `DfspService`. These power the beneficiary portal's picker UI.

The shared schema definitions live in `openg2p_spar_models`. Migration files are not available in the provided source subset — see `Where to read deeper`.

## Rationale

**Two APIs, not one.** Beneficiaries and partner systems carry fundamentally different trust. In the bene-portal-api, SPAR forcibly replaces the requested ID with the token's `sub` — a user cannot register a mapping under someone else's identity even if they craft the request payload to say so. Partner systems (programs, payment gateways) authenticate with signed JWTs and are trusted to supply the correct beneficiary ID themselves. Merging these auth flows would require conditional logic at the point most sensitive to privilege confusion.

**FA strategy pattern.** Financial addresses vary widely across payment networks: bank IBAN, mobile money MSISDN, GovPay envelope, etc. Rather than hard-coding formats, SPAR uses a `StrategyHelper` to convert a typed FA object into a canonical string at link time and stores the `strategy_id` in `additional_info`. This makes the mapper agnostic to payment infrastructure without requiring a schema migration when a new FA type is introduced.

**Shared `mapper-core` library.** Both APIs delegate to `openg2p_spar_mapper_core.services.MapperService`. This ensures that link, resolve, unlink, and update semantics are identical regardless of which surface was called — no risk of the two APIs diverging on validation rules or error codes over time.

## State and lifecycle

The ID↔FA mapping has a simple lifecycle:

```
UNLINKED
  │  link  (POST /mapper/link)
  ▼
LINKED
  │  update  (POST /mapper/update)
  ▼
LINKED (with new FA)
  │  unlink  (POST /mapper/unlink)
  ▼
UNLINKED
```

`resolve` (POST /mapper/resolve) is a read-only operation that does not change state. In the bene-portal-api, omitting the ID field in a resolve request causes it to default to the authenticated user's own `sub` — a self-lookup shortcut.

Error outcomes are returned in-band (HTTP 200 with a rejection envelope using `rjct.*` error codes such as `rjct.request.validation` and `rjct.internal.error`) rather than as HTTP 4xx/5xx responses, following the G2P Connect messaging envelope convention.

## Dependencies

**Internal (OpenG2P):**
- `openg2p_spar_mapper_core` — shared service layer (MapperService, DfspService, RequestValidation, StrategyHelper, ResponseHelper)
- `openg2p_spar_models` — shared schema definitions (LinkRequest/Response, ResolveRequest/Response, UnlinkRequest/Response, UpdateRequest/Response, BanksRequest/Response, BranchesRequest/Response, WalletServiceProvidersRequest/Response)
- `openg2p_fastapi_common` — base controller and application framework
- `openg2p_fastapi_auth` + `openg2p_fastapi_auth_models` — OIDC bearer auth (bene-portal-api only)
- `openg2p_fastapi_partner_auth` — partner JWT signature validation (mapper-partner-api only)

**External:**
- PostgreSQL (assumed, consistent with the OpenG2P stack) — stores mappings and DFSP reference data
- Keycloak (or compatible OIDC IdP) — issues tokens consumed by bene-portal-api's `AuthFactory`
- Partner PKI / signing keys — required by `JWTSignatureValidator` in mapper-partner-api

## Cross-layer flows

- Beneficiary self-registers a payment account via bene-portal-api `/mapper/link` — no flow page exists yet
- Payment orchestrator resolves beneficiary IDs to Financial Addresses before initiating a disbursement via mapper-partner-api `/mapper/resolve` — no flow page exists yet
- Beneficiary portal populates bank/wallet picker via bene-portal-api `/dfsp/fetch-*` — no flow page exists yet

## Deployment shape

SPAR is a monorepo containing at minimum two deployable Python/FastAPI services (`bene-portal-api` and `mapper-partner-api`) plus shared library packages (`mapper-core`, models). Each API service runs as its own container; they share a database. Helm charts and Dockerfiles are not available in the provided source subset — see `Where to read deeper`.

## Where to read deeper

- `raw/repos/spar/core/bene-portal-api/src/openg2p_spar_bene_portal_api/controllers/mapper_controller.py` — identity extraction from OIDC `sub` and FA strategy invocation for the beneficiary-facing path
- `raw/repos/spar/core/mapper-partner-api/src/openg2p_spar_mapper_partner_api/controllers/mapper_controller.py` — partner-facing path and JWT signature validation pattern
- `raw/repos/spar/core/bene-portal-api/src/openg2p_spar_bene_portal_api/controllers/dfsp_controller.py` — DFSP reference data endpoints (banks, branches, wallet providers)
- Migration files under `raw/repos/spar/` (not available in this source subset) — authoritative schema for the mapping and DFSP tables
- Helm chart / Dockerfile under `raw/repos/spar/` (not available in this source subset) — deployment topology and config surface
