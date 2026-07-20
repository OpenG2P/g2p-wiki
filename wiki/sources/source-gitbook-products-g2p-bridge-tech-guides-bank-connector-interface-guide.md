---
title: 'G2P Bridge: Sponsor Bank Connector Interface Guide'
type: source
slug: source-gitbook-products-g2p-bridge-tech-guides-bank-connector-interface-guide
sources:
  - gitbook/products/g2p-bridge/tech-guides/bank-connector-interface-guide.md
related: []
tags:
  - g2p-bridge
  - bank-connector
  - disbursement
  - integration
  - extensibility
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: medium
source_hash: b87b4608d9e07067fdc6baa47abbd7b691c89ed32a60ee9a5a233d5187ccc3e2
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/g2p-bridge/tech-guides/bank-connector-interface-guide
---
## Origin

GitBook tech guide at `gitbook/products/g2p-bridge/tech-guides/bank-connector-interface-guide.md`, part of the G2P Bridge product documentation under Design & Implementation.

## Summary

This guide describes the `BankConnectorInterface` that G2P Bridge exposes for sponsor bank integration, the data models it uses, and the reference implementation (`ExampleBankConnector`). The interface defines six methods covering the three-step disbursement lifecycle: check fund availability, block funds, and initiate payment — plus three retrieval helpers for parsing bank response narratives (reconciliation ID, beneficiary name, reversal reason). A `BankConnectorFactory` selects the active connector via a static factory method, and all endpoint URLs are loaded from configuration, so swapping banks requires no code changes. The `ExampleBankConnector` reference implementation uses `httpx` for HTTP communication and dispatches to one of three payment methods (bank account, mobile wallet, email wallet) based on which fields are populated in the payment payload.

## Key claims

- The interface is defined in `bank_interface/bank_connector_interface.py` within the `openg2p-g2p-bridge-bank-connectors` module.
- The disbursement lifecycle follows three ordered steps: `check_funds` → `block_funds` → `initiate_payment`, typically orchestrated from a Celery worker.
- `DisbursementPaymentPayload` carries three mutually exclusive payment method variants (bank account, mobile wallet, email wallet) as optional field groups; the connector implementation selects the method based on which fields are non-null.
- `initiate_payment()` accepts a `List[DisbursementPaymentPayload]` but returns a single `PaymentResponse` — the guide itself flags this as a possible interface mismatch.
- HTTP errors in `ExampleBankConnector` propagate as exceptions (via `response.raise_for_status()`) rather than being caught and returned as structured error responses.
- The `BankConnectorFactory` uses a static `get_bank_connector()` method, returning `ExampleBankConnector.get_component()` by default; real connectors replace this return value.
- Fund availability and block-fund outcomes are expressed via enums (`FundsAvailableWithBankEnum`, `FundsBlockedWithBankEnum`) defined in the separate `openg2p_g2p_bridge_models` package.
- The `ExampleBankConnector` is intended as a development/testing template, not for production bank integration.

## Terminology introduced

- **BankConnectorInterface** — the abstract base class all sponsor bank connectors must implement.
- **ExampleBankConnector** — the reference/template implementation of `BankConnectorInterface` for development and testing.
- **BankConnectorFactory** — factory service that returns the active `BankConnectorInterface` instance.
- **DisbursementPaymentPayload** — the data model passed to `initiate_payment()`, carrying remitting account, beneficiary identity, and payment method fields.
- **funds_blocked_reference_number** — the block reference returned by `block_funds()` and embedded in each payment payload to link the disbursement to the reserved funds.
- **FundsAvailableWithBankEnum / FundsBlockedWithBankEnum** — status enums from `openg2p_g2p_bridge_models` used in check and block fund responses.

## Cross-references

- G2P Bridge (the parent product this connector extends)
- `openg2p-g2p-bridge-bank-connectors` module
- `openg2p_g2p_bridge_models` package (provides shared enums)
- Connectors and Extensibility design specification (referenced as the end-to-end guide for implementing and deploying a custom connector)
- Celery workers (the typical orchestration layer that calls the connector methods)

## Notes for synthesis

- The guide notes a probable interface mismatch: `initiate_payment()` takes a list of payloads but returns a single `PaymentResponse`. This should be flagged when synthesising the G2P Bridge entity page — it may indicate the batch semantics are handled differently than the signature implies (e.g., all-or-nothing batch, or the return value represents the overall batch outcome).
- Several implementation sections are described as "not fully visible in provided code excerpt" (e.g., `block_funds`, the retrieve helpers) — confidence on those details is low; the source itself acknowledges incompleteness.
- The source does not specify actual enum values for `FundsAvailableWithBankEnum` or `FundsBlockedWithBankEnum`; the models package is the authoritative source for those.
- HTTP exception propagation (no catch) means Celery workers calling the connector will receive unhandled exceptions on bank connectivity failures; retry/dead-letter handling is not described here and likely lives in the worker layer.
