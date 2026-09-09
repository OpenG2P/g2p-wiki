---
title: 'G2P Bridge Celery: Async Background Processing Design'
type: source
slug: source-gitbook-products-g2p-bridge-design-specifications-celery
sources:
  - gitbook/products/g2p-bridge/design-specifications/celery.md
related: []
tags:
  - g2p-bridge
  - celery
  - async
  - background-processing
  - disbursement
  - design
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: ad7fda59a836966b16b92c86435efbf5ab23b9f8a2877bf8cd8c8fe2dcfca17e
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/g2p-bridge/design-specifications/celery
---
## Origin

GitBook design specification page at `gitbook/products/g2p-bridge/design-specifications/celery.md`, documenting the asynchronous background task processing architecture of the G2P Bridge platform.

## Summary

G2P Bridge uses Celery with Redis as the message broker to orchestrate the entire disbursement lifecycle through asynchronous background tasks. The system is split into two complementary modules: `openg2p-g2p-bridge-celery-beat-producers` (polls the database for pending work and dispatches tasks) and `openg2p-g2p-bridge-celery-workers` (consumes tasks and executes business logic). Both ship as a single Docker image, run in beat or worker mode via Helm configuration. There are 11 task pairs, each handling one stage of disbursement processing — from financial address resolution through funds management, geographic routing, agency/warehouse allocation, notifications, and MT940 bank statement reconciliation. All tasks share a common retry pattern with configurable max attempts (default: 3) and a stale-task recovery mechanism that resets tasks stuck in PROCESSING beyond a threshold.

## Key claims

- Two modules coexist in the `g2p-bridge` monorepo under `core/celery-beat-producers/` and `core/celery-workers/`, packaged as one Docker image (`openg2p/openg2p-bridge-celery`).
- Redis is both the message broker and result backend; the worker queue name is `g2p_bridge_celery_worker_tasks`.
- Workers maintain dual database connections: `db_engine_bridge` (G2P Bridge DB) and `db_engine_pbms` (PBMS DB for agency/warehouse/program data).
- Beat producers run on a configurable schedule (all default to 3600 seconds / 1 hour) and process `no_of_tasks_to_process` records per cycle (default: 2).
- The canonical task lifecycle state machine is: `PENDING → PROCESSING → PROCESSED` on success, or retry back to `PENDING` (up to max attempts) then `ERROR`.
- Stale task recovery resets records stuck in `PROCESSING` beyond `task_stale_threshold_minutes` (default: 60) back to `PENDING`; currently only mapper resolution implements this explicitly.
- The 11 task pairs implement a sequenced disbursement pipeline: mapper resolution → check funds → block funds → geo resolution → warehouse/agency allocation → warehouse/agency/beneficiary notifications → disburse funds → MT940 processing.
- Beat producers commit status to PROCESSING before dispatching to the queue, ensuring consistency even if the worker process crashes.
- Workers roll back on error, then write error status and increment attempt counter in a separate commit.
- Agency allocation for `CASH_PHYSICAL` benefit type sets `sponsor_bank_dispatch_status` to PENDING, triggering the funds disbursement path.
- `suppress_notifications` config flag skips notification tasks by setting their status directly to PROCESSED at allocation time.
- Financial address resolution integrates with SPAR via `MapperFactory`; three FA types are supported: bank account, mobile wallet, email wallet.
- Geographic resolution integrates with a farmer registry via `GeoResolverFactory`; warehouse allocation uses set intersection against PBMS warehouse data.
- Notifications are sent via the Novu platform through `openg2p-g2p-bridge-notification-connectors`.

## Terminology introduced

- **Beat producer** — a Celery Beat task that queries the database for pending records and dispatches worker tasks; it does not execute business logic itself.
- **Worker** — a Celery task that receives a record ID from the queue and executes the associated business logic against the database.
- **Disbursement envelope** — the container record grouping disbursements for a scheduled batch; carries cancellation status, schedule date, and funds-check state.
- **DisbursementBatchControl** — the batch-level record tracking per-task processing statuses (FA resolution, geo resolution, sponsor bank dispatch, etc.).
- **EnvelopeBatchStatusForCash** — a separate status-tracking model for cash-specific envelope operations (funds check and block).
- **DisbursementResolutionFinancialAddress** — table storing resolved bank/wallet details per disbursement after mapper resolution.
- **DisbursementBatchControlGeo** — table storing geographic zone assignments and warehouse/agency allocations per batch.
- **FA types** — financial address types: bank account (account number + bank code + branch code), mobile wallet (mobile number + provider), email wallet (email + provider).
- **MT940** — a bank statement file format; G2P Bridge parses MT940 files to reconcile disbursements against bank-confirmed transactions.
- **Stale task recovery** — mechanism that resets tasks stuck in PROCESSING longer than a threshold back to PENDING for retry.
- **Sponsor bank** — the financial institution holding the program funds; G2P Bridge interacts with it via pluggable bank connectors to check, block, and disburse funds.
- **PBMS** — the Programme/Benefit Management System; holds agency, warehouse, and program data that workers query via a separate DB connection.

## Cross-references

- G2P Bridge platform (the Celery modules are a core subsystem of this)
- SPAR (Social Protection Account Registry) — integrated via `MapperFactory` for financial address resolution
- Novu — notification delivery platform used by all three notification workers
- PBMS (Programme Benefit Management System) — queried by workers for agency, warehouse, and program data
- Bank connectors extension module (`openg2p-g2p-bridge-bank-connectors`)
- Mapper connectors extension module (`openg2p-g2p-bridge-mapper-connectors`)
- Geo resolver extension module (`openg2p-g2p-bridge-geo-resolver`)
- Agency allocator extension module (`openg2p-g2p-bridge-agency-allocator`)
- Warehouse allocator extension module (`openg2p-g2p-bridge-warehouse-allocator`)
- Notification connectors extension module (`openg2p-g2p-bridge-notification-connectors`)

## Notes for synthesis

- The document describes the design intent thoroughly but does not specify which version introduced each task pair — synthesis passes should not assume all 11 pairs exist in all deployed versions.
- The data flow diagram in the source shows geo resolution occurring after funds blocking but before disbursement; the actual ordering constraint is enforced via predecessor status checks in beat producer queries, not via strict Celery task chaining. This is an architectural pattern worth capturing in the G2P Bridge entity page.
- Only the mapper resolution beat producer is documented as implementing stale task recovery — it is ambiguous whether other producers have equivalent logic; this warrants a research-queue entry if the entity page needs to assert it authoritatively.
- The `process_future_disbursement_schedules` config flag affects funds-check and funds-block task selection but is not documented for other tasks — the scope of this flag is potentially incomplete.
- The document conflates "disbursement pipeline" (cash/bank transfer) and "commodity distribution pipeline" (warehouse/agency allocation) within the same task set; the synthesis pass for the G2P Bridge entity page should note this dual-mode nature clearly.
