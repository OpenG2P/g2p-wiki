---
title: Support for Multiple Registries
type: source
slug: source-gitbook-pbms-features-support-for-multiple-registries
sources:
  - gitbook/pbms/features/support-for-multiple-registries.md
related:
  - entity-pbms
tags:
  - pbms
  - registries
  - eligibility
  - disbursement
  - entitlement
  - set-operations
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 65246f32120b13347b4ed080f850dd800b5177e3c5039607d9a0cbbeaff298a4
source_urls:
  - >-
    https://docs.openg2p.org/latest/pbms/features/support-for-multiple-registries
---
## Origin

GitBook page at `gitbook/pbms/features/support-for-multiple-registries.md`, part of the PBMS features documentation.

## Summary

PBMS allows a single benefit program to draw from multiple registries simultaneously. Eligibility, disbursement, and entitlement rules can be authored to span across these registries. Administrators can combine registry populations using set operations—union, intersection, and minus—to build complex beneficiary lists tailored to specific program requirements.

## Key claims

- A single PBMS benefit program can be linked to more than one registry.
- Eligibility, disbursement, and entitlement rule definitions can operate across multiple registries.
- PBMS supports three set operations between registries: union, intersection, and minus.
- Set operations enable administrators to construct complex beneficiary lists meeting specific program requirements.

## Terminology introduced

- **Union, intersection, minus** — set operations available in PBMS to combine or subtract registry populations when building beneficiary lists.

## Cross-references

- PBMS (Program and Benefit Management System)
- Registries (external beneficiary or social registries)
- Eligibility rules
- Disbursement rules
- Entitlement rules

## Notes for synthesis

The source is brief and does not describe how multi-registry linking is configured in practice, which registries are supported (e.g., Social Registry, MOSIP), or how conflicts between registries are resolved. Synthesis of the PBMS entity page should note this capability but flag configuration details as a gap.
