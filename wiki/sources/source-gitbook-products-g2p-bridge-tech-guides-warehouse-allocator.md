---
title: Warehouse Allocator — G2P Bridge Tech Guide
type: source
slug: source-gitbook-products-g2p-bridge-tech-guides-warehouse-allocator
sources:
  - gitbook/products/g2p-bridge/tech-guides/warehouse-allocator.md
related: []
tags:
  - g2p-bridge
  - warehouse
  - allocator
  - connector
  - tech-guide
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: medium
source_hash: 3df67d1cb921ce2c7a45fb65602d166ee0e0b8f193c3bfdb566ea064dcdb79fc
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/g2p-bridge/tech-guides/warehouse-allocator
---
## Origin

GitBook tech guide at `gitbook/products/g2p-bridge/tech-guides/warehouse-allocator.md`, part of the G2P Bridge connector documentation series.

## Summary

This page documents the design and reference implementation of the `openg2p-g2p-bridge-warehouse-allocator` module, one of the pluggable connector interfaces in G2P Bridge. The `WarehouseAllocator` interface takes a list of large geographic zones plus a benefit code and program identifier, and returns a warehouse allocation record per zone. The reference implementation (`WarehouseAllocatorRefImpl`) resolves eligible warehouses by intersecting the set of program/benefit-code-authorised warehouses with the set of warehouses geographically covering each large zone, then randomly selects one from the eligible intersection. Unlike the sibling Agency Allocator, it does not raise an exception when no warehouse is found for a zone — it logs a warning and continues. The module is exposed via a factory (`WarehouseAllocatorFactory`) and uses the PBMS database connection (`db_engine_pbms`).

## Key claims

- Module name is `openg2p-g2p-bridge-warehouse-allocator`; primary class is `WarehouseAllocatorRefImpl`.
- Interface method `allocate_warehouse` accepts `large_geo_list` (list of dicts with `batch_control_geo_id`, `administrative_zone_id_large`, and a mnemonic field), `benefit_code_id` (string), and `program_id` (string).
- Eligible warehouse resolution uses set intersection: authorised warehouses for the program/benefit code ∩ warehouses mapped to the large geographic zone.
- Selection from the eligible intersection is random via `random.choice()` — no load-balancing in the reference implementation.
- If no eligible warehouse exists for a zone, the implementation logs an info/warning message and continues to the next zone (does NOT raise an exception).
- Three database tables are required: `G2PWarehouse` (master data), `G2PWarehouseProgramBenefitCode` (authorisation matrix with `warehouse_id`, `program_id`, `benefit_code_id`, `additional_info` JSON), and `G2PAdministrativeAreaLargeWarehouseRel` (large-geo-to-warehouse mapping).
- Uses the PBMS database engine (`db_engine_pbms`) via SQLAlchemy sessionmaker with `expire_on_commit=False`.
- Factory class `WarehouseAllocatorFactory.get_warehouse_allocator()` returns the active implementation via `BaseService` component resolution.
- Key contrast with Agency Allocator: warehouse allocator operates on large geographic zones (not small), accepts string IDs for benefit/program (not dicts), and is silent on empty results rather than raising.

## Terminology introduced

- **WarehouseAllocator** — interface for the warehouse-assignment connector in G2P Bridge.
- **WarehouseAllocatorRefImpl** — the bundled reference implementation of `WarehouseAllocator`.
- **large_geo_list** — input parameter representing large administrative geographic zones, as distinct from the small geographic zones used by the Agency Allocator.
- **G2PWarehouseProgramBenefitCode** — authorisation matrix table linking warehouses to the programs and benefit codes they are permitted to serve.
- **G2PAdministrativeAreaLargeWarehouseRel** — geographic coverage table mapping large administrative areas to warehouses.
- **db_engine_pbms** — SQLAlchemy engine key for the PBMS database, shared with other G2P Bridge components.

## Cross-references

- G2P Bridge connector extensibility and the end-to-end "write your own connector" flow (referenced as the parent guide).
- Agency Allocator — sibling connector operating on small geographic zones; explicitly compared throughout.
- PBMS (Programme and Benefit Management System) — provides the database backend used by the warehouse allocator.

## Notes for synthesis

- The source notes that the mnemonic field name in `large_geo_list` "appears to be a typo in actual code" (`large_geo_Mnemonic`), suggesting the interface definition may have an inconsistency worth flagging.
- The exact return fields of the allocation record are described as "partially visible" and "need verification from actual database schema" — the response structure claim carries low confidence.
- The random selection strategy is explicitly called out as a limitation of the reference implementation; production deployments are expected to replace it with a load-balancing or priority-based strategy via the connector pattern.
- Synthesis of the G2P Bridge entity page should note that warehouse and agency allocators share the same set-intersection algorithm pattern but differ in geographic granularity and error behaviour, which implies a deliberate design choice about failure semantics at each geographic level.
