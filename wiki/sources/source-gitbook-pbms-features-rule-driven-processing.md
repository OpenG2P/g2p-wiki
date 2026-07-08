---
title: 'PBMS Features: Rule-Driven Processing'
type: source
slug: source-gitbook-pbms-features-rule-driven-processing
sources:
  - gitbook/pbms/features/rule-driven-processing.md
related:
  - entity-pbms
tags:
  - pbms
  - eligibility
  - disbursement
  - entitlement
  - rules
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 1ab1a06863e9aa5f6adf7ca5c6168ef10031a158369c1e4b83435e6c58eaf5d1
source_urls:
  - 'https://docs.openg2p.org/latest/pbms/features/rule-driven-processing'
---
## Origin

GitBook page at `gitbook/pbms/features/rule-driven-processing.md`, part of the PBMS Features section of the OpenG2P documentation.

## Summary

PBMS is built around a rule-driven framework comprising three distinct rule types applied at different stages of the program cycle. Eligibility rules gate enrolment, determining which citizens qualify as beneficiaries. Disbursement rules operate post-enrolment on beneficiary lists to refine or reduce them before a disbursement is prepared. Entitlement rules are then applied to the finalised disbursement list to calculate the precise goods or services each beneficiary receives. The three-rule sequence is designed to make the process transparent, auditable, and adaptable across different program types.

## Key claims

- Eligibility rules are evaluated during enrolment cycles and determine who qualifies as a beneficiary.
- Disbursement rules operate in the context of an existing beneficiary list and can refine or reduce it when preparing disbursements.
- Entitlement rules are applied to disbursement lists (not the full beneficiary list) to determine the exact goods or services each beneficiary is entitled to.
- The three rule types are applied sequentially: eligibility → disbursement → entitlement.
- The rule-driven design is explicitly intended to make program administration transparent and auditable.

## Terminology introduced

- **Eligibility rules** — rules applied at enrolment time to determine which citizens qualify as beneficiaries.
- **Disbursement rules** — rules applied to an existing beneficiary list to refine or reduce it before a disbursement is prepared.
- **Entitlement rules** — rules applied to a disbursement list to determine the exact goods or services each beneficiary receives.
- **Enrolment cycle** — the period during which eligibility rules are evaluated and beneficiaries are enrolled.
- **Disbursement list** — the refined list of beneficiaries produced after disbursement rules are applied, used as input for entitlement calculation.

## Cross-references

- PBMS (Programme and Beneficiary Management System) — the system this rule framework belongs to.
- Beneficiary management — the broader domain the three rule types govern.

## Notes for synthesis

- The source is brief and conceptual; it describes the rule hierarchy but gives no detail on how rules are authored, stored, or evaluated (e.g., expression language, rule engine, configuration UI).
- The distinction between "beneficiary list" (input to disbursement rules) and "disbursement list" (output, input to entitlement rules) is semantically significant and worth capturing in the entity page.
- No mention of rule versioning, conflict resolution, or override mechanisms — these may be covered in other PBMS feature pages.
