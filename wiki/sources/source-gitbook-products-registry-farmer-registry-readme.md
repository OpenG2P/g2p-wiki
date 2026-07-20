---
title: Farmer Registry — README (GitBook)
type: source
slug: source-gitbook-products-registry-farmer-registry-readme
sources:
  - gitbook/products/registry/farmer-registry/README.md
related:
  - entity-farmer-registry
  - entity-registry-platform
tags:
  - farmer-registry
  - registry
  - domain-model
  - deployment
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: high
source_hash: 96f3671f119368f837f2f1af6798890969dea2e69c984d09278727b8d7b09150
source_urls:
  - 'https://docs.openg2p.org/latest/products/registry/farmer-registry'
---
## Origin

GitBook page at `gitbook/products/registry/farmer-registry/README.md` — the top-level overview of the Farmer Registry product.

## Summary

Farmer Registry is a product built by composing the OpenG2P Registry Platform with a set of farmer-specific extensions housed in the `openg2p-registry-gen2-extensions` repository. It ships two primary registers — Farmer and Household — together with six supporting tables (Household Member, Land, Crop, Livestock, Farm Inputs, Membership Details, Poverty Score). All registers extend core platform base classes (`G2PRegister`, `G2PPerson`, `G2PGeo`, `G2PGeoShape`, `G2PRegisterHistory`) and inherit the full feature set of the registry platform; domain-specific columns are additive. The product is deployed via a self-sufficient Helm chart (no separate base-registry chart), and versioning is managed by the central CI pipeline with per-image provenance labels (`org.openg2p.pin.*`).

## Key claims

- Farmer Registry = OpenG2P Registry Platform + Farmer Extensions; it is not a separate platform but a composition.
- Two registers: **Farmer** (`g2p_register_farmers`) and **Household** (`g2p_register_households`).
- Six supporting (non-register) tables: Household Member, Land, Crop, Livestock, Farm Inputs, Membership Details, Poverty Score.
- Every register model has a corresponding `*_history` table for version snapshots (e.g., `g2p_register_history_farmers`).
- `G2PRegister` provides `internal_record_id`, `functional_record_id`, `record_name`, `status`, `link_internal_record_id`, and change management fields for all register and supporting models.
- Household does **not** extend `G2PPerson` (a household is a group, not a person); Farmer and Household Member do.
- Land extends `G2PGeoShape` (polygon/boundary) in addition to `G2PGeo` (point-location); no other model does.
- Livestock is linked to a **Land** record (not directly to a Farmer) via `link_internal_record_id`.
- The Farmer Registry Helm chart is self-sufficient — there is no separate "base registry chart".
- Each image records the exact `registry-platform` commit it was built from as an `org.openg2p.pin.*` label.
- Changelog and version history are published at `openg2p.github.io/openg2p-packaging/farmer-registry/CHANGELOG`.
- Domain model source code lives in `github.com/OpenG2P/openg2p-registry-gen2-extensions` (farmer extension sub-package).

## Terminology introduced

- **Register** — a primary database table that extends `G2PRegister`; the two registers here are Farmer and Household.
- **Supporting table** — a non-register table linked to a register via `link_internal_record_id` (Land, Crop, Livestock, Farm Inputs, Membership Details, Poverty Score, Household Member).
- **History table** — a version-snapshot table paired with every register model (e.g., `g2p_register_history_farmers`).
- **`org.openg2p.pin.*` label** — an OCI image label used to record the exact upstream platform commit an image was built from.
- **Farmer cluster** — a grouping of farmers with roles (Lead, Deputy, Secretary, Accountant, Member), tracked in the Membership Details table.
- **PMT / PPI** — poverty scoring methodologies referenced in the Poverty Score table (`poverty_score_type`).

## Cross-references

- OpenG2P Registry Platform (the base this product extends)
- `openg2p-registry-gen2-extensions` repository (farmer extension domain models)
- `openg2p-registry-gen2-core` repository (base classes: `G2PRegister`, `G2PPerson`, `G2PGeo`, `G2PGeoShape`, `G2PRegisterHistory`)
- `registry-platform` repository (underlying platform; commit pinned in image labels)
- `openg2p-packaging` repository (CI pipeline, changelog publication)
- Consent Manager (referenced in Helm chart deployment integration)
- Partner Management (referenced in Helm chart deployment integration)

## Notes for synthesis

- The README contains detailed column-level tables for all eight domain models; the entity page for Farmer Registry should characterise these tables and their relationships rather than reproduce the columns — the source is the authoritative reference.
- The relationship `Livestock → Land` (not `Livestock → Farmer`) is non-obvious and worth calling out explicitly in the entity page's data model section.
- The source is silent on the API surface of Farmer Registry (endpoints, auth model) — that information is not present here and will need to come from other sources (OpenAPI specs, deployment docs).
- Poverty Score is linked to a **Household**, not a Farmer — relevant for any synthesis about eligibility or social protection use cases.
- The claim that "there is no separate base registry chart" and the Farmer Registry chart is self-sufficient contradicts the intuitive expectation of a layered chart hierarchy; worth flagging as a deliberate architecture decision in the entity page's Rationale section.
