---
title: G2P Bridge
type: entity
slug: entity-g2p-bridge
commit_sha: 4bcae93fcd9b7c82f280f189c8f52441ff07e36b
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
  - payments
  - bridge
  - celery
  - async
  - g2p
  - pbms
  - bank-integration
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/g2p-bridge/blob/4bcae93fcd9b7c82f280f189c8f52441ff07e36b/README.md
  - >-
    https://github.com/OpenG2P/g2p-bridge/blob/4bcae93fcd9b7c82f280f189c8f52441ff07e36b/core/api-docs/generated/openapi.json
  - >-
    https://github.com/OpenG2P/g2p-bridge/blob/4bcae93fcd9b7c82f280f189c8f52441ff07e36b/core/partner-api/src/openg2p_g2p_bridge_partner_api/controllers/__init__.py
  - >-
    https://github.com/OpenG2P/g2p-bridge/blob/4bcae93fcd9b7c82f280f189c8f52441ff07e36b/core/partner-api/src/openg2p_g2p_bridge_partner_api/controllers/disbursement_envelope.py
  - >-
    https://github.com/OpenG2P/g2p-bridge/blob/4bcae93fcd9b7c82f280f189c8f52441ff07e36b/core/partner-api/src/openg2p_g2p_bridge_partner_api/controllers/disbursement.py
  - >-
    https://github.com/OpenG2P/g2p-bridge/blob/4bcae93fcd9b7c82f280f189c8f52441ff07e36b/core/partner-api/src/openg2p_g2p_bridge_partner_api/controllers/disbursement_envelope_status.py
  - >-
    https://github.com/OpenG2P/g2p-bridge/blob/4bcae93fcd9b7c82f280f189c8f52441ff07e36b/core/partner-api/src/openg2p_g2p_bridge_partner_api/controllers/disbursement_status.py
  - >-
    https://github.com/OpenG2P/g2p-bridge/blob/4bcae93fcd9b7c82f280f189c8f52441ff07e36b/core/partner-api/src/openg2p_g2p_bridge_partner_api/controllers/account_statement.py
  - >-
    https://github.com/OpenG2P/g2p-bridge/blob/4bcae93fcd9b7c82f280f189c8f52441ff07e36b/core/bene-portal-api/src/openg2p_g2p_bridge_bene_portal_api/controllers/__init__.py
  - >-
    https://github.com/OpenG2P/g2p-bridge/blob/4bcae93fcd9b7c82f280f189c8f52441ff07e36b/core/bene-portal-api/src/openg2p_g2p_bridge_bene_portal_api/controllers/disbursement.py
  - >-
    https://github.com/OpenG2P/g2p-bridge/blob/4bcae93fcd9b7c82f280f189c8f52441ff07e36b/example-bank/openg2p-example-bank-api/src/openg2p_example_bank_api/controllers/__init__.py
  - >-
    https://github.com/OpenG2P/g2p-bridge/blob/4bcae93fcd9b7c82f280f189c8f52441ff07e36b/example-bank/openg2p-example-bank-api/src/openg2p_example_bank_api/controllers/block_funds.py
  - >-
    https://github.com/OpenG2P/g2p-bridge/blob/4bcae93fcd9b7c82f280f189c8f52441ff07e36b/example-bank/openg2p-example-bank-api/src/openg2p_example_bank_api/controllers/check_available_funds.py
  - >-
    https://github.com/OpenG2P/g2p-bridge/blob/4bcae93fcd9b7c82f280f189c8f52441ff07e36b/example-bank/openg2p-example-bank-api/src/openg2p_example_bank_api/controllers/initiate_payment.py
  - >-
    https://github.com/OpenG2P/g2p-bridge/blob/4bcae93fcd9b7c82f280f189c8f52441ff07e36b/example-bank/openg2p-example-bank-api/src/openg2p_example_bank_api/controllers/account_statement.py
  - >-
    https://github.com/OpenG2P/g2p-bridge/blob/4bcae93fcd9b7c82f280f189c8f52441ff07e36b/example-bank/openg2p-example-bank-api/src/openg2p_example_bank_api/controllers/ussd_controller.py
---
## Purpose

G2P Bridge is the middleware layer that sits between an OpenG2P PBMS (Programme and Benefits Management System) and financial institutions. It receives payment orders from a PBMS, manages the lifecycle of disbursement envelopes (batches) and individual beneficiary disbursements, orchestrates async bank processing via Celery workers, and reconciles completed payments via uploaded MT940 bank statements. It is a versioned, stable platform — adopters do not fork it; they write pluggable connectors and extend its Docker image. The repo is a consolidated monorepo that previously spanned seven separate repositories, covering core bridge logic, an example bank reference implementation, Docker images, a Helm chart, and functional tests.

## Public surface

The bridge exposes three distinct API surfaces:

**Partner API** (called by PBMS / programmes) — ~9 POST endpoints in 4 groups: envelope lifecycle (create, amend, cancel), disbursement lifecycle (create, cancel), status queries (envelope status, disbursement status, batch control), and bank statement upload (MT940). All endpoints are gated by `JWTSignatureValidator` from `openg2p_fastapi_partner_auth` — this is machine-to-machine partner JWT validation, not standard user auth. The API is entirely RPC-shaped: all POST, named operations, no REST resource semantics. Full path list in `raw/repos/g2p-bridge/core/api-docs/generated/openapi.json`.

Notable partner endpoints worth calling out:
- `POST /upload_mt940` — ingests a SWIFT MT940 bank statement file for reconciliation; this is the only non-JSON, file-upload endpoint in the partner surface.
- `POST /get_disbursement_batch_control` — exposes the async processing state of a disbursement batch submitted to the bank's payment rail; callers poll this to determine completion.

**Bene Portal API** (called by beneficiaries via a portal UI) — 2 POST endpoints under `/disbursement`: retrieve all disbursements for a beneficiary and retrieve a summary to-date. Gated by `AuthFactory` (standard user auth), not the partner JWT validator — this is the end-user-facing surface.

**Example Bank API** (reference bank connector surface) — 5 POST endpoints: `check_funds`, `block_funds`, `initiate_payment`, `generate_account_statement`, and a USSD endpoint. This is not the bridge's own API — it is the API that a compliant bank must expose so that the bridge's bank connector can call it. The example bank is a working reference implementation of that contract.

## Data model

The bridge's core owns two primary domain entities:

- **DisbursementEnvelope** — a programme payment run; the batch container. Carries its own lifecycle state and is the unit of creation, amendment, and cancellation from the PBMS side.
- **Disbursement** — a single beneficiary payment line within an envelope. Carries individual status tracking through the bank processing pipeline.
- **DisbursementBatchControl** — tracks the async state of a disbursement batch as it moves through bank processing; separate from the envelope so that partial batch progress can be tracked.
- **AccountStatement** — records an uploaded MT940 file and triggers async generation; used as the reconciliation anchor.

The example bank owns its own schema (separate Python package `openg2p_example_bank_models`):
- **Account** — ledger account with both `book_balance` and `available_balance` fields; the split is load-bearing because funds can be blocked (reserved) before the book entry is made.
- **FundBlock** — a reserve record reducing `available_balance` before payment is confirmed; unlocked when the payment settles.
- **InitiatePaymentBatchRequest** — a pending payment batch queued for the bank's internal processor; status begins `PENDING`.
- **AccountingLog** — journal of completed transactions; surfaced to beneficiaries via USSD.

Migration files are not present in the input. Point at the models packages (`openg2p_g2p_bridge_models`, `openg2p_example_bank_models`) in the source tree for exact schema.

## Rationale

Several design choices are visible in the sources:

**Monorepo consolidation** — seven previously separate repos were merged into one. The stated reason is to simplify versioning and CI coordination across tightly coupled components (models, API, celery workers, docker, helm) that were always released together but had separate CI pipelines and version strings.

**Connectors separated into a sister repo** — the pluggable adapters (bank, mapper, notification, geo, agency, warehouse) live in `g2p-bridge-connectors`, not here. This allows per-deployment customisation without forking the versioned platform. Adopters extend the published Celery image and select a connector via config; the core remains stable and is consumed by git ref.

**No PyPI publication** — all Python packages are built from local in-repo source. This is an intentional choice to avoid publishing intermediate packages to a public registry when adoption happens via Docker image extension, not pip install.

**Two-tier auth** — the Partner API uses `JWTSignatureValidator` (programme-level signed JWT) while the Bene Portal API uses standard `AuthFactory` user auth. The Partner API is machine-to-machine (PBMS → bridge); the Bene Portal is end-user-facing. Different trust models requiring different auth mechanisms.

**MT940 for reconciliation** — instead of requiring banks to implement real-time payment callbacks, the bridge accepts uploaded MT940 (SWIFT bank statement) files and reconciles asynchronously. This is a pragmatic choice for integrating with banks that support standard statement formats but not modern API push notifications.

**Two-level envelope → disbursement structure** — envelopes represent a programme's payment cohort; disbursements are per-beneficiary lines. This allows partial success (individual disbursements can fail while the envelope continues), amendment at envelope level before processing begins, and reconciliation at both levels.

## State and lifecycle

**DisbursementEnvelope**: `CREATED` → can be `AMENDED` (update before processing) or `CANCELLED` (before bank submission). Once submitted to bank processing the envelope moves to a terminal processing state (exact states not visible in controller files alone).

**Disbursement**: `CREATED` → submitted into a batch → tracked via `DisbursementBatchControl` → individual processing outcome. The `get_disbursement_status` and `get_disbursement_batch_control` partner endpoints expose these states to the PBMS.

**Example Bank — InitiatePaymentBatchRequest**: `PENDING` (on enqueue) → processed by a Celery worker that executes the actual book-entry and transitions account balances.

**Example Bank — FundBlock**: `active=True` (reserved) → released when the corresponding payment settles.

## Dependencies

**Internal OpenG2P:**
- `openg2p-fastapi-common` — base controller, config, and DB engine patterns used throughout
- `openg2p-fastapi-auth` — user auth for Bene Portal API
- `openg2p-fastapi-partner-auth` — JWT signature validation for Partner API
- SPAR — referenced via `openg2p-spar-models` in the celery worker layer for address/mapper resolution
- `g2p-bridge-connectors` (sister repo) — pluggable bank, mapper, notification, geo, agency, and warehouse connectors; pulled into the Celery image at build time via `G2P_BRIDGE_CONNECTORS_REF`

**External:**
- PostgreSQL — primary data store for both core bridge and example bank
- Celery + broker (Redis or RabbitMQ) — async task queue for beat-producers and workers
- Bank systems — reached via connector interface, not directly

## Cross-layer flows

- [[flow-bridge-spar-resolution]] — Bridge → SPAR Address Resolution Flow
- PBMS → Bridge envelope/disbursement submission → Celery worker → bank payment rail → MT940 reconciliation — no flow page exists yet
- Beneficiary portal disbursement status query — no flow page exists yet

## Deployment shape

Core runs as four service types: `partner-api`, `bene-portal-api`, `celery-beat-producers`, `celery-workers`. The example bank mirrors this shape with its own `api`, `celery-beat-producers`, and `celery-workers`. Both are packaged in a single Helm chart at `deployment/charts/openg2p-bridge` with an `exampleBank.enabled` toggle to include or exclude the reference bank. Docker images are built from local source via workflows in `.github/workflows/`; image tags match the repository ref (branch name or git tag). The Celery image accepts `G2P_BRIDGE_CONNECTORS_REF` as a build argument to pin the connector set.

See `deployment/charts/openg2p-bridge` for Helm values and `docker/` for Dockerfiles.

## Where to read deeper

- `raw/repos/g2p-bridge/core/api-docs/generated/openapi.json` — full Partner API spec (all paths, schemas, security)
- `raw/repos/g2p-bridge/core/partner-api/src/openg2p_g2p_bridge_partner_api/controllers/__init__.py` — controller index for the Partner API
- `raw/repos/g2p-bridge/core/bene-portal-api/src/openg2p_g2p_bridge_bene_portal_api/controllers/__init__.py` — Bene Portal API controller index
- `raw/repos/g2p-bridge/example-bank/openg2p-example-bank-api/src/openg2p_example_bank_api/controllers/__init__.py` — example bank API controller index
- `raw/repos/g2p-bridge/README.md` — monorepo layout, design rationale for connector split, CI workflow descriptions
