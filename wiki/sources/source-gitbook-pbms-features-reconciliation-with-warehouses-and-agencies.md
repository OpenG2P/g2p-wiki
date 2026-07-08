---
title: 'PBMS Features: Reconciliation with Warehouses & Agencies'
type: source
slug: source-gitbook-pbms-features-reconciliation-with-warehouses-and-agencies
sources:
  - gitbook/pbms/features/reconciliation-with-warehouses-and-agencies.md
related:
  - entity-g2p-bridge
  - entity-pbms
tags:
  - pbms
  - reconciliation
  - proof-of-delivery
  - physical-goods
  - agency-mobile-app
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 2660bc48b39174c573158110329168d55cf59139e5d119cf9c2e6048e4c2ae30
source_urls:
  - >-
    https://docs.openg2p.org/latest/pbms/features/reconciliation-with-warehouses-and-agencies
---
## Origin

GitBook page at `gitbook/pbms/features/reconciliation-with-warehouses-and-agencies.md`, part of the PBMS features section.

## Summary

For programs that distribute physical goods or services, PBMS supports disbursement reconciliation through a Proof of Delivery (PoD) mechanism. OpenG2P provides a dedicated Agency mobile application that field agents use to record delivery evidence on-site. The app captures biometric verification, geolocation data, photographs of beneficiaries, and audit trails. All collected evidence is uploaded into the G2P Bridge, creating a complete fulfilment record that ensures accountability in physical disbursement programs.

## Key claims

- PBMS uses Proof of Delivery mechanisms to reconcile disbursements for physical goods/services programs.
- OpenG2P provides an Agency mobile application for field agents to record delivery evidence.
- The Agency app supports biometric verification of beneficiaries at point of delivery.
- The app captures geolocation data and allows agents to photograph beneficiaries as evidence.
- The app logs audit trails of delivery activity.
- All evidence collected by the Agency app is uploaded into the G2P Bridge.
- The G2P Bridge holds the complete fulfilment record for accountability purposes.

## Terminology introduced

- **Proof of Delivery (PoD)** — the reconciliation mechanism used by PBMS when programs distribute physical goods or services; evidence collected in the field and uploaded to confirm fulfilment.
- **Agency mobile application** — an OpenG2P-provided app used by field agents to record and upload delivery evidence.
- **G2P Bridge** — the system into which all delivery evidence (biometrics, geolocation, photos, audit trails) is uploaded for fulfilment record-keeping.

## Cross-references

- PBMS (Payments and Benefits Management System) — the module this feature belongs to.
- G2P Bridge — receives and stores all uploaded delivery evidence.
- Agency mobile application — the field tool for capturing PoD data.

## Notes for synthesis

The source is a single short paragraph; it describes the feature at a high level without detailing the PoD data schema, the upload protocol between the Agency app and G2P Bridge, or how reconciliation failures are handled. No mention of warehouse-side reconciliation despite the section title including "Warehouses" — the content covers only the agency/agent side. A synthesis pass on the entity for PBMS or G2P Bridge should note this gap and flag whether warehouse reconciliation is handled by a separate flow.
