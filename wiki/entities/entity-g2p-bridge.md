---
title: G2P Bridge
type: entity
slug: entity-g2p-bridge
commit_sha: d16e53249d3f54be7b7c6bf5e85cbf122d01d6ef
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
related:
  - entity-spar
  - flow-bridge-spar-resolution
tags:
  - payment
  - disbursement
  - g2p
  - bridge
  - cash-transfer
  - fintech
  - monorepo
  - celery
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/g2p-bridge/blob/d16e53249d3f54be7b7c6bf5e85cbf122d01d6ef/README.md
  - >-
    https://github.com/OpenG2P/g2p-bridge/blob/d16e53249d3f54be7b7c6bf5e85cbf122d01d6ef/core/api-docs/generated/openapi.json
  - >-
    https://github.com/OpenG2P/g2p-bridge/blob/d16e53249d3f54be7b7c6bf5e85cbf122d01d6ef/core/partner-api/src/openg2p_g2p_bridge_partner_api/controllers/__init__.py
  - >-
    https://github.com/OpenG2P/g2p-bridge/blob/d16e53249d3f54be7b7c6bf5e85cbf122d01d6ef/core/partner-api/src/openg2p_g2p_bridge_partner_api/controllers/disbursement_envelope.py
  - >-
    https://github.com/OpenG2P/g2p-bridge/blob/d16e53249d3f54be7b7c6bf5e85cbf122d01d6ef/core/partner-api/src/openg2p_g2p_bridge_partner_api/controllers/disbursement.py
  - >-
    https://github.com/OpenG2P/g2p-bridge/blob/d16e53249d3f54be7b7c6bf5e85cbf122d01d6ef/core/partner-api/src/openg2p_g2p_bridge_partner_api/controllers/disbursement_envelope_status.py
  - >-
    https://github.com/OpenG2P/g2p-bridge/blob/d16e53249d3f54be7b7c6bf5e85cbf122d01d6ef/core/partner-api/src/openg2p_g2p_bridge_partner_api/controllers/disbursement_status.py
  - >-
    https://github.com/OpenG2P/g2p-bridge/blob/d16e53249d3f54be7b7c6bf5e85cbf122d01d6ef/core/partner-api/src/openg2p_g2p_bridge_partner_api/controllers/account_statement.py
  - >-
    https://github.com/OpenG2P/g2p-bridge/blob/d16e53249d3f54be7b7c6bf5e85cbf122d01d6ef/core/bene-portal-api/src/openg2p_g2p_bridge_bene_portal_api/controllers/__init__.py
  - >-
    https://github.com/OpenG2P/g2p-bridge/blob/d16e53249d3f54be7b7c6bf5e85cbf122d01d6ef/core/bene-portal-api/src/openg2p_g2p_bridge_bene_portal_api/controllers/disbursement.py
  - >-
    https://github.com/OpenG2P/g2p-bridge/blob/d16e53249d3f54be7b7c6bf5e85cbf122d01d6ef/example-bank/openg2p-example-bank-api/src/openg2p_example_bank_api/controllers/__init__.py
  - >-
    https://github.com/OpenG2P/g2p-bridge/blob/d16e53249d3f54be7b7c6bf5e85cbf122d01d6ef/example-bank/openg2p-example-bank-api/src/openg2p_example_bank_api/controllers/block_funds.py
  - >-
    https://github.com/OpenG2P/g2p-bridge/blob/d16e53249d3f54be7b7c6bf5e85cbf122d01d6ef/example-bank/openg2p-example-bank-api/src/openg2p_example_bank_api/controllers/check_available_funds.py
  - >-
    https://github.com/OpenG2P/g2p-bridge/blob/d16e53249d3f54be7b7c6bf5e85cbf122d01d6ef/example-bank/openg2p-example-bank-api/src/openg2p_example_bank_api/controllers/initiate_payment.py
  - >-
    https://github.com/OpenG2P/g2p-bridge/blob/d16e53249d3f54be7b7c6bf5e85cbf122d01d6ef/example-bank/openg2p-example-bank-api/src/openg2p_example_bank_api/controllers/account_statement.py
  - >-
    https://github.com/OpenG2P/g2p-bridge/blob/d16e53249d3f54be7b7c6bf5e85cbf122d01d6ef/example-bank/openg2p-example-bank-api/src/openg2p_example_bank_api/controllers/ussd_controller.py
---
## Purpose

G2P Bridge is the payment execution layer that sits between a Programme Beneficiary Management System (PBMS) and the financial institutions that actually move money to beneficiaries. A PBMS determines who is entitled to receive how much; the bridge translates that decision into a structured payment instruction (a "disbursement envelope" containing individual "disbursements"), routes it to a bank or payment service provider via a pluggable connector, tracks execution status asynchronously, and provides reconciliation against bank statements. It is the only OpenG2P component that crosses the boundary between government program logic and financial rails.

## Public surface

The repository exposes three distinct API surfaces across two caller populations.

**Partner API** (`core/partner-api`) — the upstream interface consumed by PBMS integrations. ~10 POST endpoints across four tag groups: envelope management (create/amend/cancel an envelope), disbursement management (create/cancel individual payments within an envelope), status queries (envelope status, per-disbursement status, batch-control status), and account statement upload (MT940 file ingest for reconciliation). All endpoints are protected by `JWTSignatureValidator` from `openg2p_fastapi_partner_auth` — a partner-specific JWT scheme distinct from the standard user auth used elsewhere in the stack. The API is RPC-shaped, not REST. Full path and schema detail in `raw/repos/g2p-bridge/core/api-docs/generated/openapi.json`.

**Beneficiary Portal API** (`core/bene-portal-api`) — the downstream interface for beneficiaries to inspect their own payments. Two endpoints under `/disbursement`: retrieve all disbursements for the authenticated beneficiary, and a running summary through a given date. Uses `AuthFactory` (standard OpenG2P user auth), not the partner JWT scheme. The separation is meaningful: beneficiaries are authenticated individuals, not machine callers.

**Example Bank API** (`example-bank/`) — a reference implementation of the bank connector interface. Five endpoints: `check_funds`, `block_funds`, `initiate_payment`, `generate_account_statement`, and a USSD endpoint (`/ussd`) that lets a beneficiary check balance or recent transactions via a simulated USSD menu. This surface documents the contract that real bank connectors in `extensions/bank-connectors` must satisfy.

## Data model

The core data model revolves around a two-tier payment batch structure:

- **DisbursementEnvelope** — the top-level container for a program payment run. Carries the program reference, total amount, beneficiary count, and lifecycle state. One envelope per program per disbursement cycle.
- **Disbursement** — an individual beneficiary payment within an envelope. Carries beneficiary ID, account/token reference, amount, and its own execution status. Many disbursements per envelope.
- **DisbursementBatchControl** — a processing-batch record tracking which disbursements have been handed off to the bank connector in a given Celery worker batch. Bridges the gap between the synchronous API and the asynchronous worker pipeline.
- **AccountStatement** (core) — represents an uploaded MT940 bank statement pending reconciliation. Created on upload; processed asynchronously by a Celery worker.

The example bank exposes its own schema: `Account` (with book balance, available balance, blocked amount), `FundBlock` (a hold record linked to a block reference number), `InitiatePaymentBatchRequest` (the batch of payment instructions handed to the bank worker), and `AccountingLog` (the debit/credit ledger). These exist only to make the example bank behave like a real bank for integration testing.

Migration files are not present in the extracted structural files; for column-level schema detail, consult the models packages directly (`openg2p_g2p_bridge_models`, `openg2p_example_bank_models`).

## Rationale

**Monorepo consolidation from seven repos** — the README explicitly notes that this repo merges seven previously separate repositories. The stated goal is to keep each component's folder structure intact while enabling coordinated CI: image tags, Helm chart versions, and Python package builds all share a single git ref. The trade-off accepted is a larger repo with per-path CI filters instead of per-repo triggers.

**Envelope → disbursement two-tier model** — government cash transfer programs naturally operate in cycles: a program disburses funds in batches (program run → envelope) with individual payments (per-beneficiary → disbursement) within each batch. The two-tier model maps directly to this operational reality and allows an operator to cancel or amend an entire program run at the envelope level without touching individual disbursement records.

**Async Celery workers** — bank operations are slow, unreliable, and subject to rate limits. The sync API accepts instructions and returns immediately; Celery workers process them in the background. This decouples PBMS response latency from bank execution latency and allows retries without blocking the caller.

**Pluggable extensions layer** — `extensions/` contains connectors for bank integrations, mapper connectors (ID-to-account resolution via [[entity-spar]]), geo-resolvers, agency allocators, and notification connectors. The extension pattern isolates bank-specific and country-specific logic from core disbursement management, allowing deployments to swap connectors without modifying core.

**Packages not published to PyPI** — every Docker image builds Python packages from local in-repo source. This avoids version-coordination overhead between packages that always evolve together, at the cost of preventing external consumers from depending on a stable published API.

**MT940 for reconciliation** — banks typically deliver payment confirmation via SWIFT MT940 statement files rather than real-time callbacks. Accepting an MT940 upload is the pragmatic integration point for financial institutions that do not support webhooks or real-time APIs.

## State and lifecycle

**Disbursement envelope lifecycle:**
`CREATED → ACTIVE → CANCELLED` (amend is possible while ACTIVE; cancellation is terminal)

**Disbursement lifecycle:**
`PENDING → (processing by Celery worker) → SUCCESS | FAILED`

The `DisbursementBatchControl` record tracks which disbursements have been batched and sent to the bank; its status reflects the bank connector's acceptance of the batch, not the final payment outcome. Final outcome flows back via the reconciliation path (MT940 upload → Celery worker → update disbursement status).

The example bank models a simpler lifecycle for the bank side: `InitiatePaymentBatchRequest` starts as `PaymentStatus.PENDING` and is processed by its own Celery worker.

## Dependencies

**Internal (OpenG2P):**
- `openg2p-fastapi-common` — base controller, DB engine context, FastAPI app scaffolding
- `openg2p-fastapi-auth` / `openg2p-fastapi-partner-auth` — two distinct auth libraries for the two caller populations
- `openg2p-spar-models` — imported in Celery workers (mapper connector path); [[entity-spar]] is called for ID-to-account resolution during disbursement processing (see [[flow-bridge-spar-resolution]])

**External:**
- PostgreSQL — primary data store (async SQLAlchemy sessions throughout)
- Celery + message broker (Redis or RabbitMQ, broker URL configurable) — async task queue for payment processing and reconciliation workers
- FastAPI — HTTP framework

## Cross-layer flows

- PBMS-to-bank disbursement flow: PBMS calls Partner API to create envelope and disbursements → Celery beat producer schedules batch → Celery worker calls bank connector → bank processes payments → reconciliation via MT940 upload → Celery worker updates disbursement statuses — no flow page exists yet.
- Beneficiary self-service query: beneficiary authenticates via Bene Portal API and retrieves payment history — no flow page exists yet.
- [[flow-bridge-spar-resolution]] — disbursement worker resolves a beneficiary ID to a financial address by calling [[entity-spar]]'s mapper resolve API before instructing the sponsor bank.

## Deployment shape

Multiple services per environment: at minimum, the **Partner API**, the **Beneficiary Portal API**, the **Celery beat producer(s)** (scheduled task dispatchers), and **Celery worker(s)** (async payment processors). The example bank adds its own API and Celery pair. All containerised; Docker images are built from local source (not from PyPI) with image tags matching the repo git ref.

A single consolidated Helm chart at `deployment/charts/openg2p-bridge` covers the full stack. The example bank is bundled in the same chart and toggled via `exampleBank.enabled`. For the Docker build matrix see `.github/workflows/` (separate workflows for API images, Celery images, example bank images, and a sanity build).

## Where to read deeper

- `raw/repos/g2p-bridge/core/api-docs/generated/openapi.json` — full Partner API schema including request/response shapes and error codes
- `raw/repos/g2p-bridge/core/partner-api/src/openg2p_g2p_bridge_partner_api/controllers/` — controller signatures for the Partner API surface
- `raw/repos/g2p-bridge/core/bene-portal-api/src/openg2p_g2p_bridge_bene_portal_api/controllers/disbursement.py` — Bene Portal API endpoints
- `raw/repos/g2p-bridge/example-bank/openg2p-example-bank-api/src/openg2p_example_bank_api/controllers/` — example bank connector contract (what real bank connectors must implement)
- `raw/repos/g2p-bridge/README.md` — monorepo layout and CI workflow documentation
