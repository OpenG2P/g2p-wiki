---
title: 'G2P Bridge: Bank Connector Interface Guide'
type: source
slug: source-gitbook-products-g2p-bridge-tech-guides-bank-connector-interface-guide
sources:
  - gitbook/products/g2p-bridge/tech-guides/bank-connector-interface-guide.md
related:
  - entity-g2p-bridge
tags:
  - g2p-bridge
  - bank-connector
  - disbursement
  - payments
  - interface
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: medium
source_hash: 50589b220f48b84f5d07a36b2d43240d9d073c19359bad59877fab18899a1dcb
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/g2p-bridge/tech-guides/bank-connector-interface-guide
---
## Origin

GitBook tech guide at `gitbook/products/g2p-bridge/tech-guides/bank-connector-interface-guide.md`, describing the design and implementation of the sponsor bank connector interface for the G2P Bridge module.

## Summary

The G2P Bridge bank connector subsystem (`openg2p-g2p-bridge-bank-connectors`) defines a Python abstract interface (`BankConnectorInterface`) that decouples payment disbursement logic from any specific sponsor bank. The interface exposes six methods: checking fund availability, blocking funds, initiating payments, and three retrieval helpers for parsing bank response narratives (reconciliation ID, beneficiary name, reversal reason). A `BankConnectorFactory` resolves the active implementation at runtime. An `ExampleBankConnector` ships as a reference implementation intended for development, testing, and as a template for real bank integrations. Payment instructions support three disbursement channels — bank account transfer, mobile wallet, and email wallet — determined by which fields are populated in `DisbursementPaymentPayload`. The source flags a potential interface mismatch: `initiate_payment()` accepts a list of payloads but returns a single `PaymentResponse`.

## Key claims

- Module name is `openg2p-g2p-bridge-bank-connectors`; primary reference implementation is `ExampleBankConnector` in `bank_connectors/example_bank_connector.py`
- `BankConnectorInterface` inherits from `BaseService` and defines six methods: `check_funds`, `block_funds`, `initiate_payment`, `retrieve_reconciliation_id`, `retrieve_beneficiary_name`, `retrieve_reversal_reason`
- All six interface methods raise `NotImplementedError` — concrete subclasses must override all of them
- `BankConnectorFactory.get_bank_connector()` is a static factory method that returns the active `BankConnectorInterface` implementation; currently returns `ExampleBankConnector`
- `ExampleBankConnector` uses `httpx.Client` for HTTP communication, calls bank endpoints via POST with JSON bodies, and raises on 4xx/5xx via `response.raise_for_status()`
- Bank endpoint URLs are loaded from a `config.py` Settings object (e.g., `funds_available_check_url_example_bank`), making different banks configurable without code changes
- `DisbursementPaymentPayload` encodes three mutually exclusive payment channels: bank account transfer (account/bank/branch codes), mobile wallet (phone number + provider), and email wallet (email + provider); `initiate_payment()` dispatches on whichever fields are populated
- Status enums `FundsAvailableWithBankEnum` and `FundsBlockedWithBankEnum` are imported from the separate `openg2p_g2p_bridge_models` package; actual enum values are not shown in the source
- The intended call sequence in a Celery worker is: `check_funds` → `block_funds` → `initiate_payment`, with early exit on failure at each step
- `initiate_payment()` accepts `List[DisbursementPaymentPayload]` but returns a single `PaymentResponse`; the source itself labels this a possible interface mismatch
- `ExampleBankConnector` is explicitly positioned as a development/testing mock and a template, not a production bank integration

## Terminology introduced

- **BankConnectorInterface** — abstract Python base (inheriting `BaseService`) that defines the contract every sponsor bank connector must implement
- **ExampleBankConnector** — reference implementation of `BankConnectorInterface` using HTTP; ships as a template and dev/test mock
- **BankConnectorFactory** — static factory class that resolves and returns the active `BankConnectorInterface` implementation
- **DisbursementPaymentPayload** — Pydantic model carrying all fields needed to instruct a bank to make one payment, including remitting account, beneficiary identity, and channel-specific fields
- **CheckFundsResponse** — response model for the fund-availability check, wrapping a `FundsAvailableWithBankEnum` status and an error code
- **BlockFundsResponse** — response model for the fund-blocking step, wrapping a `FundsBlockedWithBankEnum` status, a `block_reference_no`, and an error code
- **PaymentResponse** — response model for payment initiation, with a `PaymentStatus` enum (`SUCCESS` / `ERROR`) and an error code
- **FundsAvailableWithBankEnum** — enum from `openg2p_g2p_bridge_models` indicating whether funds are available; exact values not shown
- **FundsBlockedWithBankEnum** — enum from `openg2p_g2p_bridge_models` indicating whether funds were successfully blocked; exact values not shown
- **retrieve_reconciliation_id / retrieve_beneficiary_name / retrieve_reversal_reason** — interface methods that parse a bank's free-text narrative fields to extract structured data; decoupled from `initiate_payment` response

## Cross-references

- G2P Bridge (parent product)
- `openg2p_g2p_bridge_models` package (provides shared enums and likely other models)
- Celery workers (consume `BankConnectorFactory` to drive the check → block → pay sequence)
- Sponsor bank (external system reached via HTTP; `ExampleBankConnector` stands in for it during testing)

## Notes for synthesis

- The `initiate_payment()` signature mismatch (list in, single response out) is an open design question flagged by the source itself; synthesis of the G2P Bridge entity should call this out as a known ambiguity.
- Implementation details for `block_funds` and all three `retrieve_*` methods were incomplete or cut off in the source; confidence on those methods is low.
- The source does not show the actual values of `FundsAvailableWithBankEnum` or `FundsBlockedWithBankEnum`; those need to be sourced from the `openg2p_g2p_bridge_models` package.
- The flow diagram referenced (`Flow - Digital Cash Transfers.jpg`) is an image asset embedded in GitBook and its content is not available in text form; the disbursement flow described textually (check → block → pay) should be treated as authoritative for now.
