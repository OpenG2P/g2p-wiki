---
title: Farmer Registry
type: source
slug: source-gitbook-products-registry-farmer-registry
sources:
  - gitbook/products/registry/farmer-registry.md
related:
  - entity-farmer-registry
  - entity-openg2p-registry-gen2-core
tags:
  - registry
  - farmer-registry
  - domain-model
  - extensions
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: 58f2d5009219215896f9ee116ae58485fb3b0fe1a08f0186066d7a8ac94235b8
source_urls:
  - 'https://docs.openg2p.org/latest/products/registry/farmer-registry'
---
## Origin

GitBook page at `gitbook/products/registry/farmer-registry.md`, part of the OpenG2P documentation under Products > Registry.

## Summary

The Farmer Registry is a concrete instantiation of the OpenG2P Registry Platform combined with farmer-domain extensions from the `openg2p-registry-gen2-extensions` repository. It exposes two registers — Farmer Register and Household Register — and adds nine domain-specific database tables on top of the core platform base classes. Each domain model extends one or more core base classes (`G2PRegister`, `G2PPerson`, `G2PGeo`, `G2PGeoShape`) and adds domain columns for agricultural attributes such as land ownership, crop cultivation, livestock, farm inputs, cooperative membership, and poverty scoring. Every register model has a corresponding history table for version snapshots. The page provides exhaustive column-level documentation for all nine tables, including enumerations and data types.

## Key claims

- Farmer Registry = OpenG2P Registry Platform + Farmer Extensions; it inherits all registry platform features.
- Two registers: Farmer Register (`g2p_register_farmers`) and Household Register (`g2p_register_households`).
- Domain models live in the `openg2p-registry-gen2-extensions` repository under the `openg2p-registry-farmer-extension` package.
- Core base class `G2PRegister` provides `internal_record_id`, `functional_record_id`, `record_name`, `status`, `link_internal_record_id`, and change management fields.
- `G2PPerson` mixin adds person-level fields: given name, family name, date of birth, gender, marital status, foundational ID, email, phone.
- `G2PGeo` mixin adds point-location fields (latitude, longitude, address); `G2PGeoShape` adds polygon/boundary geometry.
- Every register model has a corresponding history table (e.g., `g2p_register_history_farmers`) for version snapshots.
- Farmer table (`g2p_register_farmers`) adds disability type/severity, source of income, education level, language spoken, phone possession, and masked national ID columns.
- Household table (`g2p_register_households`) tracks group-level data: household head, size, member counts by gender/age, and land ownership flag.
- Household Member table (`g2p_register_household_members`) is linked to a Household via `link_internal_record_id` and adds a single `is_disabled` boolean.
- Land table (`g2p_register_lands`) extends `G2PGeoShape` for polygon geometry and tracks ownership type, land size, soil fertility, farming type, and year/means of acquisition.
- Crop table (`g2p_register_crops`) captures commodity, planting date, season, and end use (human consumption, animal feed, biofuels, other).
- Livestock table (`g2p_register_livestocks`) is linked to a Land record and stores livestock type, breed, head count, and rearing system.
- Farm Inputs table (`g2p_register_farm_inputs`) records access to fertilizers, pesticides, improved seeds, water sources, machinery, and finance.
- Membership Details table (`g2p_register_membership_details`) captures primary cooperative, cooperative union, and farmer cluster membership plus role within the cluster.
- Poverty Score table (`g2p_register_poverty_scores`) stores assessed poverty score value and methodology type (e.g., PMT, PPI), linked to a Household.

## Terminology introduced

- **Farmer Registry** — the product combining OpenG2P Registry Platform with farmer-domain extensions.
- **Register** — a core registry concept; a top-level data entity (e.g., Farmer Register, Household Register) extending `G2PRegister`.
- **G2PRegister** — the abstract base class for all registers, providing internal/functional record IDs, status, and change management fields.
- **G2PPerson** — mixin base class for person-level demographic fields.
- **G2PGeo** — mixin base class for point-location (lat/lon/address) fields.
- **G2PGeoShape** — mixin base class for polygon/boundary geometry data.
- **G2PRegisterHistory** — abstract base for history/version snapshot tables.
- **link_internal_record_id** — the foreign-key column used to link supporting tables (members, land, crop, livestock, inputs, membership, poverty score) back to their parent register record.
- **Farmer cluster** — an agricultural grouping with defined roles (LEAD, DEPUTY, SECRETARY, ACCOUNTANT, MEMBER).
- **PMT / PPI** — poverty measurement methodologies referenced as poverty score types.

## Cross-references

- OpenG2P Registry Platform (the base platform Farmer Registry extends)
- Registry Concepts (defines the concept of a "register")
- Registry Features (all of which are inherited by Farmer Registry)
- Registry Versions (versioning information applies to Farmer Registry)
- openg2p-registry-gen2-extensions repository (houses the farmer extension package)
- openg2p-registry-gen2-core repository (defines G2PRegister, G2PPerson, G2PGeo, G2PGeoShape, G2PRegisterHistory base classes)
- National Social Registry (sibling registry product on the same platform)

## Notes for synthesis

- The source does not document API endpoints or UI surfaces — only the data model layer. Entity synthesis should note this gap and look to the registry platform and extensions repos for API/UI coverage.
- The Poverty Score table is linked to a Household, not a Farmer — this is worth surfacing explicitly in entity pages to avoid confusion.
- Livestock is linked to a Land record (not directly to a Farmer), which is a non-obvious indirection that entity synthesis should flag.
- The source references Registry versions but does not enumerate them; the `registry/versions/` page is the authoritative source for that detail.
- Enum values are fully documented in this source and should be treated as high-confidence for entity pages describing the Farmer domain model.
