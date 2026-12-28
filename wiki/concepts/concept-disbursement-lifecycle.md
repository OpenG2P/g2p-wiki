---
title: Disbursement Lifecycle
type: concept
slug: concept-disbursement-lifecycle
sources:
  - raw/repos/g2p-bridge-connectors/README.md
  - raw/repos/bene-360-api/README.md
related:
  - concept-openg2p-modules
  - concept-openg2p-platform
  - concept-openg2p-stack
  - entity-g2p-bridge-connectors
  - entity-bene-360-api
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
updated: 2026-12-28T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/g2p-bridge-connectors/blob/2ff7e8ba2f3d1f7e15ca37c482383ba2e256d64b/README.md
  - >-
    https://github.com/OpenG2P/bene-360-api/blob/08e7e34d2e0139ba148f450f70b9d677ba58a9d8/README.md
cross_input_hash: bd19de396765923143f249919d25a770aaf0917da7bd76f5984934951e58cb39
---
## Definition

The OpenG2P disbursement lifecycle is the end-to-end flow by which a payment order from a PBMS programme becomes a settled transfer in a beneficiary's financial account. It is owned by the G2P Bridge (the orchestration core) and [[entity-g2p-bridge-connectors]] (the pluggable adapters). The lifecycle uses a two-level data model: `DisbursementEnvelope` (the programme payment batch) containing individual `Disbursement` records (one per beneficiary). All bank processing is asynchronous — the Bridge Partner API returns immediately on envelope creation; Celery workers handle the rest. From the aggregation perspective, [[entity-bene-360-api]] defines the response contract for a cross-system beneficiary view that spans this lifecycle: `programs[].disbursements[]` carries PBMS-managed programme disbursement entries, while `bridgeProcessing[]` (flat, keyed by `disbursementEnvelopeId`) carries Bridge-managed processing state — with the two joined by ID rather than nested to avoid duplicating envelope data per beneficiary.

**Note on evidence gaps:** The entity page for the G2P Bridge core (`entity-g2p-bridge`) was not included in this synthesis batch's entity inputs. The lifecycle description below is sourced from [[entity-g2p-bridge-connectors]], [[entity-bene-360-api]], and confirmed gitbook documentation ([[source-gitbook-g2p-bridge-readme]], [[source-gitbook-g2p-bridge-features-scaling-for-high-volumes]], [[source-gitbook-g2p-bridge-features-cash-goods-and-services]], [[source-gitbook-g2p-bridge-development-testing-api-walkthrough]]). Claims about the Bridge core service's internal architecture should be verified against the `entity-g2p-bridge` page when available.

## Where it appears

- **G2P Bridge core** (`entity-g2p-bridge`) — envelope and disbursement lifecycle, bank connector dispatch, MT940 reconciliation, Beneficiary Portal API for beneficiary statement queries; the core orchestration service. See [[source-gitbook-g2p-bridge-readme]].
- [[entity-g2p-bridge-connectors]] — bank, mapper (SPAR), notification (Novu), geo-resolver, agency-allocator, warehouse-allocator interfaces and reference implementations; the place all deployment variation lives.
- [[entity-bene-360-api]] — schema-only package defining the cross-system beneficiary aggregation contract, grounding `bridge:` vocabulary in `g2p-bridge/core/models` names (`DisbursementBatchControl`, `EnvelopeBatchStatusForCash`, `DisbursementBatchControlGeo`, `DisbursementRecon`) and defining a discriminated union of three workflow types (`DigitalCashWorkflow`, `PhysicalCashWorkflow`, `GoodsWorkflow`).
- [[source-gitbook-g2p-bridge-features-scaling-for-high-volumes]] — async design rationale and scale model; why REST accepts batches and Celery does the work.
- [[source-gitbook-g2p-bridge-features-cash-goods-and-services]] — five commodity/service disbursement types and their connector combinations.
- [[source-gitbook-g2p-bridge-development-testing-api-walkthrough]] — Postman walkthrough of the full disbursement flow with 25 synthetic beneficiaries.

## Variants and decisions

**Six-stage lifecycle:**
1. **Envelope creation** — PBMS calls `POST /create_disbursement_envelope`; Bridge records the batch and begins stage processing asynchronously. The caller receives a synchronous acceptance confirmation, not a processing-complete signal.
2. **ID-to-account resolution** — Celery worker calls the mapper connector (reference implementation: `SPARMapper` in [[entity-g2p-bridge-connectors]]) to resolve each beneficiary ID to a financial address via SPAR. See [[flow-bridge-spar-resolution]].
3. **Fund blocking** — if the sponsor bank supports it, the bank connector calls `block_funds` on the bank API to reserve `available_balance` before the payment instruction is sent. A `FundBlock` record tracks the reservation.
4. **Payment dispatch** — bank connector calls `initiate_payment` on the sponsor bank API; `DisbursementBatchControl` records track async processing state per envelope. PBMS can poll `POST /get_disbursement_batch_control` to check progress.
5. **Reconciliation** — operator uploads an MT940 SWIFT bank statement via `POST /upload_mt940`; the Bridge matches transactions to `Disbursement` records and closes them. This is the only non-JSON file-upload endpoint in the partner surface — MT940 is a fixed-width SWIFT format produced by sponsor banks.
6. **Notification** — notification connector (reference implementation: `NovuNotifier` in [[entity-g2p-bridge-connectors]]) alerts beneficiaries after successful settlement.

**Three workflow discriminated union types (from [[entity-bene-360-api]]):**  
The `bridgeProcessing[].workflow` field in the Beneficiary-360 response schema is a discriminated union matching the actual `g2p-bridge` model variants:
- **`DigitalCashWorkflow`** — bank transfer path; uses bank connector + SPARMapper.
- **`PhysicalCashWorkflow`** — field-agent distribution path; uses geo-resolver + agency-allocator.
- **`GoodsWorkflow`** — goods/services delivery path; uses warehouse-allocator.

These three types map to the five commodity/service disbursement types described in [[source-gitbook-g2p-bridge-features-cash-goods-and-services]]: digital cash uses `DigitalCashWorkflow`; physical cash uses `PhysicalCashWorkflow`; goods, services, and combinations use `GoodsWorkflow` variants.

**Config-driven connector selection.** Every variation from one country or institution to another is expressed as a connector implementation in [[entity-g2p-bridge-connectors]], selected entirely by configuration (`…_IMPL` / `…_IMPLS` env vars). Swapping a bank integration, notification provider, or ID mapper is an env var change, not a code change. Two dispatch patterns exist: **keyed** (bank, geo-resolver) where a `{key: dotted-class-path}` map lets one deployment support multiple banks or registries simultaneously, and **single-impl** (mapper, notification, agency, warehouse) where one configured class handles all calls.

**Additive custom connector pattern.** Adopters who need a country-specific bank integration build a **derived image**: a minimal `FROM openg2p/openg2p-bridge-celery:<version>` Dockerfile that installs only their connector package and sets the relevant `…_IMPL` env var. The Bridge core product is never forked; variation is entirely in the connector layer.

**Partial success via `meta.warnings[]` (Beneficiary-360 contract).** The [[entity-bene-360-api]] schema formalises the partial-success pattern already present in the Bridge: when one downstream source (a registry, PBMS, or Bridge endpoint) fails or times out during a fan-out call, the response carries best-effort data for the remaining sources and reports the degraded source in `meta.warnings[]`. This avoids surfacing a 5xx when only one source is unavailable.

**PBMS vs. Bridge boundary in the aggregation contract.** [[entity-bene-360-api]] makes the PBMS/Bridge split explicit: `programs[].disbursements[]` is owned by PBMS (programme-level disbursement cycles/envelopes); `bridgeProcessing[]` is owned by Bridge (per-envelope processing state). The join key is `disbursementEnvelopeId`, not nesting — keeping Bridge processing details flat avoids duplicating the same envelope object once per beneficiary.

## Related concepts

- [[concept-openg2p-modules]] — the PBMS module that initiates disbursements and the Bridge that processes them
- [[concept-openg2p-platform]] — the DPI positioning of G2P Bridge as a standalone DPI component between benefit systems and payment rails
- [[concept-openg2p-stack]] — Celery with Redis broker, FastAPI, Kubernetes/Helm deployment model used by Bridge
