---
title: 'PBMS Design: Enrolment & Disbursement Cycles'
type: source
slug: source-gitbook-pbms-design-enrolment-and-disbursement-cycles
sources:
  - gitbook/pbms/design/enrolment-and-disbursement-cycles.md
related:
  - entity-pbms
tags:
  - pbms
  - enrolment
  - disbursement
  - cycles
  - program-design
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 5223845cc6d34a1ca0650b5d656089b9d27f220573227c5a24bbe9ceccaee81d
source_urls:
  - >-
    https://docs.openg2p.org/latest/pbms/design/enrolment-and-disbursement-cycles
---
## Origin

GitBook page from the PBMS (Program & Benefit Management System) design section, at path `gitbook/pbms/design/enrolment-and-disbursement-cycles.md`.

## Summary

A benefit program in OpenG2P operates through two distinct, parallel recurring cycles: enrolment cycles and disbursement cycles. These two cycles run simultaneously but at different periodicities — enrolment cycles typically occur less frequently (e.g., every six months) while disbursement cycles occur more frequently (e.g., monthly). Each disbursement cycle operates against the most recently approved enrolment list available at the time it runs, meaning multiple disbursement cycles will reference the same enrolment list until a newer one is approved. The design intentionally decouples beneficiary enrolment from payment execution, allowing programs to disburse payments continuously while enrolment reviews happen on a slower cadence.

## Key claims

- Benefit programs have two distinct repetitive cycle types: enrolment cycles and disbursement cycles.
- The two cycle types run in parallel with different periodicities (enrolment less frequent, disbursement more frequent).
- A disbursement cycle always operates on the latest approved enrolment list available at the time of that disbursement cycle.
- In the example given: enrolment cycles occur every six months (January and June), disbursement cycles occur monthly.
- February–June disbursement cycles all operate on the January enrolment list; July onwards shifts to the June enrolment list once it is created and approved.
- A disbursement cycle does not wait for a new enrolment list — it uses whatever is most recently approved.

## Terminology introduced

- **Enrolment cycle** — a periodic process that produces and approves a list of beneficiaries eligible for a program; occurs on a slower cadence (e.g., semi-annually).
- **Disbursement cycle** — a periodic process that executes payments to beneficiaries; occurs on a faster cadence (e.g., monthly) and references the latest approved enrolment list.
- **Approved enrolment list** — the output of a completed enrolment cycle, which disbursement cycles consume; must be approved before disbursement cycles will reference it.

## Cross-references

- Program & Benefit Management System (PBMS)
- Benefit program configuration (program definition screens for enrolment cycle and disbursement cycle)

## Notes for synthesis

- The source references a Miro board diagram for the visual representation of the two cycles; the diagram is not reproduced in text and its contents are not available beyond what is described in the surrounding prose.
- The source includes two screenshots (Program-Enrolment-Cycles.png, Program-Disbursement-Cycles.png) showing the program definition UI for configuring each cycle type — these are not described in detail beyond their captions.
- No explicit detail is given about what triggers cycle creation (manual vs. scheduled) or what "approved" means procedurally — a gap for the entity synthesis pass to resolve from other sources.
