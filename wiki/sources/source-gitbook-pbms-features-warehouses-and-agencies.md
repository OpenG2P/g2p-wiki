---
title: PBMS Warehouses and Agencies
type: source
slug: source-gitbook-pbms-features-warehouses-and-agencies
sources:
  - gitbook/pbms/features/warehouses-and-agencies.md
related:
  - entity-openg2p-deployment
  - entity-pbms
tags:
  - pbms
  - warehouses
  - agencies
  - distribution
  - benefit-delivery
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: dca6ceecc8dae5aeb0b539312acfc1dc4d5ab4059534bb548207247bffba39b6
source_urls:
  - 'https://docs.openg2p.org/latest/pbms/features/warehouses-and-agencies'
---
## Origin

GitBook documentation page at `gitbook/pbms/features/warehouses-and-agencies.md`, part of the PBMS features section.

## Summary

Warehouses and Agencies are the two-tier distribution infrastructure within PBMS for dispatching goods, services, or cash to beneficiaries. Warehouses represent higher-level dispatch points (districts, states) while agencies represent localised points (localities, postcodes, neighbourhoods). Both are allocated via association rules keyed on geography and benefit codes. PBMS sends notifications to each tier: warehouses receive instructions naming the agencies responsible for collecting inventory; agencies receive beneficiary and entitlement details for last-mile delivery. For cash programs, sponsor banks are treated as warehouses.

## Key claims

- Warehouses are the points from which goods, services, or cash are dispatched in PBMS.
- For cash-based programs, sponsor banks holding program funds are treated as warehouses.
- Warehouse allocation is determined by association rules based on geography and benefit codes.
- Warehouses are mapped to larger geographic entities such as states or districts.
- PBMS sends notifications to warehouses with instructions listing the agencies responsible for collecting inventory and distributing it to beneficiaries.
- Agencies function similarly to warehouses but operate at smaller geographic areas (localities, postcodes, or neighbourhoods).
- Agency allocation uses the same association-rule mechanism (geography and benefit codes) as warehouse allocation.
- PBMS sends notifications to agencies containing beneficiary details and their entitlements.
- The geographic granularity of warehouse allocation is configurable.

## Terminology introduced

- **Warehouse** — a dispatch point for goods, services, or cash in PBMS; sponsor banks are treated as warehouses in cash programs.
- **Agency** — a localised distribution point that operates under a warehouse; handles last-mile beneficiary delivery.
- **Association rules** — the mechanism in PBMS that maps warehouses and agencies to beneficiaries based on geography and benefit codes.

## Cross-references

- PBMS (Payments and Benefits Management System)
- Sponsor banks (external financial institutions treated as warehouses in cash programs)

## Notes for synthesis

The source describes a two-tier geographic hierarchy (warehouse → agency) but does not clarify whether this hierarchy is strictly enforced or whether a single-tier deployment (agencies only, or warehouses only) is supported. The configurability note on warehouse geographic granularity suggests flexibility, but the lower bound is not specified.
