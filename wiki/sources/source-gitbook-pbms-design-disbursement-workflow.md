---
title: Disbursement Workflow (PBMS Design)
type: source
slug: source-gitbook-pbms-design-disbursement-workflow
sources:
  - gitbook/pbms/design/disbursement-workflow.md
related:
  - entity-g2p-bridge
  - entity-pbms
tags:
  - pbms
  - disbursement
  - g2p-bridge
  - workflow
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: low
source_hash: d34b5bbfe3120f5fa15efa5681f8476f73a143e1f939ca0a691096a1265b2dd3
source_urls:
  - https://docs.openg2p.org/products/pbms/design/disbursement-workflow
---
## Origin

GitBook page at `gitbook/pbms/design/disbursement-workflow.md`, part of the PBMS design documentation.

## Summary

This page describes the disbursement cycle workflow in PBMS. Once a disbursement list is approved under a disbursement cycle, PBMS hands it off to G2P Bridge, which then processes it automatically based on benefit codes and the geographical distribution of beneficiaries. No manual intervention is required within G2P Bridge. The resulting disbursement status is visible in the Priority List UI under two tabs: Disbursement Envelopes and Disbursement Batches.

## Key claims

- A disbursement cycle produces a disbursement list that, once approved, is handed to G2P Bridge for processing.
- G2P Bridge routes and processes disbursements based on benefit codes and geographical distribution of beneficiaries.
- Processing within G2P Bridge is fully automated — no manual intervention is required.
- Post-processing status is exposed in the Priority List view via two tabs: "View Disbursement Envelopes" and "View Disbursement Batches."
- The UI surfaces at least four views for a disbursement list: summary information, verifications, envelopes, and batches.

## Terminology introduced

- **Disbursement cycle** — a cycle under which disbursement lists are prepared and approved in PBMS.
- **Disbursement list / Priority List** — the approved list of beneficiaries and amounts handed to G2P Bridge for payment processing.
- **Disbursement Envelopes** — a G2P Bridge concept grouping disbursements for processing; visible as a tab in the Priority List UI.
- **Disbursement Batches** — a further subdivision of envelopes for actual payment dispatch; visible as a tab in the Priority List UI.
- **G2P Bridge** — the downstream component that receives approved disbursement lists from PBMS and handles the automated payment processing.

## Cross-references

- PBMS (Program and Benefit Management System)
- G2P Bridge
- Disbursement cycle
- Priority List UI

## Notes for synthesis

- The page is primarily navigational/UI-oriented with screenshots and a Miro board link; it contains very little architectural or data-model detail. The Miro diagram (`https://miro.com/app/board/uXjVIgcVrck=`) is the primary design artefact but is external and not captured in `raw/`.
- The relationship between "envelopes" and "batches" (hierarchy, how they are created, what triggers the split) is not explained in this source — synthesis should look for deeper G2P Bridge documentation.
- Benefit codes and geographical distribution are mentioned as routing criteria but not defined here; their schema lives elsewhere.
- Confidence is low because substantive design content is deferred to an external Miro board not ingested into `raw/`.
