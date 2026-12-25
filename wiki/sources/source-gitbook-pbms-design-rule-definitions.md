---
title: 'PBMS Design: Rule Definitions'
type: source
slug: source-gitbook-pbms-design-rule-definitions
sources:
  - gitbook/pbms/design/rule-definitions.md
related:
  - entity-pbms
tags:
  - pbms
  - rules
  - eligibility
  - entitlement
  - disbursement
  - design
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: low
source_hash: fbe0b27e31b5dca56f94c87487aa439c873da14f10c205e5b1ecad467e725469
source_urls:
  - https://docs.openg2p.org/products/pbms/design/rule-definitions
---
## Origin

GitBook page at `gitbook/pbms/design/rule-definitions.md`, part of the PBMS (Programme and Beneficiary Management System) design documentation.

## Summary

This source documents the three categories of rules that can be associated with a benefit program in PBMS: eligibility rules, entitlement rules, and disbursement rules. The content is almost entirely screenshot-based, with figure captions describing UI screens for each rule type. No textual definitions, field descriptions, or logic details are provided — the source establishes that these rule types exist and are configurable per program, but conveys no detail about their structure or evaluation semantics.

## Key claims

- A benefit program can be associated with a list of eligibility rules.
- Eligibility rules have a detail/definition screen, implying they are structured, configurable objects.
- A benefit program can be associated with an entitlement rule.
- Disbursement rules are associated with a benefit program and are scoped to a disbursement cycle.
- Disbursement rules also have a detail/definition screen.

## Terminology introduced

- **Eligibility rules** — rules associated with a program that determine beneficiary eligibility.
- **Entitlement rules** — rules associated with a program that determine what a beneficiary is entitled to receive.
- **Disbursement rules** — rules associated with a program's disbursement cycle, governing how and when funds are disbursed.
- **Disbursement cycle** — a cycle concept within PBMS to which disbursement rules are scoped.

## Cross-references

- PBMS (Programme and Beneficiary Management System)
- Benefit programs
- Disbursement cycles

## Notes for synthesis

The source is sparse — it is almost entirely UI screenshots with captions. No rule logic, field schemas, evaluation order, or configuration parameters are described. Any entity page for PBMS covering rule configuration should treat this source as confirming the existence of three rule categories but should draw actual semantics from richer sources (code, OpenAPI specs, or other documentation). Confidence is set to `low` for this reason.
