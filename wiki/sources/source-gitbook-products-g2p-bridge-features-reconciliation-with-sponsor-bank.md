---
title: 'G2P Bridge: Reconciliation with Sponsor Bank'
type: source
slug: source-gitbook-products-g2p-bridge-features-reconciliation-with-sponsor-bank
sources:
  - gitbook/products/g2p-bridge/features/reconciliation-with-sponsor-bank.md
related:
  - entity-g2p-bridge
tags:
  - g2p-bridge
  - reconciliation
  - sponsor-bank
  - disbursement
  - mt940
  - bank-statements
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: medium
source_hash: 232f520602229e74493d64317065060a90b3585ec66dd0b1e20d9b3edc2ad114
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/g2p-bridge/features/reconciliation-with-sponsor-bank
---
## Origin

GitBook documentation page at `gitbook/products/g2p-bridge/features/reconciliation-with-sponsor-bank.md`, describing the reconciliation feature of the G2P Bridge product.

## Summary

The G2P Bridge supports reconciliation of disbursements against sponsor bank statements uploaded in MT940 format. The process parses transaction details, balances, and metadata from uploaded statements, then matches those transactions against internal disbursement records. Discrepancies — such as extra or missing payments — are flagged for review. Disbursement status is automatically updated based on bank confirmation, and statements are retained for audit trail and historical analysis purposes.

## Key claims

- Bank statements are accepted in MT940 format from sponsor banks.
- Parsing extracts transaction details, balances, and metadata from uploaded statements.
- Reconciliation matches bank statement transactions against disbursement records to verify execution.
- Discrepancies are identified and flagged — covering both extra payments and missing payments.
- Disbursement status is automatically updated based on bank statement confirmation.
- Uploaded statements are stored to maintain an audit trail and support historical analysis.

## Terminology introduced

- **MT940** — bank statement file format used by sponsor banks for uploading transaction data to G2P Bridge.
- **Sponsor bank** — the bank that executes disbursements on behalf of the G2P program; its statements are the authoritative record for reconciliation.
- **Reconciliation** — the process of matching G2P Bridge's internal disbursement records against the bank's transaction records to confirm execution and surface discrepancies.

## Cross-references

- G2P Bridge (product)
- Disbursement records and disbursement status lifecycle
- Sponsor bank integration

## Notes for synthesis

The page is a feature summary with no implementation detail — no API shape, no data model, no configuration surface. Confidence is medium because the feature set is clearly stated but the mechanism (how MT940 files are uploaded, how matching is performed, how discrepancies are surfaced to operators) is undocumented here. A deeper entity page for G2P Bridge should note that reconciliation is a distinct post-disbursement phase with its own audit storage, not just a status flag.
