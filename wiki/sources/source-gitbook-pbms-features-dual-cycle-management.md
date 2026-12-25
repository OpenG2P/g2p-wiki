---
title: PBMS Dual Cycle Management
type: source
slug: source-gitbook-pbms-features-dual-cycle-management
sources:
  - gitbook/pbms/features/dual-cycle-management.md
related:
  - entity-pbms
tags:
  - pbms
  - cycles
  - enrolment
  - disbursement
  - benefits-delivery
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 3dd79c9dbce20e79ff71ca7abbfdf283aec47d02090e2e209a7d3425b4d783c7
source_urls:
  - https://docs.openg2p.org/products/pbms/features/dual-cycle-management
---
## Origin

GitBook page at `gitbook/pbms/features/dual-cycle-management.md` in the OpenG2P documentation.

## Summary

PBMS manages two distinct cycle types: enrolment cycles and disbursement cycles. Enrolment cycles are infrequent, longer-duration drives that vet and add citizens as program beneficiaries. Disbursement cycles are shorter and more frequent (monthly or quarterly) and are when actual benefits — cash, goods, or services — are delivered. PBMS also supports pruning of enrolment lists during disbursement cycles via disbursement rules, enabling programs to adapt to budgetary and logistical constraints.

## Key claims

- PBMS distinguishes between two cycle types: enrolment cycles and disbursement cycles.
- Enrolment cycles are periodic vetting drives that occur less frequently but over longer periods.
- Disbursement cycles are shorter in duration and more frequent, typically aligned with monthly or quarterly schedules.
- Disbursement cycles are when actual benefits (goods, services, or cash) are delivered to beneficiaries.
- PBMS allows pruning of enrolment lists during disbursement cycles by applying disbursement rules.
- Disbursement rules enable programs to adapt to budgetary and logistical constraints.

## Terminology introduced

- **Enrolment cycle** — a periodic drive in which citizens are vetted and added as beneficiaries to a program; longer in duration, less frequent.
- **Disbursement cycle** — a shorter, more frequent cycle (often monthly or quarterly) during which benefits are delivered to beneficiaries.
- **Disbursement rules** — rules applied during disbursement cycles that can prune the enrolment list, allowing adaptation to budgetary and logistical constraints.

## Cross-references

- PBMS (Programme and Beneficiary Management System)
- Beneficiary management
- Benefits delivery (cash, goods, services)

## Notes for synthesis

The source is a single short paragraph with no elaboration on how cycles are technically implemented, how they are configured, or what triggers their start/end. No information on cycle state machines, overlap handling, or failure scenarios is provided. Entity synthesis for PBMS should note the dual-cycle model as a core design feature but will need other sources for implementation detail.
