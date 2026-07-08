---
title: Reconciliation with Sponsor Bank
type: source
slug: source-gitbook-pbms-features-reconciliation-with-sponsor-bank
sources:
  - gitbook/pbms/features/reconciliation-with-sponsor-bank.md
related:
  - entity-g2p-bridge
  - entity-pbms
tags:
  - pbms
  - reconciliation
  - sponsor-bank
  - disbursement
  - mt940
  - g2p-bridge
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: medium
source_hash: cadc9128b980bc61f63185ac537d2315bfd8ebeddafd2c938166f14246814a65
source_urls:
  - >-
    https://docs.openg2p.org/latest/pbms/features/reconciliation-with-sponsor-bank
---
## Origin

GitBook page at `gitbook/pbms/features/reconciliation-with-sponsor-bank.md`, part of the PBMS features documentation.

## Summary

PBMS reconciles cash disbursements by processing sponsor bank account statements delivered in MT940 format. Each disbursement is assigned a unique Disbursement ID, and PBMS generates atomic payment instructions per ID. These instructions may be grouped into single or multiple payloads depending on configuration. Reconciliation itself is executed within the G2P Bridge component of the OpenG2P platform, which matches and validates each disbursement against actual banking transactions.

## Key claims

- Sponsor bank account statements are consumed in MT940 format.
- Each disbursement is tracked by a unique Disbursement ID.
- PBMS generates atomic payment instructions corresponding to each Disbursement ID.
- Payment instructions can be grouped into single or multiple payloads based on configuration.
- Reconciliation processing is performed in the G2P Bridge component, not in PBMS itself.

## Terminology introduced

- **MT940** — standard SWIFT format for bank account statements, used here as the input format for sponsor bank reconciliation.
- **Disbursement ID** — unique identifier assigned to each disbursement, used as the tracking key through the reconciliation process.
- **Atomic payment instructions** — payment instructions generated one-per-Disbursement-ID, ensuring each disbursement can be individually matched.
- **G2P Bridge** — the OpenG2P component responsible for executing the reconciliation match between PBMS disbursement records and actual banking transactions.

## Cross-references

- PBMS (Programme and Benefit Management System)
- G2P Bridge component
- Sponsor bank

## Notes for synthesis

The source is a single short paragraph with limited detail. It does not describe what happens when a reconciliation mismatch is detected, what the payload grouping configuration looks like, or how errors are surfaced to operators. The boundary between PBMS and G2P Bridge responsibilities is stated but not elaborated — synthesis passes should look for G2P Bridge documentation to complete the picture.
