---
title: 'Registry Design: Verification and Correction (Proposal)'
type: source
slug: source-gitbook-products-registry-registry-design-verification-and-correction
sources:
  - gitbook/products/registry/registry/design/verification-and-correction.md
related: []
tags:
  - registry
  - verification
  - correction
  - design-proposal
  - activity-register
  - entity-register
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 106017e67cba4eb1ad9de01d704119a98a20ca1bd1ce17c2864c26d145807ec8
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/design/verification-and-correction
---
## Origin

GitBook page at `gitbook/products/registry/registry/design/verification-and-correction.md` — a design proposal (Phase 2, not yet built) for unifying verification and correction across entity registers and activity registers in the OpenG2P Registry.

## Summary

This document proposes a single trust layer (verification) and a single correction model applicable to both entity registers (records maintained over time) and activity registers (occurrence records). The proposal distinguishes verification (attestation that data matches reality, never mutating data) from approval (authority to change data) and correction (fixing data that was wrong). Verification is policy-driven and configurable per field, section, whole record, or activity type; outcomes are stored as verification records with evidence, and a derived status (`NOT_REQUIRED`, `PENDING`, `VERIFIED`, `FAILED`, `DISPUTED`) is attached to each target. Corrections mark a change request or superseding activity as an error fix with a reason, and trigger a re-verification of affected fields. The proposal also extends capabilities built for activity registers (named-level locations, reference rules, idempotent ingestion) to entity registers, and adds Beneficiary API endpoints for disputes and activity access. As of this document's writing, the Phase 1 pieces (typed participants, partner corrections of activities, verification status in DCI output) are already built; Phase 2 (the unified model described here) is not.

## Key claims

- The registry's responsibility is authentic and verified records; whether a programme acts on a record is decided outside the registry in PBMS (not the registry's concern).
- Verification **never changes data** — it adds a trust status. A failed verification leads to a correction or void initiated separately.
- Approval (AWE workflow) and verification are explicitly separate: approval governs authority to change data; verification governs whether data is true. Both can apply to the same record.
- Verification policy is configurable per target (field, section, whole record, or activity type), specifying whether required, which methods count, who may verify, and what evidence is expected.
- Five verification statuses are defined: `NOT_REQUIRED`, `PENDING`, `VERIFIED`, `FAILED`, `DISPUTED`. A change or correction to a verified target resets it to `PENDING`.
- A verification activity (field visit, GPS capture, photo) can itself be recorded as an activity record whose outcome creates the verification record — giving verifications a date, place, and evidence chain.
- Entity register corrections are change requests marked as corrections (with a reason); activity register corrections supersede the old activity. Both reset verification on the affected fields.
- Disputes are introduced: a beneficiary claiming a record is wrong triggers verification, then a correction if the claim holds.
- Trusted sources (authenticated partners) can submit signed records that automatically count as verified, with the signature as evidence.
- API changes are additive — existing endpoints keep working.

## Terminology introduced

- **Entity register** — a register whose records are maintained over time (a person, a plot, an animal).
- **Activity register** — a register whose records are occurrences (a visit, a sowing, a vaccination).
- **Verification (attestation)** — an independent check that data matches reality or an authoritative source; never mutates data, only adds a trust status.
- **Correction** — fixing data that was wrong (a typo, a mis-measurement); produces a new version and marks the old value as an error.
- **Change** — reflects that the world changed (a person moved); produces a new version; the old value remains true at that time.
- **Void** — marks a record as not counting (duplicate, event that never happened); the record is kept but excluded.
- **Dispute** — a beneficiary's claim that a record about them is wrong; triggers verification and potentially a correction.
- **Trusted source** — a partner whose authenticated submissions automatically create a verified status with the submission signature as evidence.
- **Verification record** — the stored outcome of a verification attempt, capturing outcome, method, actor, evidence references, remarks, and timestamp.
- **Verification target** — the scope of one verification: a field, a section, the whole record, or an activity type.
- **Verification policy** — configuration per registry specifying which targets require verification, which methods count, who may verify, and what evidence is expected.
- **`geo_dimensions`** — named geographic hierarchy levels on activity records, proposed to be extended to entity records.

## Cross-references

- Registry (Activity register feature and design)
- Registry (Change management)
- Registry (VC issuance)
- PBMS (programme system; decides programme actions on verified records)
- AWE (approval workflow engine; governs authority to change data)
- Partner Management (marks partners as trusted sources)
- DCI sync-search (activity register output carries verification status in DCI envelope)
- Beneficiary API (new endpoints for own activities and disputes, pending beneficiary authentication on registry)
- ODK and agent portal (evidence capture for field-visit verification activities)

## Notes for synthesis

- This is explicitly a **proposal (Phase 2, not yet built)**; synthesis passes must not describe these capabilities as implemented. What is built is stated in the document: typed participants per activity, partner corrections of activities, verification status in activity DCI output.
- The document draws a sharp distinction between approval (AWE) and verification — entity pages for the registry should preserve this separation and not conflate the two.
- Two open questions are unresolved: (1) whether credentials issued from a record should be suspended/revoked when the underlying record is corrected, and (2) whether a `FAILED`-status activity continues to drop out of current state under the unified model.
- The activity-as-verification-record pattern (a field visit recorded as an activity whose outcome sets the verification status) is non-obvious and worth highlighting in entity synthesis for the Registry.
- The proposal introduces a `DISPUTED` status not present today — synthesis of verification-status enumerations in entity pages should note this is proposed, not live.
