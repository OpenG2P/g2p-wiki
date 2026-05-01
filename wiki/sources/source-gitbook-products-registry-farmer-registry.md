---
title: Farmer Registry
type: source
slug: source-gitbook-products-registry-farmer-registry
sources:
  - gitbook/products/registry/farmer-registry.md
related: []
tags:
  - registry
  - farmer-registry
  - domain-model
  - agriculture
created: 2026-05-01T00:00:00.000Z
updated: 2026-05-01T00:00:00.000Z
confidence: high
source_hash: 58f2d5009219215896f9ee116ae58485fb3b0fe1a08f0186066d7a8ac94235b8
---
## Origin

GitBook page at `gitbook/products/registry/farmer-registry.md` in the OpenG2P documentation, describing the Farmer Registry product built on top of the OpenG2P Registry Platform.

## Summary

The Farmer Registry is a specialisation of the OpenG2P Registry Platform that adds farmer-domain extensions to the core platform. It comprises two top-level registers — Farmer and Household — along with several supporting sub-tables for land parcels, crops, livestock, farm inputs, membership details, and poverty scores. All domain models extend core platform base classes (`G2PRegister`, `G2PPerson`, `G2PGeo`, `G2PGeoShape`) and add domain-specific columns; inherited fields (identifiers, name, date of birth, gender, geo-coordinates, status) are not re-declared in the extension models. Every register model has a corresponding history table for version snapshots. The domain model source code is maintained in the `openg2p-registry-gen2-extensions` repository under the `openg2p-registry-farmer-extension` module.

## Key claims

- Farmer Registry = OpenG2P Registry Platform + Farmer Extensions; it inherits all registry platform features.
- There are two registers: **Farmer Register** (`g2p_register_farmers`) and **Household Register** (`g2p_register_households`).
- The Farmer model extends `G2PRegister`, `G2PPerson`, and `G2PGeo`; domain-specific columns include disability type/severity, source of income, education level, language spoken, and a masked national ID.
- The Household model extends `G2PRegister` and `G2PGeo` (not `G2PPerson`); it tracks household size, member counts by gender, number of children, and whether other land owners exist in the household.
- Household Member (`g2p_register_household_members`) extends `G2PRegister`, `G2PPerson`, and `G2PGeo`; it is linked to a Household via `link_internal_record_id`.
- Land (`g2p_register_lands`) extends `G2PRegister`, `G2PGeo`, and `G2PGeoShape` (polygon support); it captures ownership type, land size with unit, soil fertility, current land use, farming type, and year/means of acquisition.
- Crop (`g2p_register_crops`) is linked to a Farmer and records commodity, planted date, season, and end use.
- Livestock (`g2p_register_livestocks`) is linked to a Land record and records livestock type, breed, head count, and rearing system.
- Farm Inputs (`g2p_register_farm_inputs`) is linked to a Farmer and records use of fertilizer, pesticide, insecticide, improved seeds, water source, access to machinery, and access to finance.
- Membership Details (`g2p_register_membership_details`) records cooperative and farmer-cluster membership, including cooperative names and cluster role (Lead, Deputy, Secretary, Accountant, Member).
- Poverty Score (`g2p_register_poverty_scores`) is linked to a Household and stores a computed score and its methodology type (e.g., PMT, PPI).
- Every register model has a corresponding history table (e.g., `g2p_register_history_farmers`) for version snapshots.
- Base class `G2PRegister` provides `internal_record_id`, `functional_record_id`, `record_name`, `status`, `link_internal_record_id`, and change-management fields.
- Domain model source is at `openg2p-registry-gen2-extensions` repo, `openg2p-registry-farmer-extension` module, on the `develop` branch.

## Terminology introduced

- **Farmer Registry** — the OpenG2P Registry Platform instantiated with farmer-domain extensions.
- **Register** — a first-class top-level table in the registry that extends `G2PRegister`; Farmer and Household are registers.
- **`G2PRegister`** — abstract base class providing core register fields including internal/functional record IDs, status, and change-management fields.
- **`G2PPerson`** — mixin providing person-level fields (given/family/additional name, date of birth, gender, marital status, foundational ID, email, phone).
- **`G2PGeo`** — mixin providing point-location fields (latitude, longitude, address components).
- **`G2PGeoShape`** — mixin providing polygon/boundary geometry data.
- **`G2PRegisterHistory`** — abstract base for history/version snapshot tables mirroring register models.
- **`link_internal_record_id`** — foreign-key field in `G2PRegister` used to link sub-records (Land, Crop, Livestock, etc.) to their parent register record.
- **Poverty Score** — a stored assessment score for a household, associated with a scoring methodology such as PMT or PPI.

## Cross-references

- OpenG2P Registry Platform (the base platform this product extends)
- OpenG2P Registry Platform features (inherited wholesale by Farmer Registry)
- `openg2p-registry-gen2-extensions` GitHub repository (domain model source code)
- `openg2p-registry-gen2-core` GitHub repository (base class definitions)
- OpenG2P Registry concepts (Register, history tables)

## Notes for synthesis

- The document does not specify which version of the farmer extension is current; the extension repository is referenced at the `develop` branch, not a pinned SHA.
- The Household model deliberately omits `G2PPerson` because a household is a group entity; this is an explicit design decision worth capturing in entity pages.
- Livestock is linked to a **Land** record (not directly to a Farmer), which is a non-obvious relationship that entity synthesis should surface clearly.
- The Poverty Score table is linked to a **Household**, not a Farmer; this is worth noting when synthesising eligibility or targeting concepts.
- The source references `registry/versions/` for version history but does not reproduce version information inline; the entity page should link there rather than claim specific version numbers.
