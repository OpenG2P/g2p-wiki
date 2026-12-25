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
  - entity-g2p-bridge-connectors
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
updated: 2026-12-25T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/g2p-bridge-connectors/blob/2ff7e8ba2f3d1f7e15ca37c482383ba2e256d64b/README.md
cross_input_hash: 50a627e5768c3bf765c91e3a5b2cd14dfe9fe376335089225833998ecd24a6eb
---
## Definition

The OpenG2P disbursement lifecycle is the end-to-end flow by which a payment order from a PBMS programme becomes a settled transfer in a beneficiary's financial account. It is owned by the G2P Bridge (the orchestration core) and [[entity-g2p-bridge-connectors]] (the pluggable adapters). The lifecycle uses a two-level data model: `DisbursementEnvelope` (the programme payment batch) containing individual `Disbursement` records (one per beneficiary). All bank processing is asynchronous — the Bridge Partner API returns immediately on envelope creation; Celery workers handle the rest.

**Note on evidence gaps:** The entity page for the G2P Bridge core (`entity-g2p-bridge`) was not included in this synthesis batch's entity inputs. The lifecycle description below is sourced from [[entity-g2p-bridge-connectors]] and confirmed gitbook documentation ([[source-gitbook-g2p-bridge-readme]], [[source-gitbook-g2p-bridge-features-scaling-for-high-volumes]], [[source-gitbook-g2p-bridge-features-cash-goods-and-services]], [[source-gitbook-g2p-bridge-development-testing-api-walkthrough]]). Claims about the Bridge core service's internal architecture should be verified against the `entity-g2p-bridge` page when available.

## Where it appears

- **G2P Bridge core** (`entity-g2p-bridge`) — envelope and disbursement lifecycle, bank connector dispatch, MT940 reconciliation, Beneficiary Portal API for beneficiary statement queries; the core orchestration service. See [[source-gitbook-g2p-bridge-readme]].
- [[entity-g2p-bridge-connectors]] — bank, mapper (SPAR), notification (Novu), geo-resolver, agency-allocator, warehouse-allocator interfaces and reference implementations; the place all deployment variation lives
- [[source-gitbook-g2p-bridge-features-scaling-for-high-volumes]] — async design rationale and scale model; why REST accepts batches and Celery does the work
- [[source-gitbook-g2p-bridge-features-cash-goods-and-services]] — five commodity/service disbursement types and their connector combinations
- [[source-gitbook-g2p-bridge-development-testing-api-walkthrough]] — Postman walkthrough of the full disbursement flow with 25 synthetic beneficiaries

## Variants and decisions

**Six-stage lifecycle:**
1. **Envelope creation** — PBMS calls `POST /create_disbursement_envelope`; Bridge records the batch and begins stage processing asynchronously. The caller receives a synchronous acceptance confirmation, not a processing-complete signal.
2. **ID-to-account resolution** — Celery worker calls the mapper connector (reference implementation: `SPARMapper` in [[entity-g2p-bridge-connectors]]) to resolve each beneficiary ID to a financial address via SPAR.
3. **Fund blocking** — if the sponsor bank supports it, the bank connector calls `block_funds` on the bank API to reserve `available_balance` before the payment instruction is sent. A `FundBlock` record tracks the reservation.
4. **Payment dispatch** — bank connector calls `initiate_payment` on the sponsor bank API; `DisbursementBatchControl` records track async processing state per envelope. PBMS can poll `POST /get_disbursement_batch_control` to check progress.
5. **Reconciliation** — operator uploads an MT940 SWIFT bank statement via `POST /upload_mt940`; the Bridge matches transactions to `Disbursement` records and closes them. This is the only non-JSON file-upload endpoint in the partner surface — MT940 is a fixed-width SWIFT format produced by sponsor banks, not structured JSON.
6. **Notification** — notification connector (reference implementation: `NovuNotifier` in [[entity-g2p-bridge-connectors]]) alerts beneficiaries after successful settlement.

**Five commodity/service disbursement types:** Digital cash (bank transfer), physical cash (field-agent distribution), goods, services, and combinations. Each type routes through different connector combinations: digital cash uses bank + mapper connectors; physical cash uses geo-resolver + agency-allocator; goods/services use warehouse-allocator. See [[source-gitbook-g2p-bridge-features-cash-goods-and-services]].

**Config-driven connector selection:** Every variation from one country or institution to another is expressed as a connector implementation in [[entity-g2p-bridge-connectors]], selected entirely by configuration (`…_IMPL` / `…_IMPLS` env vars). Swapping a connector is an env var change, not a code change, taking effect on the next Celery worker restart. Adopters who need a custom bank integration build a minimal derived image (`FROM openg2p/openg2p-bridge-celery:<version>`) that installs only their connector package — the standard Bridge core images are never modified.

**Two connector dispatch patterns:** Bank and geo-resolver connectors use a **keyed** dispatch pattern — a `{key: dotted-class-path}` map lets one deployment support multiple banks or registries simultaneously. Mapper, notification, agency, and warehouse connectors use a **single-impl** pattern — one configured class handles all calls. This reflects the reality that multi-bank deployments are common while most deployments have a single notification provider.

**Bridge core as a versioned, non-forked product:** The G2P Bridge core is designed to be consumed as a versioned open-source product — adopters must not fork it. All deployment variation is expressed via connectors. This design contract means core improvements and security patches flow to all deployments without requiring reintegration work by adopters.

**Async Celery architecture at scale:** Upstream PBMS submits disbursement batches via a synchronous REST API; Celery workers handle all subsequent processing asynchronously. This decouples the upstream MIS from bank response latency and allows horizontal scaling of workers independently of the API tier. See [[source-gitbook-g2p-bridge-features-scaling-for-high-volumes]].

**SPAR integration for ID-to-account mapping:** The `SPARMapper` reference implementation in [[entity-g2p-bridge-connectors]] resolves beneficiary functional IDs to financial addresses by calling the SPAR Address Resolution service. This is the standard path; deployments that use a different ID-to-account resolution service replace `SPARMapper` with a custom implementation of `MapperInterface` without touching core.

## Related concepts

- [[concept-openg2p-modules]] — G2P Bridge is one of the four core OpenG2P modules; it connects PBMS to Disbursement Service Providers
- [[concept-openg2p-platform]] — DPI positioning of G2P Bridge as a standard, country-agnostic disbursement infrastructure component
- [[concept-openg2p-stack]] — Python/FastAPI API tier, Celery workers, Redis broker, PostgreSQL — the technology choices that power the lifecycle
