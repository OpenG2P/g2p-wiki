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
    raw/repos/g2p-bridge/core/partner-api/src/openg2p_g2p_bridge_partner_api/controllers/disbursement_status.py
  - >-
    raw/repos/g2p-bridge/core/partner-api/src/openg2p_g2p_bridge_partner_api/controllers/disbursement_envelope_status.py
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
    raw/repos/g2p-bridge/example-bank/openg2p-example-bank-api/src/openg2p_example_bank_api/controllers/ussd_controller.py
  - >-
    raw/repos/g2p-bridge/example-bank/openg2p-example-bank-api/src/openg2p_example_bank_api/controllers/account_statement.py
related: []
tags:
  - disbursement
  - payments
  - bridge
  - g2p
  - pbms
  - celery
  - fastapi
  - fintech
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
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
    https://github.com/OpenG2P/g2p-bridge/blob/6abdcb4aab0b75f1cd4238de7c366d07bd7a7554/core/partner-api/src/openg2p_g2p_bridge_partner_api/controllers/disbursement_status.py
  - >-
    https://github.com/OpenG2P/g2p-bridge/blob/6abdcb4aab0b75f1cd4238de7c366d07bd7a7554/core/partner-api/src/openg2p_g2p_bridge_partner_api/controllers/disbursement_envelope_status.py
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
    https://github.com/OpenG2P/g2p-bridge/blob/6abdcb4aab0b75f1cd4238de7c366d07bd7a7554/example-bank/openg2p-example-bank-api/src/openg2p_example_bank_api/controllers/ussd_controller.py
  - >-
    https://github.com/OpenG2P/g2p-bridge/blob/6abdcb4aab0b75f1cd4238de7c366d07bd7a7554/example-bank/openg2p-example-bank-api/src/openg2p_example_bank_api/controllers/account_statement.py
input_hash: 5e1499f81476e6c55d96fea08a01fe0b4a62e3694de088d2a41816d2d3b722f4
---
## Purpose

G2P Bridge is the disbursement middleware that sits between Program Benefit Management Systems (PBMS) and financial service providers (banks, mobile money operators). It accepts batched disbursement instructions from PBMS via a signed API, manages the lifecycle of those disbursements (create, amend, cancel, status), and drives the downstream payment dispatch process asynchronously via Celery workers and pluggable connectors. It also closes the reconciliation loop by accepting MT940 bank statements. A second API surface lets beneficiaries query their own disbursement status directly. The repo is a consolidated monorepo — formerly seven separate repositories — that includes core platform code, a reference example bank, deployment assets, and a test suite.

## Public surface

Three distinct API surfaces are exposed:

**Partner API** (PBMS-facing) — 10 operations across 5 groups, all POST except one health-check GET. All protected via `JWTSignatureValidator` dependency injection, which validates the caller's signed envelope before any business logic runs. The surface is RPC-shaped (verb-in-URL, no REST resource model): create/cancel/amend envelopes, create/cancel individual disbursements, query disbursement status, query batch control, query envelope status, upload MT940 account statements. Full spec in [`core/api-docs/generated/openapi.json`](https://github.com/OpenG2P/g2p-bridge/blob/develop/core/api-docs/generated/openapi.json).

Notable operations:
- `POST /create_disbursement_envelopes` — entry point for a PBMS batch; establishes the envelope that subsequent disbursements are attached to.
- `POST /upload_mt940` — accepts an MT940 file upload (SWIFT standard bank statement format) for reconciliation; notably **does not carry the JWT signature check**, reflecting that it may come from a bank-side push rather than a PBMS call.
- `POST /get_disbursement_batch_control` — surfaces the internal batch-processing state to the PBMS caller; important for PBMS to know whether a batch is in-flight or complete before retrying.

**Beneficiary Portal API** (bene-facing) — 2 operations under `/disbursement/`. Protected by `AuthFactory()` (OpenID Connect bearer token), not JWT signature. Allows a beneficiary to retrieve their own disbursements and a summary up to a date. Separated from the partner API to enforce a distinct auth model and avoid leaking PBMS-internal identifiers.

**Example Bank API** (reference/test) — 5 controllers simulating a bank: check funds, block funds, initiate payment, generate account statement, and a USSD interface. No authentication shown on these endpoints — they are for testing and demonstration, not production exposure.

## Data model

The core domain owns two layered concepts: the *envelope* and the *disbursement*.

- **DisbursementEnvelope** — a logical batch sent by a PBMS program, holding header-level metadata (program, funding source, currency, expected count/amounts). Envelopes can be amended or cancelled before they are processed. The existence of `amend` as a first-class operation implies envelopes pass through an editable pre-processing window.
- **Disbursement** — an individual beneficiary payment line within an envelope, identified by beneficiary ID and financial address. Can be individually cancelled.
- **DisbursementBatchControl** — tracks the bridge-internal processing batch, distinct from the PBMS-visible envelope. The PBMS queries this to understand whether disbursements have been handed off to the bank.
- **AccountStatement** — artifact of an MT940 file upload; links back to accounting entries for reconciliation.

The example bank's data model is a simplified general ledger: Account (balances: book, available, blocked), FundBlock (pending reservations), InitiatePaymentBatchRequest (payment queue), AccountingLog (ledger entries), and AccountStatement. These are owned by the example bank, not core.

Schema details and column definitions live in the models packages (`openg2p_g2p_bridge_models`, `openg2p_example_bank_models`) which are not fully present in the structural files; migration files should be consulted for authoritative schema.

## Rationale

**Why a monorepo?** The repo README is explicit: seven previously separate repos were consolidated to reduce cross-repo dependency management and simplify CI. The redundant `openg2p-g2p-bridge-` prefix was stripped from internal folder names but Python package names and Docker image names were preserved to avoid breaking adopters.

**Why are connectors in a separate repo?** The pluggable connectors (bank, mapper, notification, geo, agency, warehouse) live in `g2p-bridge-connectors` by design — the core platform is meant to be consumed as a versioned library, not forked. Adopters extend the published Celery image and select their connector via config, so they never modify core. This is a deliberate extension-without-forking architecture.

**Why two separate APIs (partner vs bene-portal)?** The auth model differs fundamentally: PBMS callers present signed JWTs asserting program-level identity; beneficiaries authenticate with OpenID Connect tokens scoped to their own identity. Separating the APIs enforces this boundary at the routing layer.

**Why Celery?** Bank communication is inherently asynchronous and unreliable. Celery beat-producers schedule outbound payment dispatch; workers handle retries, status polling, and MT940 reconciliation processing outside the synchronous request/response cycle.

**Why MT940?** MT940 is the SWIFT standard for account statement delivery — a de-facto requirement for integration with traditional correspondent banks. Accepting it as a file upload (rather than API-to-API reconciliation) reflects the operational reality that many banks in deployment contexts deliver statements via SFTP or manual upload rather than API.

## State and lifecycle

The sources reveal two interlocking lifecycles, though exact state enum names are not fully visible from controller files alone:

**Disbursement Envelope:**
`CREATED` → (processing starts) → `ACTIVE` / `PENDING_PROCESSING` → `PROCESSED`
May transition laterally to `AMENDED` (before processing) or `CANCELLED` (before or during).

**Disbursement (individual):**
`PENDING` → `DISPATCHED_TO_BANK` → `PROCESSED` / `PAYMENT_SUCCESS` / `PAYMENT_FAILED`
May be `CANCELLED` while still in `PENDING`.

**Example Bank Payment Batch:**
`PENDING` → (Celery worker picks up) → completion state. The `PaymentStatus.PENDING` enum value is visible in the example bank's `initiate_payment` controller.

The bridge intentionally separates the PBMS-visible envelope status from the bank-visible batch status — a PBMS envelope may be `FULLY_CANCELLED` while the internal batch control reflects that some disbursements had already been dispatched.

## Dependencies

**Internal (OpenG2P):**
- `openg2p-fastapi-common` — base controller, DB engine context, JWT crypto utilities
- `openg2p-fastapi-auth` / `openg2p-fastapi-auth-models` — OpenID Connect auth for the bene-portal
- `openg2p-spar-models` — used by Celery workers (address/mapper resolution); see [[flow-bridge-spar-resolution]]
- `g2p-bridge-connectors` (sibling repo) — bank, mapper, notification, geo, agency, and warehouse connectors loaded at Celery image build time via `G2P_BRIDGE_CONNECTORS_REF`

**External:**
- PostgreSQL — primary data store for all state
- Celery broker (Redis or RabbitMQ, configurable) — async job queue for payment dispatch and reconciliation workers
- Financial service provider bank / payment rail — reached via connectors, not directly from core

## Cross-layer flows

- [[flow-bridge-spar-resolution]] — Bridge → SPAR Address Resolution Flow; Celery workers resolve beneficiary financial addresses through SPAR before dispatching payments
- Disbursement envelope creation and batch dispatch (PBMS → Bridge → bank connector → bank) — no flow page exists yet
- MT940 reconciliation (bank statement upload → Celery worker → accounting log matching → disbursement status update) — no flow page exists yet
- Beneficiary portal disbursement query (bene auth → bene-portal-api → Bridge DB) — no flow page exists yet

## Deployment shape

Two primary runtime services:
1. **API service** — FastAPI application serving the partner API and bene-portal API. Configured via environment variables exposed through each sub-module's `Settings` class.
2. **Celery service** — Workers and beat-producers. The Celery image is built separately and pulls connectors from `g2p-bridge-connectors` at image build time (not at runtime), controlled by the `G2P_BRIDGE_CONNECTORS_REF` build arg.

**Example bank** ships as optional additional services, toggled with `exampleBank.enabled` in the Helm values.

The consolidated Helm chart lives at `deployment/charts/openg2p-bridge`. Docker images are published with tags matching the git branch name or git tag of this repo. Python packages are **not on PyPI** — all images build from local in-repo source.

CI is scoped with `paths:` filters so changes to `core/` don't trigger example-bank builds and vice versa.

## Where to read deeper

- [`raw/repos/g2p-bridge/core/api-docs/generated/openapi.json`](https://github.com/OpenG2P/g2p-bridge/blob/develop/core/api-docs/generated/openapi.json) — full partner API spec with all schema definitions
- `raw/repos/g2p-bridge/core/partner-api/src/openg2p_g2p_bridge_partner_api/controllers/` — all five partner API controllers, showing auth pattern and error handling
- [`raw/repos/g2p-bridge/core/bene-portal-api/src/openg2p_g2p_bridge_bene_portal_api/controllers/disbursement.py`](https://github.com/OpenG2P/g2p-bridge/blob/develop/core/bene-portal-api/src/openg2p_g2p_bridge_bene_portal_api/controllers/disbursement.py) — bene-portal auth and query surface
- `raw/repos/g2p-bridge/example-bank/openg2p-example-bank-api/src/openg2p_example_bank_api/controllers/` — reference bank implementation, including USSD interface
- `raw/repos/g2p-bridge/deployment/` — Helm chart and values files for production topology
- `raw/repos/g2p-bridge/docker/` — Dockerfiles for API and Celery images
