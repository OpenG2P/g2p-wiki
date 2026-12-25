---
title: G2P Bridge
type: entity
slug: entity-g2p-bridge
commit_sha: 6abdcb4aab0b75f1cd4238de7c366d07bd7a7554
sources:
  - raw/repos/g2p-bridge/README.md
  - raw/repos/g2p-bridge/core/api-docs/generated/openapi.json
  - >-
    raw/repos/g2p-bridge/core/partner-api/src/openg2p_g2p_bridge_partner_api/controllers/__init__.py
  - >-
    raw/repos/g2p-bridge/core/partner-api/src/openg2p_g2p_bridge_partner_api/controllers/disbursement_envelope.py
  - >-
    raw/repos/g2p-bridge/core/partner-api/src/openg2p_g2p_bridge_partner_api/controllers/disbursement.py
  - >-
    raw/repos/g2p-bridge/core/partner-api/src/openg2p_g2p_bridge_partner_api/controllers/disbursement_envelope_status.py
  - >-
    raw/repos/g2p-bridge/core/partner-api/src/openg2p_g2p_bridge_partner_api/controllers/disbursement_status.py
  - >-
    raw/repos/g2p-bridge/core/partner-api/src/openg2p_g2p_bridge_partner_api/controllers/account_statement.py
  - >-
    raw/repos/g2p-bridge/core/bene-portal-api/src/openg2p_g2p_bridge_bene_portal_api/controllers/__init__.py
  - >-
    raw/repos/g2p-bridge/core/bene-portal-api/src/openg2p_g2p_bridge_bene_portal_api/controllers/disbursement.py
  - >-
    raw/repos/g2p-bridge/example-bank/openg2p-example-bank-api/src/openg2p_example_bank_api/controllers/__init__.py
  - >-
    raw/repos/g2p-bridge/example-bank/openg2p-example-bank-api/src/openg2p_example_bank_api/controllers/block_funds.py
  - >-
    raw/repos/g2p-bridge/example-bank/openg2p-example-bank-api/src/openg2p_example_bank_api/controllers/check_available_funds.py
  - >-
    raw/repos/g2p-bridge/example-bank/openg2p-example-bank-api/src/openg2p_example_bank_api/controllers/initiate_payment.py
  - >-
    raw/repos/g2p-bridge/example-bank/openg2p-example-bank-api/src/openg2p_example_bank_api/controllers/account_statement.py
  - >-
    raw/repos/g2p-bridge/example-bank/openg2p-example-bank-api/src/openg2p_example_bank_api/controllers/ussd_controller.py
related: []
tags:
  - disbursement
  - cash-transfer
  - pbms
  - bridge
  - payments
  - celery
  - monorepo
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/g2p-bridge/blob/6abdcb4aab0b75f1cd4238de7c366d07bd7a7554/README.md
  - >-
    https://github.com/OpenG2P/g2p-bridge/blob/6abdcb4aab0b75f1cd4238de7c366d07bd7a7554/core/api-docs/generated/openapi.json
  - >-
    https://github.com/OpenG2P/g2p-bridge/blob/6abdcb4aab0b75f1cd4238de7c366d07bd7a7554/core/partner-api/src/openg2p_g2p_bridge_partner_api/controllers/__init__.py
  - >-
    https://github.com/OpenG2P/g2p-bridge/blob/6abdcb4aab0b75f1cd4238de7c366d07bd7a7554/core/partner-api/src/openg2p_g2p_bridge_partner_api/controllers/disbursement_envelope.py
  - >-
    https://github.com/OpenG2P/g2p-bridge/blob/6abdcb4aab0b75f1cd4238de7c366d07bd7a7554/core/partner-api/src/openg2p_g2p_bridge_partner_api/controllers/disbursement.py
  - >-
    https://github.com/OpenG2P/g2p-bridge/blob/6abdcb4aab0b75f1cd4238de7c366d07bd7a7554/core/partner-api/src/openg2p_g2p_bridge_partner_api/controllers/disbursement_envelope_status.py
  - >-
    https://github.com/OpenG2P/g2p-bridge/blob/6abdcb4aab0b75f1cd4238de7c366d07bd7a7554/core/partner-api/src/openg2p_g2p_bridge_partner_api/controllers/disbursement_status.py
  - >-
    https://github.com/OpenG2P/g2p-bridge/blob/6abdcb4aab0b75f1cd4238de7c366d07bd7a7554/core/partner-api/src/openg2p_g2p_bridge_partner_api/controllers/account_statement.py
  - >-
    https://github.com/OpenG2P/g2p-bridge/blob/6abdcb4aab0b75f1cd4238de7c366d07bd7a7554/core/bene-portal-api/src/openg2p_g2p_bridge_bene_portal_api/controllers/__init__.py
  - >-
    https://github.com/OpenG2P/g2p-bridge/blob/6abdcb4aab0b75f1cd4238de7c366d07bd7a7554/core/bene-portal-api/src/openg2p_g2p_bridge_bene_portal_api/controllers/disbursement.py
  - >-
    https://github.com/OpenG2P/g2p-bridge/blob/6abdcb4aab0b75f1cd4238de7c366d07bd7a7554/example-bank/openg2p-example-bank-api/src/openg2p_example_bank_api/controllers/__init__.py
  - >-
    https://github.com/OpenG2P/g2p-bridge/blob/6abdcb4aab0b75f1cd4238de7c366d07bd7a7554/example-bank/openg2p-example-bank-api/src/openg2p_example_bank_api/controllers/block_funds.py
  - >-
    https://github.com/OpenG2P/g2p-bridge/blob/6abdcb4aab0b75f1cd4238de7c366d07bd7a7554/example-bank/openg2p-example-bank-api/src/openg2p_example_bank_api/controllers/check_available_funds.py
  - >-
    https://github.com/OpenG2P/g2p-bridge/blob/6abdcb4aab0b75f1cd4238de7c366d07bd7a7554/example-bank/openg2p-example-bank-api/src/openg2p_example_bank_api/controllers/initiate_payment.py
  - >-
    https://github.com/OpenG2P/g2p-bridge/blob/6abdcb4aab0b75f1cd4238de7c366d07bd7a7554/example-bank/openg2p-example-bank-api/src/openg2p_example_bank_api/controllers/account_statement.py
  - >-
    https://github.com/OpenG2P/g2p-bridge/blob/6abdcb4aab0b75f1cd4238de7c366d07bd7a7554/example-bank/openg2p-example-bank-api/src/openg2p_example_bank_api/controllers/ussd_controller.py
input_hash: 89652e7bddd5d44a7cf379cac63175e7351d7d8cea94683e4ca71d094a9355fb
---
## Purpose

G2P Bridge is the OpenG2P payment dispatch layer: it receives disbursement instructions from Program/Benefit Management Systems (PBMS) and orchestrates their delivery through a connected financial institution. It sits between the social-protection programme layer and the banking or payment-service-provider layer, translating high-level "pay these beneficiaries" instructions into fund-blocking, payment initiation, and reconciliation operations. The bridge is intentionally a versioned, library-style platform — adopters are expected to extend it via pluggable connectors rather than forking the core.

## Public surface

The bridge exposes two distinct HTTP APIs plus the example bank's own API surface.

**Partner API** (`core/partner-api`) — the inbound face for PBMS callers. All ~10 endpoints are POST, grouped across five controllers: envelope lifecycle (create / amend / cancel), disbursement lifecycle (create / cancel), envelope-level status query, disbursement-level status query and batch-control query, and MT940 bank-statement upload. All disbursement/envelope endpoints require a `JWTSignatureValidator` dependency; the MT940 upload endpoint does not (it is called by the bank's statement-push process, not the PBMS). The naming convention is verb-first: `create_disbursement_envelopes`, `cancel_disbursement_envelope`, `upload_mt940`. Full path list: [`raw/repos/g2p-bridge/core/api-docs/generated/openapi.json`](https://github.com/OpenG2P/g2p-bridge/blob/develop/core/api-docs/generated/openapi.json).

**Bene Portal API** (`core/bene-portal-api`) — the beneficiary self-service face. Two endpoints under `/disbursement`: retrieve all disbursements for the authenticated beneficiary, and retrieve a date-range summary. Gated by `AuthFactory` (OIDC bearer), not the JWT-signature scheme used by the partner API — different trust model for the beneficiary vs. PBMS caller.

**Example Bank API** (`example-bank/`) — a reference bank implementation used for demos and integration testing. Exposes fund-checking, fund-blocking, payment initiation, account-statement generation, and a USSD menu. Not intended for production deployment.

## Data model

The core data model is owned by the shared `openg2p_g2p_bridge_models` package (a sibling Python package, not in this repo's source tree). From the schemas used in the controllers:

- **DisbursementEnvelope** — a batch container submitted by the PBMS; holds programme metadata and the total envelope amount. The unit that PBMS creates, amends, and cancels.
- **Disbursement** — a single payment instruction within an envelope, targeting one beneficiary account. Created and cancelled independently of the envelope once the envelope is accepted.
- **DisbursementBatchControl** — tracks the bridge's internal processing state for a disbursement batch; not a PBMS-visible concept.
- **AccountStatement** — a parsed MT940 statement uploaded by the partner bank; feeds the reconciliation pipeline. Carries a lifecycle flag (`active`) and triggers an async Celery task for the actual parsing work.

In the example bank, the data model includes `Account`, `FundBlock`, `AccountingLog`, and `InitiatePaymentBatchRequest` — these model a minimal fictional bank, not a production schema.

For column-level detail, see the migrations in `openg2p_g2p_bridge_models` (not present in these structural files).

## Rationale

The README documents the key architectural decisions explicitly:

**Monorepo consolidation**: Seven previously separate repos were merged into one to reduce coordination overhead across tightly coupled components (models, APIs, workers, Helm) while preserving each component's internal folder structure and Python package names.

**Connector split**: Pluggable connectors (bank, mapper, notification, geo, agency, warehouse) were moved to a separate `g2p-bridge-connectors` repo. The rationale stated in the README: core is a *versioned platform consumed as a library*. Adopters must not fork it — they write their own connector and select it via config, then extend the published Celery image. This keeps upgrade paths clean and prevents platform fragmentation.

**Async Celery pipeline**: MT940 parsing and payment processing are handled by Celery workers rather than inline in the HTTP handler. This matches the nature of batch payment operations — the bank delivers a file, and the reconciliation work is decoupled from the HTTP request lifetime.

**Two API surfaces (partner vs. bene portal)**: Separating the PBMS-facing API (JWT-signed, machine-to-machine, operates on envelopes and disbursements) from the beneficiary portal API (OIDC bearer, human-facing, read-only) reflects different trust models and audience contracts. Combining them into one API would force either over-permissioning of beneficiary tokens or under-permissioning of PBMS callers.

**Example bank bundled**: The reference bank is included in the same monorepo and Helm chart (toggle `exampleBank.enabled`) to make end-to-end local testing self-contained without needing a real financial institution.

## State and lifecycle

**Disbursement Envelope**:
`CREATED → (AMENDED) → CANCELLED` or `CREATED → (AMENDED) → processing via Celery workers`

The partner API accepts amend and cancel operations on an envelope, implying it holds a mutable lifecycle state. Exact state names are in `openg2p_g2p_bridge_models` (not in these files).

**Disbursement** (individual payment):
`CREATED → CANCELLED` or `CREATED → dispatched to bank → reconciled via MT940`

The bridge receives MT940 statements back from the bank and uses them to reconcile which disbursements completed, failed, or remain pending.

**Example Bank Payment**:
`PENDING` (on `InitiatePaymentBatchRequest` creation) → processed by Celery worker

## Dependencies

**Internal OpenG2P**:
- `openg2p_g2p_bridge_models` — shared schema and ORM models; installed as a library dependency, not in this repo's source tree
- `openg2p_fastapi_common` — base controller, JWT crypto, DB engine context
- `openg2p_fastapi_auth` / `openg2p_fastapi_auth_models` — OIDC auth for the bene portal
- `openg2p_spar_models` — used by Celery workers for SPAR address resolution (mentioned in README as an overridable docker-build input)
- `g2p-bridge-connectors` — pluggable connector implementations; pulled at Celery image build time via `G2P_BRIDGE_CONNECTORS_REF`

**External**:
- PostgreSQL — primary store (SQLAlchemy async via `openg2p_fastapi_common`)
- Celery + broker (Redis or similar) — async processing for MT940 parsing, payment dispatch
- Financial institution / bank — receives payment instructions and returns MT940 reconciliation files

## Cross-layer flows

- [[flow-bridge-spar-resolution]] — Bridge → SPAR Address Resolution Flow (resolving beneficiary financial addresses before payment dispatch)
- PBMS → G2P Bridge → bank disbursement flow — no flow page exists yet
- MT940 reconciliation flow (bank → Bridge → disbursement status update) — no flow page exists yet

## Deployment shape

Single consolidated Helm chart at `deployment/charts/openg2p-bridge` covering both the core bridge and the example bank. The chart includes an `exampleBank.enabled` toggle to include or exclude the example bank from a deployment.

Three Docker image types: API image (partner API + bene portal API), Celery image (workers + beat producers), and example-bank image. Image tags match the git ref of this repository. The only external OpenG2P libraries baked into the images are `openg2p-fastapi-common` and `openg2p-spar-models`, both overridable via GitHub Actions build inputs.

Python packages are **not published to PyPI** — all images build from local in-repo source. `__version__` is `0.0.0.dev0` on `develop`.

Point at: `deployment/charts/openg2p-bridge/` (helm values), `docker/` (Dockerfiles).

## Where to read deeper

- [`raw/repos/g2p-bridge/core/api-docs/generated/openapi.json`](https://github.com/OpenG2P/g2p-bridge/blob/develop/core/api-docs/generated/openapi.json) — full partner API endpoint list, request/response schemas, auth requirements
- [`raw/repos/g2p-bridge/core/partner-api/src/openg2p_g2p_bridge_partner_api/controllers/__init__.py`](https://github.com/OpenG2P/g2p-bridge/blob/develop/core/partner-api/src/openg2p_g2p_bridge_partner_api/controllers/__init__.py) — controller inventory for partner API
- [`raw/repos/g2p-bridge/core/bene-portal-api/src/openg2p_g2p_bridge_bene_portal_api/controllers/__init__.py`](https://github.com/OpenG2P/g2p-bridge/blob/develop/core/bene-portal-api/src/openg2p_g2p_bridge_bene_portal_api/controllers/__init__.py) — controller inventory for bene portal API
- [`raw/repos/g2p-bridge/example-bank/openg2p-example-bank-api/src/openg2p_example_bank_api/controllers/__init__.py`](https://github.com/OpenG2P/g2p-bridge/blob/develop/example-bank/openg2p-example-bank-api/src/openg2p_example_bank_api/controllers/__init__.py) — example bank controller inventory
- [`raw/repos/g2p-bridge/README.md`](https://github.com/OpenG2P/g2p-bridge/blob/develop/README.md) — monorepo layout, connector split rationale, CI workflow structure
