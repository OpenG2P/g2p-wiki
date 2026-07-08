---
title: 'Source: OpenG2P G2P Bridge Example Bank API'
type: source
slug: >-
  source-gitbook-products-g2p-bridge-design-specifications-example-bank-openg2p-g2p-bridge-example-bank-api
sources:
  - >-
    gitbook/products/g2p-bridge/design-specifications/example-bank/openg2p-g2p-bridge-example-bank-api.md
related:
  - entity-g2p-bridge
  - entity-openg2p-deployment
tags:
  - g2p-bridge
  - example-bank
  - api
  - fastapi
  - banking
  - payments
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 9d82adcb1b39aa3e522f773bf8826655b689dd0c7d697c0f79647a9557bfa65e
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/g2p-bridge/design-specifications/example-bank/openg2p-g2p-bridge-example-bank-api
---
## Origin

GitBook page at `gitbook/products/g2p-bridge/design-specifications/example-bank/openg2p-g2p-bridge-example-bank-api.md`, part of the G2P Bridge design specifications for the example bank component.

## Summary

The example-bank-api is a FastAPI-based microservice that simulates a sponsor bank's REST interface for the G2P Bridge subsystem. It exposes four endpoints covering the core banking operations needed for benefit disbursement: fund availability checking, fund blocking, payment initiation, and account statement generation. The first three APIs are invoked programmatically by the g2p-bridge subsystem via the `example_bank_connector` (BankInterface abstraction); the fourth is invoked manually to simulate end-of-day MT940 statement generation that a real sponsor bank would produce. Payment initiation is batch-oriented — multiple requests in a single call share a `batch_id`. Account statement generation is asynchronous, delegated to a Celery worker that writes the MT940 into `account_statement.statement_lob`.

## Key claims

- `check_funds` checks `account.available_balance` against a requested amount and returns `FUNDS_AVAILABLE` or `FUNDS_NOT_AVAILABLE`.
- `block_funds` creates a record in `fund_blocks` with a `block_reference_number`, updates `account.blocked_amount`, and recalculates `account.available_balance` as `book_balance - blocked_amount`.
- `initiate_payment` accepts a list of payment requests; all requests in one call are grouped under a single `batch_id` with one record in `initiate_payment_batch` and one record per request in a child table.
- `initiate_payment` returns an acknowledgement (async acceptance), not a payment confirmation.
- `generate_account_statement` accepts an account number, creates a record in `account_statement`, returns the generated ID immediately, and delegates actual MT940 generation to a Celery worker that persists output in `account_statement.statement_lob`.
- The first three APIs (check_funds, block_funds, initiate_payment) are called by the g2p-bridge subsystem through the `example_bank_connector` BankInterface.
- `generate_account_statement` is meant to be invoked manually; in production, a real sponsor bank would generate and dispatch MT940 at end of each business day.

## Terminology introduced

- **fund_blocks** — table recording blocked fund entries against an account, keyed by `block_reference_number`.
- **block_reference_number** — identifier returned by `block_funds` to reference a specific fund hold.
- **available_balance** — derived field on `account`: `book_balance - blocked_amount`.
- **blocked_amount** — running total of held funds on an account.
- **initiate_payment_batch** — table holding one record per `initiate_payment` API call, grouping individual payment requests under a shared `batch_id`.
- **account_statement** / **statement_lob** — table and column storing asynchronously generated MT940 account statement content.
- **MT940** — SWIFT message format used for bank account statements; the format the example bank generates.
- **example_bank_connector** — the BankInterface implementation inside g2p-bridge that calls this example bank API.
- **BankInterface** — abstraction layer in g2p-bridge through which banking operations are invoked, allowing substitution of a real bank connector for the example one.

## Cross-references

- G2P Bridge subsystem (the caller of check_funds, block_funds, and initiate_payment)
- example_bank_connector component within G2P Bridge
- Celery (async task queue used for account statement generation)
- Sponsor bank concept (the example bank simulates this role)

## Notes for synthesis

- The API design reveals that payment initiation in G2P Bridge is asynchronous by design — the bridge does not wait for payment confirmation at call time.
- The `available_balance = book_balance - blocked_amount` formula is an explicit invariant documented here; entity synthesis should capture this as a data integrity rule, not just a column definition.
- `generate_account_statement` being manual-only is a deliberate simulation shortcut; a real deployment would replace this with a bank-push integration receiving MT940 files.
- The BankInterface abstraction implies G2P Bridge is designed to swap in real bank connectors without changing the bridge core — worth capturing in the entity rationale for G2P Bridge.
