---
title: Funds Management with Sponsor Bank (G2P Bridge)
type: source
slug: source-gitbook-products-g2p-bridge-features-funds-management
sources:
  - gitbook/products/g2p-bridge/features/funds-management.md
related:
  - entity-g2p-bridge
tags:
  - g2p-bridge
  - funds-management
  - payments
  - sponsor-bank
  - disbursement
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: medium
source_hash: d1db653891087f28f77ab0763cde47f45c83b2487686e50c3fd45d993bd2e6c1
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/g2p-bridge/features/funds-management
---
## Origin

GitBook page at `gitbook/products/g2p-bridge/features/funds-management.md`, describing the funds management feature of the G2P Bridge product in relation to a sponsor bank.

## Summary

This source describes how G2P Bridge manages funds through a sponsor bank across the full disbursement lifecycle. The flow covers three sequential stages: verifying that sufficient funds are available at the sponsor bank, reserving (blocking) those funds to guarantee availability, and then initiating payment execution. The feature supports multiple payment methods — bank account transfers (via IFSC codes), mobile wallets, and email wallets — and tracks payment status from initiation through completion. Failed payments are captured with failure codes and reasons, and can be automatically retried up to a configurable maximum number of attempts.

## Key claims

- Funds availability is verified at the sponsor bank before disbursement proceeds.
- Funds are explicitly reserved (blocked) at the sponsor bank prior to payment initiation, guaranteeing availability.
- Payments are initiated from the sponsor bank to beneficiary accounts.
- Three payment method types are supported: bank account transfer (IFSC), mobile wallet (provider code), and email wallet (provider information).
- Payment status is tracked through a lifecycle of at least three states: pending, processed, and failed.
- Payment failures are recorded with specific failure codes and reasons.
- Automatic retry logic is available for failed payments, with a configurable maximum retry count.

## Terminology introduced

- **Sponsor bank** — the bank that holds the disbursement funds on behalf of the G2P programme and executes payments to beneficiaries.
- **Reserve funds** — the act of blocking a specific amount at the sponsor bank to guarantee availability before payment execution begins.
- **IFSC code** — bank branch identifier used for bank account transfer routing in India.
- **Mobile wallet** — a payment destination identified by a provider code, as distinct from a bank account.
- **Email wallet** — a payment destination identified by an email address and provider information.
- **Payment failure codes** — structured codes capturing the reason a payment failed, stored alongside the failure record.

## Cross-references

- G2P Bridge (the product this feature belongs to)
- Sponsor bank (external financial institution integrated with G2P Bridge)
- Beneficiary accounts (recipients of disbursements)

## Notes for synthesis

- The source is a feature-level overview; it does not specify the API surface, data model, or retry configuration mechanism. Entity synthesis for G2P Bridge should note that retry limits are configurable but the source does not describe where that configuration lives.
- The three-stage flow (verify → reserve → initiate) implies a stateful disbursement lifecycle, but the source does not enumerate all possible states or transitions explicitly — only pending, processed, and failed are mentioned.
- The image referenced (`Flow - Digital Cash Transfers.jpg`) is not available as text; any flow details it contains are not captured here.
