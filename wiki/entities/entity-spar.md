---
title: SPAR — Social Protection Account Registry
type: entity
slug: entity-spar
commit_sha: d47e6af33b6560e5c44d2234ab92192956b75cd3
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
  - raw/repos/spar/LICENSE
related: []
tags:
  - spar
  - financial-address
  - mapper
  - beneficiary
  - payment
  - g2p-connect
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/spar/blob/d47e6af33b6560e5c44d2234ab92192956b75cd3/core/bene-portal-api/src/openg2p_spar_bene_portal_api/controllers/__init__.py
  - >-
    https://github.com/OpenG2P/spar/blob/d47e6af33b6560e5c44d2234ab92192956b75cd3/core/bene-portal-api/src/openg2p_spar_bene_portal_api/controllers/dfsp_controller.py
  - >-
    https://github.com/OpenG2P/spar/blob/d47e6af33b6560e5c44d2234ab92192956b75cd3/core/bene-portal-api/src/openg2p_spar_bene_portal_api/controllers/mapper_controller.py
  - >-
    https://github.com/OpenG2P/spar/blob/d47e6af33b6560e5c44d2234ab92192956b75cd3/core/mapper-partner-api/src/openg2p_spar_mapper_partner_api/controllers/__init__.py
  - >-
    https://github.com/OpenG2P/spar/blob/d47e6af33b6560e5c44d2234ab92192956b75cd3/core/mapper-partner-api/src/openg2p_spar_mapper_partner_api/controllers/mapper_controller.py
  - >-
    https://github.com/OpenG2P/spar/blob/d47e6af33b6560e5c44d2234ab92192956b75cd3/LICENSE
input_hash: 1f7f291e660ce541193cc23c2195c160f701452f64e347cceeb91969fab3d491
---
## Purpose

SPAR (Social Protection Account Registry) is OpenG2P's registry that maps beneficiary IDs to Financial Addresses (FA) — the canonical destination for disbursements. It answers the question "given this beneficiary's identity token, which bank account or mobile wallet should receive payment?" SPAR sits between the identity layer (who is this person) and the payment layer (where do we send money), decoupling disbursement logic from beneficiary-held financial details. It is consumed both by beneficiaries managing their own payment details (via a self-service portal) and by partner systems initiating or resolving links programmatically.

## Public surface

SPAR deploys two separate FastAPI services, each exposing the same four core mapper operations but with different authentication models:

**bene-portal-api** — beneficiary self-service. The mapper endpoints (`/mapper/link`, `/mapper/resolve`, `/mapper/unlink`, `/mapper/update`) are protected by standard OIDC/JWT auth via `AuthFactory`. The authenticated user's `sub` claim is injected as the beneficiary ID, so a beneficiary can only manage their own mapping. Additionally exposes three DFSP reference endpoints under `/dfsp/` (fetch-banks, fetch-branches, fetch-wallet-service-providers) to populate UI dropdowns when a beneficiary selects their financial institution.

**mapper-partner-api** — system-to-system surface. Exposes the same four mapper endpoints under `/mapper/`. Auth here is JWT signature validation via `JWTSignatureValidator` — callers supply the beneficiary ID themselves (not injected from the token). No DFSP reference endpoints; partners are assumed to know the FA already.

Both surfaces use an RPC/POST-only convention following G2P Connect envelope schemas, not REST. Full route definitions in the controller `__init__.py` files listed in `Where to read deeper`.

## Data model

SPAR's core record is the **ID → FA mapping**: a beneficiary ID string bound to a Financial Address string. Key structural details worth noting:

- **Financial Address (FA)**: not a raw string in the request — the beneficiary submits a structured FA object (with fields for bank code, branch, account number, or wallet provider and MSISDN). The `StrategyHelper` constructs the canonical FA string from this object using a registered strategy. The `strategy_id` is persisted in `additional_info` on the mapping record so SPAR knows how to interpret the FA string on future resolves.
- **DFSP reference data**: banks, branches, and wallet service providers are stored separately and served as lookup tables. These are the institution directories a beneficiary selects from.
- **Additional info bag**: each link record carries a freeform `additional_info` list used to store the `strategy_id` and potentially other per-link metadata.

For column-level detail, see the migration files in `openg2p-spar-mapper-core` (not included in this ingest batch).

## Rationale

The dual-deployment split (bene-portal vs mapper-partner) reflects a deliberate auth boundary. In the portal path, the system must guarantee a beneficiary can only write their own mapping — so the ID is authoritative from the OIDC token (`sub`), not from the caller. In the partner path, the partner system is trusted to supply the ID (after signature validation), enabling batch or proxy operations on behalf of beneficiaries. Merging these into one service would either require complex auth branching or weaken the portal's self-sovereign guarantee.

The FA-as-object + strategy pattern allows SPAR to support heterogeneous financial service types (bank account, mobile wallet, etc.) without the mapper core needing to understand FA encoding details. Each strategy encodes/decodes a specific FA format; SPAR stores the canonical string and the strategy reference, deferring interpretation to the strategy layer.

Sources do not explain why DFSP reference data is bundled into `bene-portal-api` rather than a separate service — this may be a packaging convenience; confidence is medium on this point.

## State and lifecycle

Each ID → FA mapping follows a simple lifecycle:

`LINKED` → (via `/unlink`) → `UNLINKED`

`UNLINKED` or absent → (via `/link`) → `LINKED`

`LINKED` → (via `/update`) → `LINKED` (FA changed)

`/resolve` is a read-only operation and does not change state. The portal enforces that a beneficiary can only link to one FA at a time per ID (the link operation replaces rather than appends, based on the single-link-per-ID semantic in the request structure), though the envelope supports batch requests.

Error responses use a typed rejection pattern (`rjct.request.validation`, `rjct.internal.error`, per-operation validation error types) rather than HTTP error codes.

## Dependencies

**Internal (OpenG2P)**:
- `openg2p-spar-mapper-core` — shared service layer (`MapperService`, `DfspService`, `RequestValidation`, `StrategyHelper`, `ResponseHelper`)
- `openg2p-spar-models` — shared schema definitions (`LinkRequest/Response`, `ResolveRequest/Response`, `UnlinkRequest/Response`, `UpdateRequest/Response`, DFSP schemas)
- `openg2p-fastapi-common` — base controller and app framework
- `openg2p-fastapi-auth` — OIDC/JWT auth for the bene-portal surface
- `openg2p-fastapi-partner-auth` — JWT signature validation for the partner surface

**External**:
- PostgreSQL — primary data store for ID→FA mappings and DFSP reference data (inferred from FastAPI/SQLAlchemy patterns in the broader OpenG2P stack; migration files not in this ingest)

## Cross-layer flows

- [[flow-bridge-spar-resolution]] — G2P Bridge calls SPAR's resolve endpoint to translate a beneficiary ID to a Financial Address before initiating a disbursement transfer.
- Beneficiary self-service link flow (beneficiary authenticates, selects financial institution from DFSP list, submits FA object; bene-portal-api constructs FA string and stores mapping) — no flow page exists yet.
- Partner-initiated bulk link flow (partner system submits batched link requests with pre-known IDs and FAs; mapper-partner-api validates signature and stores mappings) — no flow page exists yet.

## Deployment shape

The monorepo contains at minimum two deployable FastAPI services (`bene-portal-api`, `mapper-partner-api`) plus shared library packages (`mapper-core`, `models`). Each service is a separate Python package. Helm charts and Dockerfiles are not included in this ingest batch; see `raw/repos/spar/` for deployment configuration once ingested. Config surface includes OIDC issuer URLs, database credentials, and strategy plugin registration.

## Where to read deeper

- [`raw/repos/spar/core/bene-portal-api/src/openg2p_spar_bene_portal_api/controllers/mapper_controller.py`](https://github.com/OpenG2P/spar/blob/develop/core/bene-portal-api/src/openg2p_spar_bene_portal_api/controllers/mapper_controller.py) — bene-portal link/resolve/unlink/update with ID injection from auth
- [`raw/repos/spar/core/bene-portal-api/src/openg2p_spar_bene_portal_api/controllers/dfsp_controller.py`](https://github.com/OpenG2P/spar/blob/develop/core/bene-portal-api/src/openg2p_spar_bene_portal_api/controllers/dfsp_controller.py) — DFSP reference endpoints
- [`raw/repos/spar/core/mapper-partner-api/src/openg2p_spar_mapper_partner_api/controllers/mapper_controller.py`](https://github.com/OpenG2P/spar/blob/develop/core/mapper-partner-api/src/openg2p_spar_mapper_partner_api/controllers/mapper_controller.py) — partner-API link/resolve/unlink/update with JWT signature validation
- [`raw/repos/spar/core/bene-portal-api/src/openg2p_spar_bene_portal_api/controllers/__init__.py`](https://github.com/OpenG2P/spar/blob/develop/core/bene-portal-api/src/openg2p_spar_bene_portal_api/controllers/__init__.py) — bene-portal controller registration
- [`raw/repos/spar/core/mapper-partner-api/src/openg2p_spar_mapper_partner_api/controllers/__init__.py`](https://github.com/OpenG2P/spar/blob/develop/core/mapper-partner-api/src/openg2p_spar_mapper_partner_api/controllers/__init__.py) — partner-API controller registration
