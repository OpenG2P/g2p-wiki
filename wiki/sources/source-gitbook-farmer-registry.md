---
title: "Farmer Registry (GitBook)"
type: source
slug: source-gitbook-farmer-registry
sources: [gitbook/products/registry/farmer-registry.md]
related: []
tags: [registry, farmer, domain-model, extension]
created: 2026-05-01
updated: 2026-05-01
confidence: high
---

## Origin

GitBook documentation page at `gitbook/products/registry/farmer-registry.md` describing the Farmer Registry product built on top of the OpenG2P Registry Platform.

## Summary

Farmer Registry is a concrete instantiation of the OpenG2P Registry Platform augmented by farmer-specific domain extensions. It ships two registers — Farmer and Household — whose domain models live in the `openg2p-registry-gen2-extensions` repository. Every model in the registry extends one or more core base classes (`G2PRegister`, `G2PPerson`, `G2PGeo`, `G2PGeoShape`, `G2PRegisterHistory`) and adds domain-specific columns without repeating inherited fields. The page provides full column-level detail for nine tables: Farmer, Household, Household Member, Land, Crop, Livestock, Farm Inputs, Membership Details, and Poverty Score. All supporting tables link back to their parent register record via `link_internal_record_id`, and every register table has a corresponding History snapshot table.

## Key claims

- Farmer Registry = OpenG2P Registry Platform + Farmer Extensions; it inherits all registry platform features.
- The two registers are: Farmer Register (`g2p_register_farmers`) and Household Register (`g2p_register_households`).
- Domain model source is `github.com/OpenG2P/openg2p-registry-gen2-extensions` (branch `develop`), package `openg2p-registry-farmer-extension`.
- Core base classes are defined in `openg2p-registry-gen2-core` at tag `1.0`: `G2PRegister`, `G2PPerson`, `G2PGeo`, `G2PGeoShape`, `G2PRegisterHistory`.
- Every register model has a corresponding History table (e.g., `g2p_register_history_farmers`) for version snapshots.
- The Farmer model (`g2p_register_farmers`) extends `G2PRegister`, `G2PPerson`, and `G2PGeo`; domain columns include disability fields, source of income (enum), language spoken (ISO-639-2), education level, and masked national ID.
- The Household model (`g2p_register_households`) extends `G2PRegister` and `G2PGeo` only — it does not extend `G2PPerson` because a household is a group, not an individual.
- The Household Member model (`g2p_register_household_members`) extends `G2PRegister`, `G2PPerson`, and `G2PGeo`; linked to a Household via `link_internal_record_id`.
- The Land model (`g2p_register_lands`) extends `G2PRegister`, `G2PGeo`, and `G2PGeoShape`; stores land ownership type (OWNER/TENANT/CROP_SHARE), parcel size with unit enum, soil fertility, current land use, farming type, and year/means of acquisition.
- The Crop model (`g2p_register_crops`) extends `G2PRegister`; linked to a Farmer; tracks commodity, planted date, season, and end use.
- The Livestock model (`g2p_register_livestocks`) extends `G2PRegister`; linked to a Land record; tracks livestock type, breed, head count, and rearing system.
- The Farm Inputs model (`g2p_register_farm_inputs`) extends `G2PRegister`; linked to a Farmer; captures boolean flags for fertilizer, pesticide, insecticide, improved seed use, plus water source, machinery access, and finance access.
- The Membership Details model (`g2p_register_membership_details`) extends `G2PRegister`; linked to a Farmer; captures cooperative, cooperative union, and farmer cluster membership including role (LEAD/DEPUTY/SECRETARY/ACCOUNTANT/MEMBER).
- The Poverty Score model (`g2p_register_poverty_scores`) extends `G2PRegister`; linked to a Household; stores a computed poverty score value and its methodology type (e.g., PMT, PPI).

## Terminology introduced

- **Farmer Registry** — the OpenG2P product combining the Registry Platform with farmer-domain extensions.
- **Farmer Register** — the register for individual farmer records (`g2p_register_farmers`).
- **Household Register** — the register for farmer household records (`g2p_register_households`).
- **G2PRegister** — abstract base class providing `internal_record_id`, `functional_record_id`, `record_name`, `status`, `link_internal_record_id`, and change management fields.
- **G2PPerson** — mixin providing person-level fields: name components, date of birth, gender, marital status, foundational ID, email, phone.
- **G2PGeo** — mixin providing point-location fields: latitude, longitude, address components.
- **G2PGeoShape** — mixin providing polygon/boundary geometry data.
- **G2PRegisterHistory** — abstract base for history/version snapshot tables.
- **link_internal_record_id** — the foreign key used to link supporting tables back to their parent register record.
- **PMT / PPI** — poverty scoring methodologies referenced in the Poverty Score model.

## Cross-references

- OpenG2P Registry Platform (parent platform that Farmer Registry instantiates)
- OpenG2P Registry concepts (registers, base classes, features)
- `openg2p-registry-gen2-extensions` repository (farmer extension domain models)
- `openg2p-registry-gen2-core` repository (base class definitions)

## Notes for synthesis

- The page states that Farmer Registry inherits "all features of the registry platform" but does not enumerate those features; the entity synthesis pass should pull feature details from the registry platform pages.
- Livestock is linked to a Land record (not directly to Farmer), which is a non-obvious indirection worth preserving in entity pages.
- The Poverty Score model is linked to Household, not Farmer — relevant for eligibility/targeting concept pages.
- No API endpoints, helm charts, or deployment details are present in this source; entity pages will need to pull those from other sources.
- The page references a `versions` page at `registry/versions/` for version history but does not reproduce version content here.
