---
title: 'G2P Bridge Design Specifications: System Design Summary'
type: source
slug: source-gitbook-products-g2p-bridge-design-specifications-readme
sources:
  - gitbook/products/g2p-bridge/design-specifications/README.md
related:
  - entity-g2p-bridge
  - entity-openg2p-deployment
  - entity-pbms
  - entity-spar
tags:
  - g2p-bridge
  - disbursement
  - architecture
  - celery
  - spar
  - bank-integration
  - plugin-architecture
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: fbe6a2b8eb5472c0859946c7b54cdf84cd8769556c856642312a761daec65096
source_urls:
  - 'https://docs.openg2p.org/latest/products/g2p-bridge/design-specifications'
---
## Origin

GitBook page at `gitbook/products/g2p-bridge/design-specifications/README.md` — the top-level design summary for the OpenG2P G2P Bridge platform.

## Summary

The G2P Bridge is a modular, plugin-extensible platform for orchestrating government-to-person cash and commodity disbursements. It exposes a Partner API (9 REST endpoints) for external systems to create and query disbursements, then drives a multi-step asynchronous processing pipeline via 11 Celery beat-producer/worker task pairs connected through Redis. The architecture separates core orchestration (envelope management, state tracking, fund management) from pluggable extension modules (bank connectors, SPAR mapper, geo resolver, agency/warehouse allocators, notification connectors). In-kind (commodity) disbursements additionally require PBMS and Registry databases for geo targeting and partner allocation; pure digital cash transfers operate without those dependencies. All tasks follow a uniform PENDING → PROCESSING → PROCESSED / ERROR state machine with configurable retry logic and stale-task recovery.

## Key claims

- The G2P Bridge is split into distinct deployable components: Partner API (FastAPI), Celery Beat scheduler, Celery Workers, Redis queue, G2P Bridge DB, and optionally PBMS DB.
- The Partner API has exactly 9 POST endpoints covering disbursement creation, cancellation, amendment, status queries, batch queries, envelope queries, and MT940 upload.
- There are 11 beat-producer/worker task pairs: mapper resolution, check funds, block funds, disburse funds, MT940 processor, geo resolution, warehouse allocation, agency allocation, warehouse notification, agency notification, and beneficiary notification.
- For pure digital cash transfer (`global.g2pBridgeInKindEnabled: false`), neither PBMS nor the Registry is required; the sponsor/treasury account is configured directly in Helm values.
- All extension modules (bank connector, SPAR mapper, geo resolver, allocators, notification connector) are selected at runtime via a factory pattern, allowing custom implementations without code changes.
- Beat producers default to dispatching 2 tasks per cycle with a 3600-second frequency; workers default to 3 max retry attempts before setting status to ERROR.
- SPAR mapper integration uses async/await within Celery workers (via `asyncio.new_event_loop()`) to perform non-blocking financial address resolution.
- MT940 (SWIFT bank statement format) files are uploaded via Partner API, then parsed and reconciled by the mt940_processor_worker.
- Agency allocation uses set intersection of authorized agencies and geographic agencies, with random selection among eligible results; warehouse allocation follows the same algorithm.
- The geo resolver queries a G2PFarmerRegistry table by `link_registry_id` and maps both large and small geographic zones.
- Notification delivery is via the Novu platform using three workflow IDs (warehouse, agency, beneficiary).
- All Partner API endpoints return HTTP 200 with status embedded in the response body; JWT validation is applied to all endpoints except MT940 file upload.

## Terminology introduced

- **Disbursement Envelope** — container for a batch of disbursements for a specific program/benefit combination.
- **Disbursement Batch Control** — control record tracking processing status and metadata for one batch.
- **Disbursement Batch Control Geo** — geographic allocation details at the batch level.
- **Sponsor Bank** — bank holding government funds for disbursement execution.
- **Agency** — organization responsible for final delivery of cash to beneficiaries in a geographic zone.
- **Warehouse** — physical distribution center for commodity disbursements.
- **Financial Address (FA)** — beneficiary's bank account, mobile wallet, or email wallet details.
- **SPAR** — Standardized Platform for Address Resolution; the service that resolves financial addresses from beneficiary IDs.
- **Beat Producer** — Celery periodic task that queries the database for pending work and dispatches to workers.
- **Worker** — Celery task that executes the actual business logic and updates the database.
- **Process Status** — the four-state enum: PENDING, PROCESSING, PROCESSED, ERROR.
- **MT940** — SWIFT standard format for bank statement files used in reconciliation.

## Cross-references

- SPAR (financial address resolution service) — referenced as a core external dependency for mapper resolution.
- Novu platform — referenced as the notification delivery backend.
- PBMS (Program and Benefit Management System) — referenced as required only for in-kind disbursement flows.
- OpenG2P Registry — referenced as a dependency for geo resolution in in-kind mode.
- Redis — referenced as the message queue backing Celery.
- SQLAlchemy — referenced for database connection pooling.
- Detailed component design documents: AGENCY\_ALLOCATION\_DESIGN.md, WAREHOUSE\_ALLOCATION\_DESIGN.md, GEO\_RESOLUTION\_DESIGN.md, SPONSOR\_BANK\_CONNECTION\_DESIGN.md, NOTIFICATION\_CONNECTION\_DESIGN.md, SPAR\_RESOLUTION\_DESIGN.md, PARTNER\_API\_DOCUMENTATION.md, CELERY\_MODULES\_DESIGN.md.

## Notes for synthesis

- The source explicitly documents that PBMS and Registry are optional dependencies — only required for in-kind flows. Entity pages for G2P Bridge should prominently surface this deployment mode distinction.
- The 11 task types and their exact sequencing (e.g., funds must be checked and blocked before disbursement; geo resolution gates allocation) represents a meaningful state machine that the entity page should capture at a conceptual level rather than enumerating every task.
- The source lists exact endpoint counts (9 Partner API endpoints, 11 task pairs) — useful for characterising the public surface without mirroring path lists.
- The random-selection algorithm for agency/warehouse allocation is a non-obvious design choice worth capturing in the entity rationale section.
- The stale-task recovery mechanism (automatic reset after configurable timeout) is a reliability pattern not visible from code alone and should be noted in entity pages.
- The source self-references eight sub-design documents that have likely been ingested separately; cross-linking those source pages will strengthen the entity page for G2P Bridge.
