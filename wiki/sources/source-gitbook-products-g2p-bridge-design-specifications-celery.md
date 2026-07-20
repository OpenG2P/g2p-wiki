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
  - redis
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: high
source_hash: 31edd060588bce44a2b44e7e9303a06ec69322a40008e84fb192410b754ec34b
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/g2p-bridge/design-specifications/celery
---
## Origin

GitBook page at `gitbook/products/g2p-bridge/design-specifications/celery.md`, part of the G2P Bridge design specifications section.

## Summary

This document describes the asynchronous background processing architecture of the G2P Bridge platform, implemented using Celery with Redis as the message broker. The system is split into two cooperating modules: `openg2p-g2p-bridge-celery-beat-producers` (which polls the database for pending work and dispatches task IDs to the queue) and `openg2p-g2p-bridge-celery-workers` (which consumes those tasks and executes business logic). Both modules ship as a single Docker image and are differentiated at runtime by Helm configuration. There are 11 task pairs covering the full disbursement pipeline: financial address resolution (via SPAR mapper), fund checking/blocking at the sponsor bank, geo and agency/warehouse allocation, payment initiation, MT940 bank statement reconciliation, and notifications to warehouses, agencies, and beneficiaries. Each pair follows an identical PENDING → PROCESSING → PROCESSED/ERROR lifecycle with configurable retry limits (default 3 attempts) and stale-task recovery.

## Key claims

- The system is divided into two complementary modules: beat producers and workers, shipped as a single Docker image (`registry.gitlab.com/openg2p/g2p-bridge/g2p-bridge/celery`), selected by Helm configuration at deploy time.
- Redis is used as both the message broker and result backend; the worker queue name is `g2p_bridge_celery_worker_tasks`.
- Beat producers connect to one database (G2P Bridge DB); workers maintain dual connections — one to the G2P Bridge DB and one to the PBMS DB.
- There are exactly 11 beat-producer/worker task pairs, all scheduled via Celery Beat at configurable intervals (default 3600 seconds / 1 hour each).
- The canonical disbursement pipeline order is: mapper resolution → check funds → block funds → geo resolution → agency/warehouse allocation → notifications → disburse funds → MT940 reconciliation.
- Each beat cycle picks up at most `no_of_tasks_to_process` (default 2) records to avoid queue congestion.
- The standard status lifecycle for each task is: `PENDING → PROCESSING → PROCESSED | ERROR | NOT_APPLICABLE`.
- Stale-task recovery resets records stuck in `PROCESSING` beyond `task_stale_threshold_minutes` (default 60) back to `PENDING`; only mapper resolution currently implements this explicitly.
- Mapper resolution calls the SPAR mapper via `MapperFactory.get_mapper().resolve()` using async/await.
- Geo resolution uses a `GeoResolverFactory`; warehouse and agency allocation use `WarehouseAllocatorFactory` and `AgencyAllocatorFactory` respectively — all pluggable via the factory pattern.
- Agency allocation sets `sponsor_bank_dispatch_status = PENDING` for `CASH_PHYSICAL` benefit types, triggering the disburse-funds pair.
- Notification suppression is controlled by `suppress_notifications` config flag, which sets notification statuses directly to `PROCESSED` rather than dispatching them.
- Workers for fund operations call `bank_connector.check_funds()`, `bank_connector.block_funds()`, and `bank_connector.initiate_payment()` against sponsor bank connectors (`openg2p-g2p-bridge-bank-connectors`).
- Notifications are sent via the Novu platform through `openg2p-g2p-bridge-notification-connectors`.
- All worker database operations use SQLAlchemy with `expire_on_commit=False` and roll back on error before updating error status.

## Terminology introduced

- **Beat producer** — a Celery task run on a schedule by Celery Beat that polls the database for pending work and dispatches task IDs to the worker queue.
- **Worker** — a Celery task that receives a record ID from the queue and executes the actual business logic.
- **DisbursementBatchControl** — the primary DB model tracking batch-level processing status across most task pairs.
- **EnvelopeBatchStatusForCash** — a separate status-tracking model used specifically for cash fund-check and fund-block operations.
- **DisbursementResolutionFinancialAddress** — table storing resolved financial address details (account number, bank code, mobile/email wallet info) per disbursement.
- **DisbursementBatchControlGeo** — table storing geographic and agency/warehouse allocation outcomes per batch.
- **FA (Financial Address)** — the abstract address used to route payments; may be a bank account, mobile wallet, or email wallet.
- **Mapper resolution** — the process of resolving a beneficiary's financial address via the SPAR mapper integration.
- **Sponsor bank dispatch** — the act of initiating payment from the sponsor bank to beneficiaries after funds are blocked.
- **MT940** — a SWIFT bank statement format; the MT940 processor task reconciles uploaded bank statements against disbursement records.
- **CASH_PHYSICAL** — a benefit type indicating physical cash delivery via agencies rather than electronic transfer.
- **task_stale_threshold_minutes** — configuration parameter controlling when a `PROCESSING` record is considered stuck and eligible for reset.
- **suppress_notifications** — config flag that bypasses notification dispatch by pre-setting notification statuses to `PROCESSED`.

## Cross-references

- G2P Bridge (openg2p-g2p-bridge monorepo)
- PBMS (Program and Benefit Management System) — separate database providing agency, warehouse, and program data
- SPAR mapper integration (`openg2p-g2p-bridge-mapper-connectors`) for financial address resolution
- Farmer registry — used by geo resolver for geographic zone lookup
- Novu notification platform — used by notification connector workers
- Extension modules: `openg2p-g2p-bridge-agency-allocator`, `openg2p-g2p-bridge-warehouse-allocator`, `openg2p-g2p-bridge-geo-resolver`, `openg2p-g2p-bridge-bank-connectors`, `openg2p-g2p-bridge-notification-connectors`
- Celery Beat scheduler and Redis broker

## Notes for synthesis

- The stale-task recovery mechanism is explicitly documented only for mapper resolution; it is unclear whether other task pairs implement similar recovery or rely on manual intervention.
- The data flow diagram places "Disburse Funds" after notifications, but agency allocation explicitly sets `sponsor_bank_dispatch_status = PENDING` to trigger disbursement — the actual sequencing dependency is code-driven rather than purely queue-driven.
- The document does not specify how MT940 files are uploaded or by whom — this is a gap worth investigating in the entity synthesis pass for G2P Bridge.
- `process_future_disbursement_schedules` config flag (default: false) affects fund-check and fund-block producers but is not described in detail; its interaction with multi-day disbursement schedules is unclear.
- The beat cycle default of 2 tasks per cycle combined with a 1-hour frequency is intentionally conservative; production tuning guidance is not provided.
