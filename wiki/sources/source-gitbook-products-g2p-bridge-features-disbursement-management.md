---
title: 'G2P Bridge: Disbursement Management Features'
type: source
slug: source-gitbook-products-g2p-bridge-features-disbursement-management
sources:
  - gitbook/products/g2p-bridge/features/disbursement-management.md
related:
  - entity-g2p-bridge
tags:
  - g2p-bridge
  - disbursement
  - payments
  - features
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 2d951d7c34a2a4f37b5869e625e800e5cee691b6b407d1f1575bbf18dfeb149c
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/g2p-bridge/features/disbursement-management
---
## Origin

GitBook feature page for G2P Bridge, located at `gitbook/products/g2p-bridge/features/disbursement-management.md`.

## Summary

This source documents the disbursement management capabilities of the G2P Bridge product. It describes seven discrete features spanning the lifecycle of a disbursement: creation (individual or batch), cancellation, grouping into envelopes, amendment, status querying at both individual and batch levels, and partial failure recovery. The feature set implies a model where disbursements are grouped into envelopes tied to a program and benefit code, and where processing continues for eligible beneficiaries even when others fail.

## Key claims

- Disbursements can be created individually or in batch, specifying amount, currency, and payment preferences per beneficiary.
- Pending or in-progress disbursements can be cancelled, with automatic notification to all parties.
- Multiple disbursements can be grouped into a "disbursement envelope" scoped to a specific program and benefit code.
- Disbursement envelopes can be amended after initial creation (amounts, beneficiaries, dates).
- Status of any disbursement can be queried at any point, including historical status.
- Batch-level status can be queried as an aggregated view across all disbursements in a batch.
- Partial failure recovery ensures eligible beneficiaries continue to be processed even when some disbursements error.

## Terminology introduced

- **Disbursement envelope** — a logical grouping (batch) of multiple disbursements associated with a specific program and benefit code.
- **Benefit code** — a scoping attribute used to group disbursements within an envelope; specific to a program.
- **Partial failure recovery** — the capability to continue processing eligible disbursements in a batch despite errors on some.

## Cross-references

- G2P Bridge (the product these features belong to)
- Program (referenced as the scoping context for disbursement envelopes)

## Notes for synthesis

- The source is a feature-list page with no implementation detail — it describes capabilities at product-marketing level. Entity synthesis should treat these as intended behaviours, not verified implementation facts.
- The distinction between "batch" (used in Create Disbursements and Query Batch Status) and "disbursement envelope" (a named grouping construct) is worth clarifying — they may be the same concept at different abstraction levels, or distinct objects in the data model.
- Partial failure recovery is notable as an explicit design guarantee; the mechanism (retry, skip, flag) is not described in this source.
