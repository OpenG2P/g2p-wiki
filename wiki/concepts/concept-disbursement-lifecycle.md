---
title: Disbursement Lifecycle
type: concept
slug: concept-disbursement-lifecycle
sources:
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
updated: 2026-12-19T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/g2p-bridge-connectors/blob/2ff7e8ba2f3d1f7e15ca37c482383ba2e256d64b/README.md
cross_input_hash: 28eb4982a1c3cff58098816cfba6447a8c7a9cdd4675c1f55b0c10c30f3126d7
---
## Definition

The OpenG2P disbursement lifecycle is the end-to-end flow by which a payment order from a PBMS programme becomes a settled transfer in a beneficiary's financial account. It is owned by [[entity-g2p-bridge]] (the orchestration core) and [[entity-g2p-bridge-connectors]] (the pluggable adapters). The lifecycle uses a two-level data model: `DisbursementEnvelope` (the programme payment batch) containing individual `Disbursement` records (one per beneficiary). All bank processing is asynchronous — the Bridge Partner API returns immediately on envelope creation; Celery workers handle the rest. This page is derived primarily from [[entity-g2p-bridge-connectors]] and confirmed gitbook documentation; the entity-g2p-bridge canonical source paths were not included in this synthesis batch's input set.

## Where it appears

- [[entity-g2p-bridge]] — envelope and disbursement lifecycle, bank connector dispatch, MT940 reconciliation, Beneficiary Portal API for beneficiary statement queries; the core orchestration service
- [[entity-g2p-bridge-connectors]] — bank, mapper (SPAR), notification (Novu), geo-resolver, agency-allocator, warehouse-allocator interfaces and reference implementations; the place all deployment variation lives
- [[source-gitbook-g2p-bridge-features-scaling-for-high-volumes]] — async design rationale and scale model; why REST accepts batches and Celery does the work
- [[source-gitbook-g2p-bridge-features-cash-goods-and-services]] — five commodity/service disbursement types and their connector combinations
- [[source-gitbook-g2p-bridge-development-testing-api-walkthrough]] — Postman walkthrough of the full disbursement flow with 25 synthetic beneficiaries
- [[source-gitbook-g2p-bridge-readme]] — G2P Bridge overview and DPI positioning

## Variants and decisions

**Six-stage lifecycle:**
1. **Envelope creation** — PBMS calls `POST /create_disbursement_envelope`; Bridge records the batch and begins stage processing asynchronously. The caller receives a synchronous acceptance confirmation, not a processing-complete signal.
2. **ID-to-account resolution** — Celery worker calls the mapper connector (reference impl: `SPARMapper` in [[entity-g2p-bridge-connectors]]) to resolve each beneficiary ID to a financial address via SPAR.
3. **Fund blocking** — if the sponsor bank supports it, the bank connector calls `block_funds` on the bank API to reserve `available_balance` before the payment instruction is sent. A `FundBlock` record tracks the reservation.
4. **Payment dispatch** — bank connector calls `initiate_payment` on the sponsor bank API; `DisbursementBatchControl` records track async processing state per envelope. PBMS can poll `POST /get_disbursement_batch_control` to check progress.
5. **Reconciliation** — operator uploads an MT940 SWIFT bank statement via `POST /upload_mt940`; the Bridge matches transactions to `Disbursement` records and closes them. This is the only non-JSON file-upload endpoint in the partner surface — MT940 is a fixed-width SWIFT format produced by sponsor banks, not structured JSON.
6. **Notification** — notification connector (reference impl: `NovuNotifier` in [[entity-g2p-bridge-connectors]]) alerts beneficiaries after successful settlement.

**Five commodity/service disbursement types**: Digital cash (bank transfer), physical cash (field-agent distribution), goods, services, and combinations. Each type routes through different connector combinations: digital cash uses bank + mapper connectors; physical cash uses geo-resolver + agency-allocator; goods/services use warehouse-allocator. See [[source-gitbook-g2p-bridge-features-cash-goods-and-services]].

**Config-driven connector selection**: Every variation from one country or institution to another is expressed as a connector implementation in [[entity-g2p-bridge-connectors]], selected entirely by configuration (`…_IMPL` / `…_IMPLS` env vars). Swapping a connector is an env var change, not a code change, taking effect on the next Celery worker restart. The Bridge core is a standard, versioned product that is not forked by adopters.

**Fail-at-stage, not fail-the-batch**: Each stage failure is recorded per disbursement line. A failed ID-resolution for one beneficiary does not block the rest of the envelope from processing. PBMS can poll for per-envelope progress.

**Non-JSON MT940 reconciliation**: The MT940 upload endpoint is intentionally a file upload rather than a structured API call because MT940 is produced by sponsor banks in a fixed-width SWIFT format. The Bridge parses it and matches by transaction reference.

**SPAR for ID-to-account mapping**: The reference `SPARMapper` connector resolves beneficiary IDs to financial addresses via the Social Payments Account Registry Address Resolution service. Deployments using a different ID-to-account resolution service provide a custom connector implementation without touching Bridge core.

**Custom connectors via derived image**: Adopters who need a custom connector build a `FROM openg2p/openg2p-bridge-celery:<version>` derived image that installs only their connector package and sets the relevant env var. The standard Bridge Helm chart is used as-is, with only the Celery image tag overridden.

## Related concepts

- [[concept-openg2p-modules]]
- [[concept-openg2p-stack]]
