---
title: Farmer Registry — GitBook product page
type: source
slug: source-gitbook-products-registry-farmer-registry
sources:
  - gitbook/products/registry/farmer-registry.md
related: []
tags:
  - farmer-registry
  - registry
  - domain-model
  - gitbook
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 9e4d83eaba053009a264170bc82890d64e75c1b7cbdf6d04c49b4c6b5a4d93a4
source_urls:
  - 'https://docs.openg2p.org/latest/products/registry/farmer-registry'
---
## Origin

GitBook product page at `gitbook/products/registry/farmer-registry.md`, part of the OpenG2P documentation for the Farmer Registry product.

## Summary

Farmer Registry is a deployment of the OpenG2P Registry Platform extended with farmer-specific domain models. It ships two registers — Farmer and Household — plus seven supporting tables (Household Member, Land, Crop, Livestock, Farm Inputs, Membership Details, Poverty Score), all defined in the `openg2p-registry-gen2-extensions` repository. The current release is version `1.1.0` (Helm wrapper chart, Docker images), sitting atop base registry chart `4.1.0`, released 08-May-2026. All domain models inherit from a set of core base classes (`G2PRegister`, `G2PPerson`, `G2PGeo`, `G2PGeoShape`) and every register model has a corresponding History table used for version snapshots. The Farmer Registry inherits the full feature set of the registry platform without modification.

## Key claims

- Farmer Registry = OpenG2P Registry Platform + Farmer Extensions; it is not a fork, it inherits the platform wholesale.
- The two registers are Farmer (`g2p_register_farmers`) and Household (`g2p_register_households`).
- Domain models live in `openg2p-registry-gen2-extensions` repo under `openg2p-registry-farmer-extension/`.
- Current Helm wrapper chart version: `1.1.0`; base registry chart dependency: `4.1.0`; Docker images tagged `1.1.0`; release date 08-May-2026.
- Branch-name-equals-version convention: `develop` branch produces `-develop` pre-release tags; release branches produce versioned artefacts (e.g. `1.1.0`).
- All domain models extend `G2PRegister` and optionally `G2PPerson` (person fields), `G2PGeo` (point location), or `G2PGeoShape` (polygon geometry).
- Every register model has a corresponding History table (e.g. `g2p_register_history_farmers`) for version snapshots.
- Records are linked across tables via `link_internal_record_id` — e.g., Household Member → Household, Land → Farmer, Livestock → Land, Farm Inputs → Farmer, Membership Details → Farmer, Poverty Score → Household.
- Livestock is linked to a **Land** record (not directly to Farmer); Poverty Score is linked to a **Household** (not a Farmer).
- Land model extends `G2PGeoShape` in addition to `G2PGeo`, enabling polygon/boundary geometry storage for land parcels.
- Farmer model tracks disability (type and severity), source of income, education level, and national ID (masked).
- Membership Details model captures cooperative membership (primary cooperative, cooperative union) and farmer cluster role.
- Poverty Score model stores the score value and methodology type (e.g. PMT, PPI) linked to a household.

## Terminology introduced

- **Register** — a top-level domain data entity (database table) within a registry deployment; Farmer and Household are the two registers in Farmer Registry. Defined with a link to `registry/concepts.md#register`.
- **G2PRegister** — abstract base class for all register models; provides `internal_record_id`, `functional_record_id`, `record_name`, `status`, `link_internal_record_id`, and change management fields.
- **G2PPerson** — mixin supplying person-level fields: name components, date of birth, gender, marital status, foundational ID, email, phone.
- **G2PGeo** — mixin supplying point-location fields: latitude, longitude, address components.
- **G2PGeoShape** — mixin supplying polygon/boundary geometry data.
- **G2PRegisterHistory** — abstract base for history/version snapshot tables; every register model has a corresponding history table.
- **link_internal_record_id** — FK-like field on `G2PRegister` used to link a supporting table record to its parent register record (e.g. a Land record to its Farmer, a Household Member to its Household).
- **branch-name-equals-version** — release convention where the branch name matches the version string; `develop` carries pre-release tags, release branches produce versioned artefacts.

## Cross-references

- OpenG2P Registry Platform — the base platform Farmer Registry is built on; all platform features are inherited.
- openg2p-registry-gen2-extensions repository — contains the farmer domain model definitions.
- openg2p-registry-gen2-core repository — contains the base classes (`G2PRegister`, `G2PPerson`, `G2PGeo`, `G2PGeoShape`, `G2PRegisterHistory`).
- Registry Release Notes v4.1.0 — documents the base registry chart version that Farmer Registry `1.1.0` depends on.
- farmer-registry GitHub repository (`github.com/OpenG2P/farmer-registry`) — hosts the Helm wrapper chart and Docker image definitions.

## Notes for synthesis

- The source provides full column-level schema for all nine domain tables. The entity page for Farmer Registry should characterise these models at the domain-meaning level (what each table represents and how records link), not reproduce column definitions — migration/model source files are the canonical spelling reference.
- The Livestock → Land (not Farmer) linkage and the Poverty Score → Household (not Farmer) linkage are non-obvious domain design choices worth surfacing explicitly in the entity page.
- The document does not explain *why* Livestock is linked to Land rather than directly to Farmer; the entity page should flag this as a design note requiring deeper source investigation.
- History tables are mentioned generically but not individually documented; the synthesis pass should note their existence without enumerating them.
- The page references `registry/concepts.md#register` for the canonical definition of "register" — the concept page or glossary entry for this term should link back.
