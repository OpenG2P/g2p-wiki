---
title: National Social Registry — Product README
type: source
slug: source-gitbook-products-registry-national-social-registry-readme
sources:
  - gitbook/products/registry/national-social-registry/README.md
related: []
tags:
  - registry
  - national-social-registry
  - social-protection
  - domain-model
  - gitbook
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: high
source_hash: c9e11f62deec604b6778001409790d1f47ecc686a8decdf16bf921d056ef08b6
source_urls:
  - 'https://docs.openg2p.org/products/registry/national-social-registry'
---
## Origin

GitBook documentation page at `gitbook/products/registry/national-social-registry/README.md`, sourced from the OpenG2P documentation repository. Source code referenced at [`github.com/OpenG2P/national-social-registry`](https://github.com/OpenG2P/national-social-registry).

## Summary

The National Social Registry (NSR) is a dynamic, centrally-maintained repository of socio-economic information on poor and vulnerable individuals and households, intended as a single source of truth for government social-protection targeting, enrolment, and delivery. It is a thin extension of the OpenG2P Registry Platform, inheriting all platform features (change-management workflows, ingestion/outgestion pipelines, consent-aware data sharing, RBAC, deduplication, cloud-native deployment) while adding a domain model tuned to social protection. The NSR defines two top-level registers — Individual and Household — plus ten supporting tables for multi-valued or time-series data. The source repository contains only the NSR-specific extension package, seed content, thin Dockerfiles, a wrapper Helm chart, and a single CI workflow.

## Key claims

- NSR is a manifestation of the OpenG2P Registry Platform with national social-protection specifics; it extends the platform without copying or vendoring any platform code.
- It defines two registers: **Individual** (`g2p_register_individuals`) and **Household** (`g2p_register_households`), each with an auto-generated functional ID prefix (`IN-` and `HH-` respectively).
- An Individual may exist independently or belong to a Household; linkage is via `link_internal_record_id` on the Individual record.
- Supporting tables (e.g., `IndividualDisability`, `IndividualShock`, `HouseholdAsset`) are keyed by `internal_record_id` and linked to their parent register — they are not assigned functional-ID prefixes.
- Every register and supporting table has a `*_history` twin snapshot table used by the change-management workflow; these are not listed as separate registers.
- Disability detail is modelled using the Washington Group Short Set — six domains (VISION, HEARING, MOBILITY, COGNITION, SELF_CARE, COMMUNICATION) stored as one row per affected domain with severity in `IndividualDisability`.
- The `foundational_id` field on Individual is UNIQUE + INDEXED; B-tree indexes are added elsewhere where query shapes warrant (e.g. `shock_date` for analytics).
- Verification/audit-trail functionality is provided by the registry-core platform (`g2p_register_verifications`); NSR does not duplicate it.
- Functional IDs are auto-generated only for the two top-level registers, not for supporting-table rows.
- The NSR answers three recurring programme questions: who is poor/vulnerable and by what measure; where they are and what household they belong to; what programmes they are on, what they consented to, and when records were last verified.

## Terminology introduced

- **National Social Registry (NSR)** — a dynamic, centrally-maintained repository of socio-economic information on poor/vulnerable individuals and households; serves as single source of truth for social-protection targeting, enrolment, and delivery.
- **Register** — a top-level entity in the registry platform that drives registration, change-requests, and search in the staff portal; NSR defines Individual and Household registers.
- **Supporting table** — a multi-valued or time-series data table linked to a register record via `link_internal_record_id`; not a register itself, not assigned a functional-ID prefix.
- **`link_internal_record_id`** — the foreign-key mechanism used to link an Individual to a Household (and supporting-table rows to their parent register).
- **Washington Group Short Set** — the disability measurement framework used in `IndividualDisability` to capture severity per domain (VISION, HEARING, MOBILITY, COGNITION, SELF_CARE, COMMUNICATION).
- **Functional ID** — auto-generated identifier assigned to register-level records; Individual uses prefix `IN-`, Household uses `HH-`.
- **Wrapper chart** — the NSR Helm chart, which pins the upstream `openg2p-registry` platform chart and overlays NSR-specific values, without copying platform content.
- **NSR extension** — the thin Python extension package that adds the NSR domain model on top of the Registry Platform.

## Cross-references

- OpenG2P Registry Platform — the base platform NSR extends
- Farmer Registry — sibling manifestation of the same platform for agricultural-extension use-cases
- Registry concepts (register, table, section, tab, change request)
- Registry features — full capability list NSR inherits
- Registry Platform extension mechanism
- Registry Platform data model (base classes `G2PRegister`, `G2PPerson`, `G2PGeo`, `G2PGeoShape` and their `*History` twins)
- `openg2p-registry` Helm chart (platform chart wrapped by NSR)
- Rancher deployment environment

## Notes for synthesis

- The domain model table in the source is detailed at the column level; entity synthesis for NSR should characterise the structure and point at the model files rather than re-enumerating columns.
- The source explicitly scopes inherited fields out of its listing — synthesis should note that the full schema lives in the platform data model page, not here.
- The NSR repository structure (single repo, thin extension + wrapper chart) is a deliberate architectural pattern that entity synthesis should capture as rationale.
- The mermaid diagram in the source expresses the composition formula: Registry Platform + NSR Extensions = National Social Registry — worth capturing as a design principle rather than duplicating the diagram.
- No version numbers are given in this README; version/changelog information lives separately at `versions/README.md` and an external changelog URL.

## Links in the source

- [NSR repository](https://github.com/OpenG2P/national-social-registry/tree/develop/nsr-extension)
