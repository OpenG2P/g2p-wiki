---
title: Warehouse Allocator — G2P Bridge Tech Guide
type: source
slug: source-gitbook-products-g2p-bridge-tech-guides-warehouse-allocator
sources:
  - gitbook/products/g2p-bridge/tech-guides/warehouse-allocator.md
related:
  - entity-g2p-bridge
  - entity-pbms
tags:
  - g2p-bridge
  - warehouse
  - allocation
  - distribution
  - geographic-zones
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: medium
source_hash: 05223b06788a4c1e748087160c51be37bb41221fa7d61ac66837d8cde8f84a36
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/g2p-bridge/tech-guides/warehouse-allocator
---
## Origin

GitBook tech guide at `gitbook/products/g2p-bridge/tech-guides/warehouse-allocator.md`, documenting the design and implementation of the `openg2p-g2p-bridge-warehouse-allocator` module.

## Summary

The Warehouse Allocator is a G2P Bridge module responsible for assigning physical distribution warehouses to large geographic zones during benefit disbursement planning. It mirrors the Agency Allocator pattern but operates at the large-geo level rather than small-geo, and is more tolerant of missing coverage — when no eligible warehouse is found for a zone, it logs and continues rather than raising an exception. Eligibility is determined by intersecting warehouses authorized for a given program/benefit code against warehouses with geographic coverage of the large zone, with random selection among eligible candidates. The module uses the PBMS database and follows the same factory/interface/reference-implementation pattern as other G2P Bridge allocator components.

## Key claims

- Module name is `openg2p-g2p-bridge-warehouse-allocator`; primary implementation class is `WarehouseAllocatorRefImpl`.
- `allocate_warehouse()` accepts a `large_geo_list` (list of dicts with `batch_control_geo_id`, `administrative_zone_id_large`, `large_geo_Mnemonic`), a `benefit_code_id` string, and a `program_id` string.
- Eligibility is the intersection of: warehouses authorized for the program+benefit_code (from `G2PWarehouseProgramBenefitCode`) AND warehouses covering the large geographic zone (from `G2PAdministrativeAreaLargeWarehouseRel`).
- Selection among eligible warehouses is random via Python's `random.choice()` — no load-balancing in the reference implementation.
- Unlike the Agency Allocator, a geo with no eligible warehouse does **not** raise an exception; it logs an info/warning and continues to the next geo.
- Database connection uses engine key `db_engine_pbms` (PBMS database), with SQLAlchemy sessionmaker and `expire_on_commit=False`.
- Three database tables are required: `G2PWarehouse`, `G2PWarehouseProgramBenefitCode` (fields: warehouse_id, program_id, benefit_code_id, additional_info JSON), and `G2PAdministrativeAreaLargeWarehouseRel` (fields: g2p_administrative_area_large_id, g2p_warehouse_id).
- A factory class `WarehouseAllocatorFactory` provides `get_warehouse_allocator()` following the same BaseService/factory pattern used across G2P Bridge allocators.
- Logger name is `warehouse_allocator_ref_impl`.
- The exact return fields beyond `batch_control_geo_id` and `administrative_zone_id_large` are noted as needing verification from the actual database schema.

## Terminology introduced

- **Warehouse Allocator** — component that maps large geographic zones to physical distribution warehouses for a given program and benefit code.
- **large_geo_list** — input list of large administrative zones requiring warehouse assignment; contrasts with `small_geo_list` used by the Agency Allocator.
- **G2PWarehouseProgramBenefitCode** — authorization matrix table recording which warehouses are permitted to serve which program/benefit-code combinations.
- **G2PAdministrativeAreaLargeWarehouseRel** — geographic coverage table linking large administrative zones to the warehouses that serve them.
- **db_engine_pbms** — SQLAlchemy engine key referencing the PBMS (Program Benefit Management System) database used by G2P Bridge allocator modules.

## Cross-references

- G2P Bridge module (`openg2p-g2p-bridge-warehouse-allocator`)
- Agency Allocator (counterpart operating at small-geo level; raises exception on empty vs. this module's log-and-continue)
- PBMS (Program Benefit Management System) database
- G2P Bridge factory/interface/reference-implementation component pattern

## Notes for synthesis

- The source explicitly flags that the exact return fields beyond `batch_control_geo_id` and `administrative_zone_id_large` need verification from the actual schema — confidence on the response structure is low.
- There is a noted typo in the actual code: `large_geo_Mnemonic` (capital M) in the interface definition; synthesis should not silently correct this, as it reflects the real code surface.
- The divergent error-handling between Agency Allocator (raises exception) and Warehouse Allocator (logs and continues) is a meaningful design distinction worth capturing in any entity or comparison page covering G2P Bridge allocators.
- Random selection with no load-balancing is called out as a reference-implementation characteristic — production deployments may substitute a different strategy via the factory pattern.
