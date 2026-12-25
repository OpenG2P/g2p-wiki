---
title: 'PBMS Design: Enrolment Workflow'
type: source
slug: source-gitbook-pbms-design-enrolment-workflow
sources:
  - gitbook/pbms/design/enrolment-workflow.md
related:
  - entity-pbms
tags:
  - pbms
  - enrolment
  - workflow
  - beneficiary
  - disbursement
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: low
source_hash: 26c5d41a1e03f8d7906b3af23c4dd7f607f1abf6245b2c872235601321b31cd0
source_urls:
  - https://docs.openg2p.org/products/pbms/design/enrolment-workflow
---
## Origin

GitBook page at `gitbook/pbms/design/enrolment-workflow.md`, part of the PBMS (Program Beneficiary Management System) design documentation.

## Summary

This source describes the enrolment workflow within PBMS at a high level. An enrolment cycle consists of a sequence of steps culminating in a beneficiary list being approved for "Final Enrolment," at which point the cycle is complete and no further beneficiary lists can be added. The approved beneficiary list from a cycle serves as the basis for all future disbursements until a new enrolment cycle is initiated and a new list is approved. The detailed step-by-step flow is presented via an embedded Miro board diagram rather than inline text, making the source sparse on procedural specifics.

## Key claims

- An enrolment cycle follows defined sequential steps (detailed in an external Miro diagram).
- Approving a list as "Approved for Final Enrolment" marks the enrolment cycle as complete.
- Once a cycle is complete, no new beneficiary lists can be created under it.
- The approved beneficiary list is the basis for all disbursements until a new enrolment cycle produces a new approved list.

## Terminology introduced

- **Enrolment cycle** — a bounded period during which beneficiary lists are created and approved; ends when a list is marked "Approved for Final Enrolment."
- **Approved for Final Enrolment** — the terminal approval state of a beneficiary list that closes the enrolment cycle and authorises disbursements.
- **Beneficiary list** — the output of an enrolment cycle; defines who receives disbursements.

## Cross-references

- PBMS (Program Beneficiary Management System) — the module this workflow belongs to.
- Disbursements — downstream process dependent on the approved beneficiary list.
- Enrolment cycle — a concept referenced across PBMS design pages.

## Notes for synthesis

- The primary content of this page is an embedded Miro board (`https://miro.com/app/board/uXjVIgk77Mw=`); the actual step-by-step workflow is not available in the raw text. Confidence is `low` because the source text captures only the boundary conditions (cycle start, final approval, disbursement link) and not the intermediate steps.
- A synthesis pass building an entity or concept page for PBMS enrolment should treat this source as confirming the cycle/list/disbursement relationship but should not rely on it for a complete workflow description.
