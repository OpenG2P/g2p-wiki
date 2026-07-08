---
title: 'G2P Bridge: Warehouse Allocation Features'
type: source
slug: source-gitbook-products-g2p-bridge-features-warehouse-allocation
sources:
  - gitbook/products/g2p-bridge/features/warehouse-allocation.md
related:
  - entity-g2p-bridge
tags:
  - g2p-bridge
  - warehouse
  - allocation
  - commodity
  - distribution
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 768f0009767b1cbeb97dc0543528f298da0521cfe10b68d87c8f587b8dc9d51a
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/g2p-bridge/features/warehouse-allocation
---
## Origin

GitBook page at `gitbook/products/g2p-bridge/features/warehouse-allocation.md`, part of the G2P Bridge product features documentation.

## Summary

This source describes the warehouse allocation feature set within G2P Bridge, which governs how distribution warehouses are assigned to serve beneficiaries receiving commodity or combined benefit programs. Allocation enforces two hard constraints — warehouse authorization for the specific commodity and geographic coverage of the beneficiary's area — and applies a balancing rule to distribute load among eligible warehouses. Warehouse allocation is explicitly scoped to commodity and combined benefit programs; cash-only programs are excluded.

## Key claims

- Warehouses are assigned to geographic zones for commodity distribution.
- Only warehouses explicitly authorized for a specific program's commodity may be allocated.
- Only warehouses that serve the beneficiary's geographic area are eligible for allocation.
- When multiple warehouses are eligible, selection is distributed among them for balance.
- Warehouse allocation applies only to commodity and combined benefit programs, not to cash-only programs.

## Terminology introduced

- **Warehouse allocation** — the process of assigning a distribution warehouse to a beneficiary or disbursement, subject to authorization and geographic constraints.
- **Warehouse authorization** — a permission indicating that a warehouse is cleared to store and distribute a specific program's commodity.
- **Geographic coverage** — the defined area a warehouse is authorized to serve, used to match warehouses to beneficiary locations.
- **Commodity benefit** — a benefit type delivered as physical goods rather than cash, requiring warehouse-based distribution.
- **Combined benefit program** — a program that includes both cash and commodity components; warehouse allocation applies to the commodity portion.

## Cross-references

- G2P Bridge (product)
- Benefit programs (commodity, combined, cash-only)
- Disbursement / distribution management

## Notes for synthesis

The source is sparse — it is a feature list without implementation detail. It does not describe how geographic zones are defined, how warehouse authorization is managed, or what the balancing algorithm looks like. The exclusion of cash-only programs is a clear business rule worth surfacing in any entity page for G2P Bridge disbursement logic.
