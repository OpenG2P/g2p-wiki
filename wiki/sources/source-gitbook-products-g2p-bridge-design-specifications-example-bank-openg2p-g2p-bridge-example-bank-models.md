---
title: G2P Bridge Example Bank Models
type: source
slug: >-
  source-gitbook-products-g2p-bridge-design-specifications-example-bank-openg2p-g2p-bridge-example-bank-models
sources:
  - >-
    gitbook/products/g2p-bridge/design-specifications/example-bank/openg2p-g2p-bridge-example-bank-models.md
related:
  - entity-g2p-bridge
tags:
  - g2p-bridge
  - example-bank
  - sponsor-bank
  - data-model
  - sqlalchemy
  - celery
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: c71d9e1257b3684a15b2b745d2a0e659e7e66370153dcf993d024f9bf37102b2
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/g2p-bridge/design-specifications/example-bank/openg2p-g2p-bridge-example-bank-models
---
## Origin

GitBook page at `gitbook/products/g2p-bridge/design-specifications/example-bank/openg2p-g2p-bridge-example-bank-models.md`, part of the G2P Bridge design specifications for the example (sponsor) bank simulator.

## Summary

This source documents the SQLAlchemy persistent object model for `openg2p-g2p-bridge-example-bank-models`, a library that provides the data layer for a Sponsor Bank simulator. The model covers six tables: program funding accounts, fund blocks per disbursement envelope, batch-level and individual payment request records, debit-leg accounting log entries, and account statement requests. Payment processing is asynchronous — a Celery beat producer picks up PENDING batch records and delegates them to workers that generate book-keeping entries. The implementation is explicitly a simulator: only the debit leg (debiting the program account) is generated; credit-leg entries are omitted. Account statements are produced on-demand in MT940 format by a dedicated Celery worker.

## Key claims

- `openg2p-g2p-bridge-example-bank-models` is a library project containing SQLAlchemy models and Pydantic schemas for a Sponsor Bank simulator.
- The `account` table maintains book balance, available balance, and a `blocked_amount` field that equals the sum of all active `fund_blocks` records for that account.
- The G2P Bridge blocks the full disbursement envelope amount upfront; individual disbursements progressively release that block until `blocked_amount` reaches zero.
- `initiate_payment_batch_requests` groups all disbursements from a single API invocation under one `batch_id`; accounting is processed per `batch_id` by a Celery worker.
- The `disbursement_id` from the G2P Bridge is stored as `payment_reference_number` in `initiate_payment_requests`, providing the reconciliation key.
- Six narrative lines are available on each payment request; the G2P Bridge may populate them with `benefit_program_mnemonic` and `cycle_code_mnemonic` for reconciliation.
- `accounting_logs` records only debit entries (the debit leg of the program account) — credit entries are not simulated.
- Account statement requests are persisted in `account_statements` with a unique ID and processed asynchronously by the `account_statement_generator` Celery worker, which writes an MT940-format statement into `account_statement_lob`.
- `accounting_log_attempts` on the batch table counts how many times a Celery beat has attempted to process a batch, supporting retry visibility.

## Terminology introduced

- **Sponsor Bank** — the bank that holds benefit program funding accounts and executes disbursements on behalf of the G2P program operator.
- **block_reference_no** — unique identifier for a funds-block transaction; one record per successful block request in `fund_blocks`.
- **batch_id** — unique identifier grouping all disbursements submitted in a single `initiate_payment` API call from the G2P Bridge.
- **Nostro / clearing account** — the sponsor bank's mirror account held at a clearing house; the credit destination when the beneficiary's bank is not the sponsor bank itself.
- **MT940** — SWIFT account statement format used for generating program account statements in this simulator.
- **accounting_log_attempts** — counter on a batch record tracking how many times the Celery beat producer has delegated that batch for processing.
- **PENDING / PROCESSED** — two-state lifecycle on `initiate_payment_batch_requests` controlling Celery worker pickup.

## Cross-references

- G2P Bridge (the subsystem that sends disbursement envelopes and payment initiation requests to this bank)
- Disbursement envelope (the unit for which a full funds block is raised)
- Celery (the async task queue used for payment processing and statement generation)
- OpenG2P benefit programs (whose funding accounts are modelled in the `account` table)

## Notes for synthesis

- This source describes only the data model layer (library); the corresponding API and worker logic are in separate example-bank packages — entity synthesis should link them together once those sources are ingested.
- The model is explicitly a simulator: the absence of credit-leg entries means it cannot model full double-entry accounting. Any entity page should flag this limitation clearly.
- The `accounting_logs` table schema is listed with no descriptions on most columns — the source itself is sparse here; confidence on those column meanings is low.
- The relationship between `fund_blocks.amount_released` and `account.blocked_amount` implies a consistency invariant enforced at the application layer (not via DB constraints visible in this source); worth flagging for the entity page.
