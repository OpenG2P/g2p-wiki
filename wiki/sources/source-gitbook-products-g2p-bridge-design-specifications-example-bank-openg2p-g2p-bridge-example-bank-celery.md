---
title: Example Bank Celery Service
type: source
slug: >-
  source-gitbook-products-g2p-bridge-design-specifications-example-bank-openg2p-g2p-bridge-example-bank-celery
sources:
  - >-
    gitbook/products/g2p-bridge/design-specifications/example-bank/openg2p-g2p-bridge-example-bank-celery.md
related:
  - entity-g2p-bridge
tags:
  - g2p-bridge
  - example-bank
  - celery
  - payments
  - simulator
  - mt940
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 1ca79cdd2255c01d88e2d4d28070cf1f5e6951717676c980f0799f8983ce96a2
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/g2p-bridge/design-specifications/example-bank/openg2p-g2p-bridge-example-bank-celery
---
## Origin

GitBook page at `gitbook/products/g2p-bridge/design-specifications/example-bank/openg2p-g2p-bridge-example-bank-celery.md`, part of the G2P Bridge example bank design specifications.

## Summary

The `openg2p-g2p-bridge-example-bank-celery` service is a Celery-based microservice within the G2P Bridge example bank simulator. It contains a beat producer that polls for PENDING `initiate_payment_batch_requests` and dispatches batch IDs to workers. The primary worker processes individual payments per batch by creating bookkeeping entries for the remitter (debit) side only — the credit leg is intentionally omitted because this is a simulator. It updates both `account.book_balance` and `account.available_balance` per payment, and also randomly generates reversal entries. A second worker handles account statement generation, producing MT940-format statements and persisting them as text in `account_statement.lob`.

## Key claims

- The beat producer (`process_payments_beat_producer`) picks up all PENDING `initiate_payment_batch_requests` and delegates each `batch_id` to a Celery worker.
- The payment worker (`process_payments_worker`) creates debit-leg bookkeeping entries for the remitter account for every individual payment in the batch.
- The credit leg (beneficiary side) of bookkeeping is deliberately not implemented — this service is a simulator only.
- The payment worker updates both `account.book_balance` and `account.available_balance` for each payment processed.
- The payment worker randomly produces reversal entries for payment transactions.
- A second worker (`account_statement_generator`) receives an `account_statement.id` from the generate_statement controller API and produces an MT940 account statement, storing it as text in `account_statement.lob`.

## Terminology introduced

- `initiate_payment_batch_requests` — the batch request entity whose PENDING records trigger payment processing.
- `process_payments_beat_producer` — the Celery beat producer that schedules batch payment processing.
- `process_payments_worker` — the Celery worker that processes individual payments and creates debit-leg bookkeeping entries.
- `account_statement_generator` — the Celery worker that generates MT940 account statements on demand.
- `account.book_balance` / `account.available_balance` — two balance fields updated per payment on the remitter account.
- `account_statement.lob` — the large-object text field where the generated MT940 statement is stored.
- MT940 — the SWIFT message format used for account statements in this simulator.

## Cross-references

- G2P Bridge example bank (the broader simulator this service belongs to)
- G2P Bridge design specifications
- `initiate_payment_batch_requests` entity (owned by the example bank data model)
- Account statement controller API (triggers the `account_statement_generator` worker)

## Notes for synthesis

- The deliberate omission of the credit leg is an explicit simulator simplification — entity pages for the example bank should note this boundary so implementers do not mistake the simulator for a full double-entry bookkeeping system.
- The random reversal generation is worth flagging for synthesis: it means the example bank intentionally produces non-deterministic outcomes, which affects how G2P Bridge integration tests should interpret payment results.
- No information is given about retry behaviour, error handling, or what happens when a payment worker fails mid-batch; this is a gap for the entity page.
