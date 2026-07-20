---
title: SPAR — Social Payments Address Repository
type: entity
slug: entity-spar
commit_sha: 1a7155798e6de6f6abe6bfe109aa5902cc0e660d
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
  - entity-pbms
  - flow-bridge-spar-resolution
tags:
  - spar
  - mapper
  - financial-address
  - g2p-connect
  - dci
  - payments
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/spar/blob/1a7155798e6de6f6abe6bfe109aa5902cc0e660d/core/bene-portal-api/src/openg2p_spar_bene_portal_api/controllers/__init__.py
  - >-
    https://github.com/OpenG2P/spar/blob/1a7155798e6de6f6abe6bfe109aa5902cc0e660d/core/bene-portal-api/src/openg2p_spar_bene_portal_api/controllers/dfsp_controller.py
  - >-
    https://github.com/OpenG2P/spar/blob/1a7155798e6de6f6abe6bfe109aa5902cc0e660d/core/bene-portal-api/src/openg2p_spar_bene_portal_api/controllers/mapper_controller.py
  - >-
    https://github.com/OpenG2P/spar/blob/1a7155798e6de6f6abe6bfe109aa5902cc0e660d/core/mapper-partner-api/src/openg2p_spar_mapper_partner_api/controllers/__init__.py
  - >-
    https://github.com/OpenG2P/spar/blob/1a7155798e6de6f6abe6bfe109aa5902cc0e660d/core/mapper-partner-api/src/openg2p_spar_mapper_partner_api/controllers/mapper_controller.py
---
## Purpose

SPAR (Social Payments Address Repository) is OpenG2P's implementation of the G2P Connect / DCI mapper protocol. It maintains a registry that maps beneficiary identities (IDs — typically a national ID or programme-assigned identifier) to financial addresses (FAs — bank accounts, mobile wallets, or other payment rail identifiers). Its role in the stack is to decouple the payment-initiation layer from the address-book layer: payment systems such as G2P Bridge call SPAR to resolve where to send funds without ever storing financial addresses themselves. Beneficiaries manage their own FA registrations through a self-service portal backed by the bene-portal-api.

## Public surface

SPAR exposes two distinct FastAPI services, each presenting the four core mapper operations (link, resolve, unlink, update) plus DFSP reference lookups:

**Bene-portal-api** (`/mapper/*` and `/dfsp/*`) — beneficiary self-service surface. The four mapper endpoints are gated by OIDC bearer auth via `AuthFactory`. A critical design point: the ID used for link/resolve is extracted from `auth_credentials.sub`, not from the request body, so an authenticated beneficiary cannot register or query addresses for an ID other than their own. The `/dfsp/*` group provides three POST lookup endpoints that return the directory of banks, branches, and wallet service providers available for FA construction; these appear to be unauthenticated reference lookups.

**Mapper-partner-api** (`/mapper/*`) — machine-to-machine surface for trusted callers such as G2P Bridge. The same four mapper operations are gated by `JWTSignatureValidator` (partner JWT signature), not a user bearer token. The caller supplies the ID in the request body; signature validation replaces identity-from-token as the trust anchor.

Both services share `openg2p_spar_mapper_core` for business logic, so the wire shape of requests and responses is identical across both surfaces. Full path list in the controller `__init__.py` files listed under "Where to read deeper".

Notable:
- `POST /mapper/link` (bene-portal) — the entry point for a beneficiary registering a financial address. The FA is passed as a structured object and constructed into a canonical string via `StrategyHelper.construct_fa()` before storage. The `strategy_id` is preserved in `additional_info` alongside the stored FA string.
- `POST /mapper/resolve` (partner) — the endpoint G2P Bridge calls to look up a beneficiary's FA before routing a payment. See [[flow-bridge-spar-resolution]].

## Data model

SPAR owns two conceptual domains in its store:

**FA-ID links** — the core mapping records. Each link associates a beneficiary ID with a financial address string, and carries `additional_info` (a JSON array) that at minimum records the `strategy_id` — which payment rail / FA construction strategy the address belongs to. The strategy_id is the key that lets SPAR support heterogeneous FA formats (bank accounts vs mobile wallets) in a single registry without the core needing to understand each format's internal structure.

**DFSP reference data** — the directory of banks, branches, and wallet service providers that beneficiaries can select when constructing an FA. This data is read-only from the mapper's perspective and exists to support the bene-portal UI.

The underlying schema and migration files are not present in the ingested structural files. See "Where to read deeper" for where to locate them.

## Rationale

**Two API surfaces, two trust models.** The bene-portal-api and mapper-partner-api are not convenience aliases — they reflect fundamentally different caller trust levels. Beneficiaries are authenticated humans; their ID is authoritatively derived from the OIDC `sub` claim so they cannot tamper with whose address they register. Partners (like G2P Bridge) are trusted services that need to supply arbitrary IDs for resolution; they are authenticated by JWT signature rather than user identity. Collapsing the two surfaces into one would either expose partner resolution to unauthenticated users or require beneficiaries to possess machine-level credentials.

**FA Strategy pattern.** Financial addresses are not uniform strings — a bank account, a mobile wallet, and a payment token have different formats. `StrategyHelper.construct_fa()` abstracts the format construction behind a pluggable strategy identified by `strategy_id`. Storing the `strategy_id` in `additional_info` alongside the constructed string means resolvers can later reconstruct the structured FA or route to the right payment rail without re-parsing the string.

**Shared core library.** `openg2p_spar_mapper_core` carries the MapperService, RequestValidation, StrategyHelper, and ResponseHelper shared by both API surfaces. This is a deliberate lens — the two services differ only in their auth middleware and ID-sourcing logic, not in their business rules. Sources are silent on why this is a library rather than a third deployable service; `confidence: medium` applies here.

## State and lifecycle

A beneficiary's FA registration moves through states implied by the four core operations:

`(no link)` → **LINKED** (via `/link`) → **UPDATED** (via `/update`) → `(no link)` (via `/unlink`)

Resolve is a read-only operation on a LINKED record. Validation failures are surfaced as typed rejection codes — `rjct.request.validation` for malformed requests, `rjct.internal.error` for unexpected failures, and domain-specific codes (e.g. `LinkValidationException.validation_error_type`) for business rule violations. The `rjct.*` naming convention matches the G2P Connect protocol's acknowledgement/rejection envelope pattern.

## Dependencies

**Internal OpenG2P:**
- `openg2p_spar_mapper_core` — shared business logic (MapperService, RequestValidation, StrategyHelper, ResponseHelper, exceptions)
- `openg2p_spar_models` — shared Pydantic schemas and constants (LinkRequest/Response, ResolveRequest/Response, STRATEGY_ID_KEY, etc.)
- `openg2p_fastapi_common` — BaseController and FastAPI application scaffolding
- `openg2p_fastapi_auth` — `AuthFactory` for OIDC/bearer token validation (bene-portal)
- `openg2p_fastapi_partner_auth` — `JWTSignatureValidator` for partner JWT signature validation (partner-api)

**External:**
- PostgreSQL — expected backing store for FA-ID links and DFSP reference data (not confirmed in ingested files)
- OIDC / Keycloak — identity provider for beneficiary authentication
- G2P Bridge or other resolution callers — consumers of the partner-api resolve endpoint

## Cross-layer flows

- [[flow-bridge-spar-resolution]] — G2P Bridge calls the SPAR partner-api to resolve a beneficiary ID to a financial address before routing a disbursement payment.
- Beneficiary FA self-registration flow — a beneficiary authenticates to the bene portal, selects a bank/wallet from DFSP lookups, and links their FA to their OIDC identity — no flow page exists yet.

## Deployment shape

SPAR is a monorepo under `openg2p/spar/spar` containing at least two separately deployable FastAPI services (`bene-portal-api`, `mapper-partner-api`) and a shared `mapper-core` library. Each service is a Python package under `core/`. Deployment artefacts (Dockerfile, helm charts, docker-compose) are not present in the ingested structural files; check `raw/repos/spar` for Dockerfiles and any `helm/` directory.

## Where to read deeper

- `raw/repos/spar/core/bene-portal-api/src/openg2p_spar_bene_portal_api/controllers/mapper_controller.py` — bene-portal link/resolve flow with ID-from-auth and FA construction detail
- `raw/repos/spar/core/mapper-partner-api/src/openg2p_spar_mapper_partner_api/controllers/mapper_controller.py` — partner-api link/resolve flow with JWTSignatureValidator pattern
- `raw/repos/spar/core/bene-portal-api/src/openg2p_spar_bene_portal_api/controllers/dfsp_controller.py` — DFSP reference lookup surface
- `openg2p_spar_mapper_core` package (not yet ingested) — MapperService, StrategyHelper, ResponseHelper; source of truth for business rules
- `openg2p_spar_models` package (not yet ingested) — canonical schema definitions for all request/response envelopes
