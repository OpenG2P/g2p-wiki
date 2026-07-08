---
title: 'PBMS Features: Multi-Goods & Multi-Services Support'
type: source
slug: source-gitbook-pbms-features-multi-goods-and-multi-services-support
sources:
  - gitbook/pbms/features/multi-goods-and-multi-services-support.md
related:
  - entity-g2p-bridge
  - entity-pbms
tags:
  - pbms
  - benefits
  - entitlement
  - g2p-bridge
  - disbursement
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: eb21a75c974141cc29126c8a423daebc491d988c2b6085f566523e130b628a7b
source_urls:
  - >-
    https://docs.openg2p.org/latest/pbms/features/multi-goods-and-multi-services-support
---
## Origin

GitBook page at `gitbook/pbms/features/multi-goods-and-multi-services-support.md` in the OpenG2P documentation repository.

## Summary

PBMS supports programs that need to deliver multiple goods and services within a single program. Each good or service is governed by its own entitlement rules to ensure accurate and fair distribution. Once a disbursement list is finalized and approved, downstream processing for each good or service proceeds independently, with the G2P Bridge platform handling most of that processing.

## Key claims

- A single PBMS program can deliver multiple benefit types (goods and services simultaneously).
- Each good or service within a program has its own entitlement rules, applied independently.
- Disbursement list finalization and approval is a prerequisite before downstream processing begins.
- Downstream processing for each good or service runs independently after approval.
- The G2P Bridge platform manages most of the downstream processing for individual goods and services.

## Terminology introduced

- **Multi-Goods & Multi-Services Support** — PBMS capability allowing one program to manage and disburse multiple distinct benefit types, each with separate entitlement rules.

## Cross-references

- PBMS (Program and Benefit Management System)
- G2P Bridge — downstream processing platform for goods and services disbursement

## Notes for synthesis

The source is brief and high-level; it does not describe how entitlement rules are configured per good/service, what the approval workflow looks like, or how G2P Bridge integrates with PBMS at the API level. The relationship between the disbursement list and G2P Bridge handoff warrants deeper investigation in the entity pages for PBMS and G2P Bridge.
