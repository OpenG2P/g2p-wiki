---
title: PBMS Verification Workflows
type: source
slug: source-gitbook-pbms-features-verification-workflows
sources:
  - gitbook/pbms/features/verification-workflows.md
related:
  - entity-pbms
tags:
  - pbms
  - verification
  - audit
  - enrolment
  - disbursement
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: medium
source_hash: f86cee1a58055093fdcaabf1864ed2169698bc676fc6612b42896520498ce95b
source_urls:
  - 'https://docs.openg2p.org/latest/pbms/features/verification-workflows'
---
## Origin

GitBook page at `gitbook/pbms/features/verification-workflows.md`, part of the PBMS features documentation.

## Summary

PBMS supports a configurable multi-step verification process applied before finalising enrolment or disbursement lists. Programs can define how many verifications are required. Each verification step is logged with the verifier's identity and a timestamp, and verifiers may attach supporting documents (such as feedback or confirmations from local community offices). Together these features produce an audit trail that supports accountability for beneficiary lists.

## Key claims

- Programs can configure the number of verifications required before enrolment or disbursement lists are finalised.
- Each verification is recorded with verifier identification and a timestamp.
- Verifiers can upload supporting documents (e.g., feedback or confirmations from local community offices).
- The verification process creates an audit trail intended to strengthen credibility and accountability of beneficiary lists.

## Terminology introduced

- **Verification workflow** — a configurable, multi-step approval process within PBMS applied prior to finalising enrolment or disbursement lists.

## Cross-references

- PBMS (Programme and Beneficiary Management System)
- Enrolment lists
- Disbursement lists

## Notes for synthesis

The source is brief and high-level; it does not specify the data model for verifications, the UI surface, or how verifier identity is established (e.g., whether it ties into Keycloak roles). The number-of-verifications configuration mechanism is not described in detail. Entity synthesis should seek corroborating sources (OpenAPI specs, migrations) to fill these gaps.
