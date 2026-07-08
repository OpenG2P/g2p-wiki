---
title: 'G2P Bridge Features: Agency Allocation'
type: source
slug: source-gitbook-products-g2p-bridge-features-agency-allocation
sources:
  - gitbook/products/g2p-bridge/features/agency-allocation.md
related:
  - entity-g2p-bridge
tags:
  - g2p-bridge
  - agency
  - allocation
  - delivery
  - geographic
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: medium
source_hash: efecc59c123f3675a5d053cf2587c1b2239cb29efc71384f34e34ceb1301e2ae
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/g2p-bridge/features/agency-allocation
---
## Origin

GitBook page at `gitbook/products/g2p-bridge/features/agency-allocation.md`, part of the G2P Bridge product features section.

## Summary

This source describes the agency allocation feature of G2P Bridge, which governs how delivery agencies are assigned to serve beneficiaries. Agencies are matched to geographic zones and must be explicitly authorized to deliver specific program/benefit combinations. When multiple eligible agencies exist, the system distributes load across them rather than concentrating on one. The feature also captures contact details for agency administrators and supports storing additional agency attributes such as capacity and specialization.

## Key claims

- Delivery agencies are assigned to geographic zones based on capability and authorization.
- Only agencies authorized for a specific program/benefit combination may be allocated to that program.
- Only agencies that cover the beneficiary's geographic zone are eligible for allocation.
- When multiple agencies are eligible, one is selected to achieve balanced distribution across eligible agencies.
- Agency administrator contact information (name, email, phone) is recorded to support official notifications.
- Additional agency attributes such as capacity and specialization can be stored and managed.

## Terminology introduced

- **Delivery agency** — an entity responsible for distributing benefits to beneficiaries within a geographic zone.
- **Agency authorization** — an explicit permission linking an agency to a specific program/benefit combination, required before allocation.
- **Geographic zone** — the territorial unit used to match beneficiaries to eligible delivery agencies.
- **Agency attributes** — extensible metadata on an agency (e.g., capacity, specialization) beyond core identity and contact fields.

## Cross-references

- G2P Bridge (product)
- Program/benefit combinations (OpenG2P program management concepts)
- Beneficiary geographic data (Social Registry or equivalent)

## Notes for synthesis

The source is a feature-list document with no implementation detail — it names capabilities but provides no API shape, data model, or configuration surface. Confidence is medium because the claims are clear but thin; an entity or concept page on G2P Bridge agency allocation should note that this source only establishes intent, not mechanics. The relationship between "geographic zone" here and whatever zone/region model exists in the broader OpenG2P stack is unresolved and worth cross-checking against registry and bridge entity pages.
