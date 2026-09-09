---
title: Disbursement Lifecycle
type: concept
slug: concept-disbursement-lifecycle
sources:
  - raw/repos/g2p-bridge/README.md
  - raw/repos/g2p-bridge/core/api-docs/generated/openapi.json
  - >-
    raw/repos/g2p-bridge/core/partner-api/src/openg2p_g2p_bridge_partner_api/controllers/disbursement_envelope.py
  - >-
    raw/repos/g2p-bridge/core/partner-api/src/openg2p_g2p_bridge_partner_api/controllers/disbursement.py
  - >-
    raw/repos/g2p-bridge/core/partner-api/src/openg2p_g2p_bridge_partner_api/controllers/disbursement_envelope_status.py
  - >-
    raw/repos/g2p-bridge/core/partner-api/src/openg2p_g2p_bridge_partner_api/controllers/account_statement.py
  - raw/repos/g2p-bridge-connectors/README.md
related:
  - concept-openg2p-modules
  - concept-openg2p-platform
  - concept-openg2p-stack
  - entity-g2p-bridge
  - entity-g2p-bridge-connectors
  - comparison-g2p-bridge-architecture
  - source-gitbook-g2p-bridge-readme
  - source-gitbook-g2p-bridge-features-scaling-for-high-volumes
  - source-gitbook-g2p-bridge-features-cash-goods-and-services
  - source-gitbook-g2p-bridge-development-testing-api-walkthrough
tags:
  - disbursement
  - payment
  - bridge
  - g2p
  - envelope
  - celery
  - mt940
  - reconciliation
  - spar
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_urls:
  - >-
    https://github.com/OpenG2P/g2p-bridge/blob/4bcae93fcd9b7c82f280f189c8f52441ff07e36b/README.md
  - >-
    https://github.com/OpenG2P/g2p-bridge/blob/4bcae93fcd9b7c82f280f189c8f52441ff07e36b/core/api-docs/generated/openapi.json
  - >-
    https://github.com/OpenG2P/g2p-bridge/blob/4bcae93fcd9b7c82f280f189c8f52441ff07e36b/core/partner-api/src/openg2p_g2p_bridge_partner_api/controllers/disbursement_envelope.py
  - >-
    https://github.com/OpenG2P/g2p-bridge/blob/4bcae93fcd9b7c82f280f189c8f52441ff07e36b/core/partner-api/src/openg2p_g2p_bridge_partner_api/controllers/disbursement.py
  - >-
    https://github.com/OpenG2P/g2p-bridge/blob/4bcae93fcd9b7c82f280f189c8f52441ff07e36b/core/partner-api/src/openg2p_g2p_bridge_partner_api/controllers/disbursement_envelope_status.py
  - >-
    https://github.com/OpenG2P/g2p-bridge/blob/4bcae93fcd9b7c82f280f189c8f52441ff07e36b/core/partner-api/src/openg2p_g2p_bridge_partner_api/controllers/account_statement.py
  - >-
    https://github.com/OpenG2P/g2p-bridge-connectors/blob/811d31fd753afb59d7125905aac05e7b8188f3dc/README.md
---
## Definition

The OpenG2P disbursement lifecycle is the end-to-end flow by which a payment order from a PBMS programme becomes a settled transfer in a beneficiary's financial account. It is owned by [[entity-g2p-bridge]] (the orchestration core) and [[entity-g2p-bridge-connectors]] (the pluggable adapters). The lifecycle uses a two-level data model: `DisbursementEnvelope` (the programme payment batch) containing individual `Disbursement` records (one per beneficiary). All bank processing is asynchronous — the Bridge Partner API returns immediately on envelope creation; Celery workers handle the rest.

## Where it appears

- [[entity-g2p-bridge]] — envelope and disbursement lifecycle, bank connector dispatch, MT940 reconciliation, Bene Portal API for beneficiary statement queries
- [[entity-g2p-bridge-connectors]] — bank, mapper (SPAR), notification (Novu), geo-resolver, agency-allocator, warehouse-allocator interfaces and reference implementations
- [[source-gitbook-g2p-bridge-features-scaling-for-high-volumes]] — async design rationale and scale model
- [[source-gitbook-g2p-bridge-features-cash-goods-and-services]] — five commodity/service disbursement types
- [[source-gitbook-g2p-bridge-development-testing-api-walkthrough]] — Postman walkthrough of the full disbursement flow with 25 synthetic beneficiaries

## Variants and decisions

**Six-stage lifecycle:**
1. **Envelope creation** — PBMS calls `POST /create_disbursement_envelope`; Bridge records the batch and begins stage processing asynchronously. PBMS receives a synchronous confirmation that the envelope was accepted, not that it was processed.
2. **ID-to-account resolution** — Celery worker calls the mapper connector (reference impl: `SPARMapper` in [[entity-g2p-bridge-connectors]]) to resolve each beneficiary ID to a financial address via SPAR.
3. **Fund blocking** — if the sponsor bank supports it, the bank connector calls `block_funds` on the bank API to reserve `available_balance` before the payment instruction is sent. A `FundBlock` record tracks the reservation.
4. **Payment dispatch** — bank connector calls `initiate_payment` on the sponsor bank API; `DisbursementBatchControl` records track async processing state. PBMS can poll `POST /get_disbursement_batch_control` to check progress.
5. **Reconciliation** — operator uploads an MT940 SWIFT bank statement via `POST /upload_mt940`; the Bridge matches transactions to `Disbursement` records and closes them. This is the only non-JSON file-upload endpoint in the partner surface.
6. **Notification** — notification connector (reference impl: `NovuNotifier`) sends disbursement status messages to beneficiaries after settlement.

**Disbursement types** ([[source-gitbook-g2p-bridge-features-cash-goods-and-services]]): digital cash transfer (bank/mobile money), physical cash via field agents (agency connector), goods (warehouse connector), services, and combinations. The connector dispatch mechanism handles routing to the correct fulfilment path.

**Connector extension without forking**: Adopters never fork the Bridge core. A custom bank connector is a Python class implementing `BankConnectorInterface`, packaged and pip-installed into a derived Celery Docker image. The active connector is selected via env vars at runtime — visible and auditable from the Helm values file. See [[comparison-g2p-bridge-architecture]] for the full split.

**MT940 reconciliation trade-off**: Choosing MT940 (SWIFT bank statement format) over real-time payment callbacks makes the Bridge compatible with banks that support standard statement formats but not modern API push. The cost is a delayed reconciliation loop and an operator action (file upload) rather than an automated callback. This is a deliberate pragmatic choice for bank integration breadth.

**Envelope amendment and cancellation**: Before processing begins, PBMS can amend or cancel an envelope. Once the Celery worker has started processing individual disbursements, amendment is no longer possible — the status machine enforces this.

**Two-tier auth**: The Partner API (PBMS → Bridge) uses `JWTSignatureValidator` from `openg2p_fastapi_partner_auth` — programme-level signed JWT, machine-to-machine. The Bene Portal API (beneficiary → Bridge) uses standard `AuthFactory` user auth. Different trust models for different callers on the same service.

## Related concepts

- [[concept-openg2p-modules]]
- [[concept-openg2p-platform]]
- [[entity-g2p-bridge]]
- [[entity-g2p-bridge-connectors]]
- [[comparison-g2p-bridge-architecture]]
