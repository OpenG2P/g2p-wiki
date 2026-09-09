---
title: Farmer Registry README
type: source
slug: source-gitbook-products-registry-farmer-registry-readme
sources:
  - gitbook/products/registry/farmer-registry/README.md
related: []
tags:
  - farmer-registry
  - registry-platform
  - domain-model
  - extension
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: 736670c0f1f770256b3adb7703d23c5b857b907a507b547e2acf6dfdc104380c
source_urls:
  - 'https://docs.openg2p.org/latest/products/registry/farmer-registry'
---
## Origin

GitBook page at `products/registry/farmer-registry/README.md` in the OpenG2P documentation repository; the described code lives at `github.com/OpenG2P/farmer-registry`.

## Summary

Farmer Registry is a thin extension of the OpenG2P Registry Platform, adding an agricultural domain layer (the `farmer-extension` package) without copying or vendoring any platform code. It ships two registers — Farmer and Household — plus seven supporting domain tables (Household Member, Land, Crop, Livestock, Farm Inputs, Membership Details, and a poverty score service). The extension pattern means the platform publishes the runnable Docker images and the `openg2p-registry` Helm chart; Farmer Registry wraps that chart, overlays farmer-specific values, and contributes only farmer domain models, seed content, and field-specific tests. Every register model automatically gains a History table for version snapshots and an Intake form table for pre-intake submissions. The poverty score is implemented as a score-computation service bound to the Household register through seed metadata rather than code, allowing attribute weights to be changed without a code release.

## Key claims

- Farmer Registry = OpenG2P Registry Platform + `farmer-extension` package; it inherits all registry platform features.
- Contains exactly two registers: Farmer Register (`g2p_register_farmers`) and Household Register (`g2p_register_households`).
- Supporting domain tables linked to registers via `link_internal_record_id`: Household Member, Land, Crop, Livestock, Farm Inputs, Membership Details.
- Every register model automatically declares a History table (e.g. `g2p_register_history_farmers`) and an Intake form table (e.g. `g2p_intake_form_farmers`).
- The Farmer model extends `G2PRegister` + `G2PPerson` + `G2PGeo`; Household extends `G2PRegister` + `G2PGeo` only (no `G2PPerson`, as a household is a group).
- The Land model extends `G2PGeoShape` (polygon/boundary geometry) in addition to `G2PGeo` (point location).
- Livestock records are linked to a Land record (not directly to Farmer) via `link_internal_record_id`.
- The poverty score is a service (`G2PScoreComputeServicePoverty`) bound to the Household register via seed SQL, not a database table; contributing attributes and weights live in seed metadata and can change without a code release.
- The repository contributes a wrapper Helm chart that pins the platform chart and overlays farmer values — no platform content is vendored.
- Code was migrated to `github.com/OpenG2P/farmer-registry` (the GitBook hint says "GitLab" but the actual URL is GitHub).

## Terminology introduced

- **Register** — a primary domain table extending `G2PRegister`; the two registers here are Farmer and Household.
- **Farmer extension** (`farmer-extension`) — the Python package in this repository that contributes domain models, seed content, and score logic.
- **G2PRegister** — abstract base class for all registers; provides `internal_record_id`, `functional_record_id`, `record_name`, `status`, `link_internal_record_id`, and change-management fields.
- **G2PPerson** — mixin for person-level fields (name, date of birth, gender, foundational ID, contact).
- **G2PGeo** — mixin for point-location fields (latitude, longitude, address components).
- **G2PGeoShape** — mixin for polygon/boundary geometry.
- **G2PRegisterHistory** — abstract base for history/version snapshot tables.
- **Intake form table** — a per-register table holding submissions that are awaiting the intake process.
- **Poverty score** — a vulnerability score computed for Household records; higher score = higher vulnerability; defined by seed metadata, not code.
- **`link_internal_record_id`** — the FK-like field used to associate supporting tables back to a parent register record.

## Cross-references

- OpenG2P Registry Platform (parent platform this extension builds on)
- Registry Platform Helm chart (`openg2p-registry`)
- Registry platform concepts page (defines "register" as a term)
- `farmer-extension` package at `github.com/OpenG2P/farmer-registry/tree/develop/farmer-extension`
- `G2PScoreComputeInterface` (core platform scoring interface that the poverty score service implements)
- Registry Platform deployment and extension documentation

## Notes for synthesis

- The GitBook hint says the repository moved to "GitLab" but the URL given (`github.com/OpenG2P/farmer-registry`) is GitHub — the hint text appears to be a copy-paste error in the source. The GitHub URL should be treated as authoritative.
- The source enumerates all domain-table columns in detail, which is appropriate for a README-style reference but should not be mirrored into entity wiki pages — point at the `farmer-extension` package source instead.
- Livestock is linked to Land, not directly to Farmer — a non-obvious relationship worth surfacing explicitly in any entity page.
- The poverty score pattern (configuration via seed SQL, not code) is a noteworthy design decision that affects how operators customise scoring; worth capturing in a concept or entity page covering scoring.
- No API surface detail is provided in this document; public surface characterisation for the entity page would need the OpenAPI spec or controller files from the repository.
