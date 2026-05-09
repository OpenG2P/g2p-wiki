---
title: Farmer Registry — Product Overview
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
created: 2026-05-09T00:00:00.000Z
updated: 2026-05-09T00:00:00.000Z
confidence: high
source_hash: 9e4d83eaba053009a264170bc82890d64e75c1b7cbdf6d04c49b4c6b5a4d93a4
source_urls:
  - 'https://docs.openg2p.org/latest/products/registry/farmer-registry'
---
## Origin

GitBook page at `gitbook/products/registry/farmer-registry.md`, part of the OpenG2P product documentation for the Registry product family.

## Summary

Farmer Registry is a vertical instantiation of the OpenG2P Registry Platform, combining the base registry chart with a farmer-specific extension layer. It ships two top-level registers — Farmer and Household — and seven supporting domain tables (Household Member, Land, Crop, Livestock, Farm Inputs, Membership Details, Poverty Score). All models extend core platform base classes (`G2PRegister`, `G2PPerson`, `G2PGeo`, `G2PGeoShape`) and inherit shared fields such as `internal_record_id`, `functional_record_id`, `status`, name, date of birth, gender, and geo-coordinates. The current release is version 1.1.0 (Helm wrapper chart and Docker images, released 08-May-2026), built on base registry chart 4.1.0. Domain model source lives in the `openg2p-registry-gen2-extensions` repository; every register table has a corresponding history table for version snapshots.

## Key claims

- Farmer Registry is OpenG2P Registry Platform plus Farmer Extensions — it inherits all platform features unchanged.
- The two primary registers are **Farmer** (`g2p_register_farmers`) and **Household** (`g2p_register_households`).
- Supporting tables linked via `link_internal_record_id`: Household Member, Land, Crop, Livestock, Farm Inputs, Membership Details, Poverty Score.
- The Land model extends both `G2PGeo` (point location) and `G2PGeoShape` (polygon/boundary geometry) — the only model to carry boundary data.
- Livestock is linked to Land (not directly to Farmer), establishing a Land → Livestock hierarchy.
- Every register model has a parallel history table (e.g., `g2p_register_history_farmers`) for version snapshots.
- Current Helm wrapper chart version: `1.1.0`; base registry chart dependency: `4.1.0`; Docker images tagged `1.1.0` on Docker Hub under `openg2p/openg2p-farmer-registry-*`.
- Release date for version 1.1.0: 08-May-2026.
- The repository follows a branch-name-equals-version convention; `develop` branch carries `-develop` pre-release tags.
- Domain model source is in `github.com/OpenG2P/openg2p-registry-gen2-extensions` (farmer extension sub-package).
- Disability data (type and severity) is captured on the Farmer record using controlled enumerations.
- Cooperative and farmer-cluster membership, including role within the cluster (`LEAD`, `DEPUTY`, `SECRETARY`, `ACCOUNTANT`, `MEMBER`), is stored in the Membership Details table.
- Poverty scores are stored in a dedicated table linked to Household, with a field for score methodology (e.g., PMT, PPI).

## Terminology introduced

- **Farmer Register** — the primary register of individual farmer records within Farmer Registry.
- **Household Register** — the register of farmer household records within Farmer Registry.
- **Farmer Extensions** — the extension layer (Odoo modules) that adds farmer-domain tables on top of the base registry platform.
- **G2PRegister** — abstract base class for all register models; provides `internal_record_id`, `functional_record_id`, `record_name`, `status`, `link_internal_record_id`, and change management fields.
- **G2PPerson** — mixin providing person-level fields (name, date of birth, gender, marital status, foundational ID, phone, email).
- **G2PGeo** — mixin providing point-location fields (latitude, longitude, address components).
- **G2PGeoShape** — mixin providing polygon/boundary geometry data.
- **G2PRegisterHistory** — abstract base for history/snapshot tables that shadow each register model.
- **link_internal_record_id** — the foreign-key mechanism used by supporting tables to link back to their parent register record.
- **Helm wrapper chart** — the Farmer Registry-specific Helm chart that wraps the base registry chart as a dependency.
- **branch-name-equals-version** — the versioning convention where the release branch name equals the version tag (e.g., branch `1.1.0` produces tag `1.1.0`).

## Cross-references

- OpenG2P Registry Platform (the base platform Farmer Registry is built on)
- OpenG2P Registry Gen2 Extensions repository (`openg2p-registry-gen2-extensions`) — farmer extension source code
- Farmer Registry GitHub repository (`github.com/OpenG2P/farmer-registry`)
- Registry Platform features documentation
- Registry release notes (platform-level, covering Farmer Registry releases)
- Household (register within Farmer Registry)
- Farmer (register within Farmer Registry)

## Notes for synthesis

- The document is dense with column-level detail for all nine domain tables; the entity page for Farmer Registry should characterise these tables by role and meaning rather than reproduce the column lists — the source itself and the GitHub extension repository are authoritative for column spellings.
- Livestock links to Land (not Farmer directly); this indirect hierarchy is non-obvious and worth surfacing in the entity page's data model section.
- The Poverty Score table is linked to Household, not Farmer — which implies poverty assessment is a household-level construct in this model.
- No API surface or authentication information is present in this source; those details must come from the registry platform documentation or extension OpenAPI specs.
- Version 1.1.0 was released on 08-May-2026, one day before the current date — this is the freshest release at time of ingest.
