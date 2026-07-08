---
title: 'G2P Bridge Celery: Asynchronous Background Processing Design'
type: source
slug: source-gitbook-products-g2p-bridge-design-specifications-celery
sources:
  - gitbook/products/g2p-bridge/design-specifications/celery.md
related:
  - entity-g2p-bridge
  - entity-pbms
  - entity-spar
tags:
  - g2p-bridge
  - celery
  - async
  - background-processing
  - disbursement
  - architecture
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: a557c26b2582012089455784e8f91b6e929af859935f49c04f438f27b2c0cfa6
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/g2p-bridge/design-specifications/celery
---
## Origin

GitBook design specification page at `gitbook/products/g2p-bridge/design-specifications/celery.md`, documenting the asynchronous background processing architecture for the G2P Bridge platform.

## Summary

The G2P Bridge uses a two-module Celery architecture to handle all asynchronous disbursement processing: `openg2p-g2p-bridge-celery-beat-producers` periodically polls the database for pending work and dispatches tasks to a Redis queue, while `openg2p-g2p-bridge-celery-workers` consumes those tasks and executes business logic. Both modules ship as a single Docker image configured via Helm to run in either beat or worker mode. The system defines 11 task pairs covering the full disbursement lifecycle — from financial address resolution and fund blocking through geographic allocation, agency/warehouse assignment, notifications, payment initiation, and MT940 bank statement reconciliation. Each task pair follows an identical PENDING → PROCESSING → PROCESSED/ERROR state machine with configurable retry limits (default 3 attempts) and stale-task recovery for crash resilience.

## Key claims

- Two complementary modules: beat producers (DB polling + queue dispatch) and workers (business logic execution), both packaged as one Docker image.
- Message broker and result backend are both Redis; the single worker queue is named `g2p_bridge_celery_worker_tasks`.
- Workers hold dual DB connections: one to the G2P Bridge DB and one to the PBMS DB (program/agency/warehouse data).
- Eleven beat tasks run on configurable intervals (default 3600 seconds each); `no_of_tasks_to_process` (default 2) limits tasks dispatched per beat cycle.
- The disbursement processing pipeline is strictly ordered: mapper resolution → check funds → block funds → geo resolution → agency/warehouse allocation → notifications (warehouse → agency → beneficiary) → disburse funds → MT940 reconciliation.
- All tasks share a five-state lifecycle: PENDING, PROCESSING, PROCESSED, ERROR, NOT_APPLICABLE.
- Stale-task recovery resets records stuck in PROCESSING beyond `task_stale_threshold_minutes` (default 60) back to PENDING; currently implemented only in the mapper resolution producer.
- Workers integrate with six extension module families via factory pattern: AgencyAllocatorFactory, WarehouseAllocatorFactory, GeoResolverFactory, MapperFactory, bank connectors, and notification connectors (Novu).
- Mapper resolution uses async/await for non-blocking SPAR calls; all other workers are synchronous.
- Financial address types supported: bank account (account number + bank/branch code), mobile wallet (phone + provider), email wallet (email + provider).
- For CASH_PHYSICAL benefit type, agency allocation worker directly sets `sponsor_bank_dispatch_status = PENDING` to trigger payment initiation.
- `suppress_notifications` config flag skips notification delivery by setting status directly to PROCESSED.
- Beat scheduler must run as a single instance; workers can scale horizontally.

## Terminology introduced

- **Beat producer**: Celery Beat task that polls the DB for PENDING records and dispatches work items to the worker queue.
- **Worker**: Celery task that receives a record ID from the queue and executes the associated business logic.
- **DisbursementBatchControl**: Primary DB model tracking batch-level processing status across multiple lifecycle stages.
- **DisbursementEnvelope**: Container grouping disbursements for a single scheduled payout event.
- **EnvelopeBatchStatusForCash**: Separate status-tracking model for cash-specific fund availability and blocking states.
- **DisbursementResolutionFinancialAddress**: Table storing resolved financial addresses (bank/mobile/email) per disbursement.
- **DisbursementBatchControlGeo**: Table storing geographic zone and agency/warehouse allocation results per batch.
- **MT940**: ISO standard format for bank statement files; processed to reconcile completed disbursements against bank confirmations.
- **fa_resolution_status**: Status field on DisbursementBatchControl tracking financial address resolution progress.
- **MapperFactory / SPAR mapper**: Abstraction layer for calling the SPAR financial address registry to resolve beneficiary payment addresses.
- **task_stale_threshold_minutes**: Config threshold after which a PROCESSING record is reset to PENDING, recovering from worker crashes.
- **no_of_tasks_to_process**: Per-beat-cycle cap on how many records are dispatched to the queue, controlling throughput.

## Cross-references

- G2P Bridge platform (parent product)
- SPAR (Social Protection Account Registry) — used for financial address resolution via mapper integration
- PBMS (Program and Benefit Management System) — source of agency, warehouse, and program data
- Novu notification platform — used by warehouse, agency, and beneficiary notification workers
- Keycloak / OAuth — used for authenticated requests from workers to external services
- Key Manager service — used for JWT signing in mapper requests
- Redis — message broker and result backend
- PostgreSQL — dual DB connections (G2P Bridge DB and PBMS DB)
- Extension modules: openg2p-g2p-bridge-agency-allocator, openg2p-g2p-bridge-warehouse-allocator, openg2p-g2p-bridge-geo-resolver, openg2p-g2p-bridge-mapper-connectors, openg2p-g2p-bridge-bank-connectors, openg2p-g2p-bridge-notification-connectors

## Notes for synthesis

- The stale-task recovery logic is described only for the mapper resolution producer; it is unclear whether other task producers also implement this pattern or if it is intentionally limited. Entity synthesis should flag this gap.
- The data flow diagram places "Disburse Funds from Bank" after notifications, but the CASH_PHYSICAL branch in agency allocation directly sets `sponsor_bank_dispatch_status = PENDING` — suggesting an alternative trigger path for physical cash that bypasses or parallels the notification ordering. This warrants cross-checking against the broader entity model.
- The source does not document what triggers the creation of a DisbursementEnvelope upstream; entity synthesis should seek the entry-point API or service that initiates the pipeline.
- `process_future_disbursement_schedules` config controls whether fund-check tasks look only at today's schedules or future ones; the semantics of this flag for the other task types are unspecified.
