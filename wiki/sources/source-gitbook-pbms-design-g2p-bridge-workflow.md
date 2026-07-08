---
title: 'PBMS Design: G2P Bridge Post-Disbursement Workflow'
type: source
slug: source-gitbook-pbms-design-g2p-bridge-workflow
sources:
  - gitbook/pbms/design/g2p-bridge-workflow.md
related:
  - entity-g2p-bridge
  - entity-pbms
tags:
  - pbms
  - g2p-bridge
  - disbursement
  - workflow
  - design
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: low
source_hash: 7d99807db132323cc97c5e70ea8bb9fad04039f66c2a522f5f94b8e19ed853e6
source_urls:
  - 'https://docs.openg2p.org/latest/pbms/design/g2p-bridge-workflow'
---
## Origin

GitBook page at `gitbook/pbms/design/g2p-bridge-workflow.md`, part of the PBMS design documentation section.

## Summary

This page describes the post-disbursement workflow that begins once an approved disbursement list is handed off from PBMS to G2P Bridge. G2P Bridge receives the work as Envelopes containing Disbursements organised into batches, then processes those disbursements downstream. The page is intentionally sparse — it embeds a Miro board diagram for the visual flow and defers to the G2P Bridge feature documentation for the detailed process description. No step-by-step logic or error-handling behaviour is documented here.

## Key claims

- An approved disbursement list is handed over to G2P Bridge for further downstream processing.
- G2P Bridge's input unit of work is an Envelope; Disbursements are organised into batches under each Envelope.
- The detailed process flow within G2P Bridge is documented separately at the G2P Bridge features section (cash, goods, and services).
- A Miro board (`uXjVJflnNxg`) is the authoritative visual representation of the post-disbursement workflow.

## Terminology introduced

- **Envelope** — the top-level container handed to G2P Bridge that groups one or more disbursement batches.
- **Disbursement** — an individual payment record organised within an Envelope, processed by G2P Bridge.
- **Post-disbursement workflow** — the phase of processing that begins after PBMS approves a disbursement list and transfers control to G2P Bridge.

## Cross-references

- G2P Bridge (the downstream processing system that receives Envelopes and Disbursements from PBMS)
- PBMS (the originating system that approves and hands off disbursement lists)
- G2P Bridge feature documentation — cash, goods, and services section

## Notes for synthesis

- This page contains almost no procedural detail; it is a signpost to the Miro board and the G2P Bridge feature docs. Any entity or flow page covering the PBMS→G2P Bridge handoff should consult those sources directly rather than relying on this page.
- The Envelope/batch model is stated but not defined here — the entity synthesis pass should look to G2P Bridge source files for the authoritative data model.
- Confidence is `low` because the source provides only two factual claims and delegates all detail elsewhere.
