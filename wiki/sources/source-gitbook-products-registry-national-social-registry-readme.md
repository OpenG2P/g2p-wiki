---
title: National Social Registry — README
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
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: f1a6121e6131ab75b36b8b12dfb82a5f332d3339b7cbc82e804df98dae53a599
source_urls:
  - 'https://docs.openg2p.org/latest/products/registry/national-social-registry'
---
## Origin

GitBook page at `gitbook/products/registry/national-social-registry/README.md`, the top-level README for the OpenG2P National Social Registry product.

## Summary

A National Social Registry (NSR) is a centrally-maintained repository of socio-economic data on poor and vulnerable individuals and households, intended to be the single source of truth governments use for targeting, enrolment, and delivery of social-protection programmes. OpenG2P's NSR is a thin extension of the OpenG2P Registry Platform — it contributes a social-protection domain model (two registers plus supporting tables) atop the platform's core machinery without copying or vendoring any platform code. The NSR adds an Individual register and a Household register, each linked via `link_internal_record_id`, plus eleven supporting tables covering programmes, livelihoods, vulnerability, shocks, disability, assets, and housing. Auto-generated functional IDs use the prefixes `IN-` (Individual) and `HH-` (Household). All NSR source — Python extension, thin Dockerfiles, wrapper Helm chart, CI — lives in one repository at `github.com/OpenG2P/national-social-registry`.

## Key claims

- An NSR replaces siloed per-programme beneficiary databases with one extensible record readable by every programme.
- OpenG2P NSR is the Registry Platform plus NSR-specific extensions; no platform code is copied or vendored.
- NSR defines exactly two top-level registers: **Individual** (`g2p_register_individuals`) and **Household** (`g2p_register_households`).
- Registers extend platform base classes: `G2PRegister`, `G2PPerson`, `G2PGeo`, `G2PGeoShape` and their `*History` twins.
- Every concrete table has a `g2p_register_history_*` snapshot twin used by the change-management workflow.
- An Individual may exist independently or belong to a Household; linkage is via `link_internal_record_id` on the Individual record.
- Eleven supporting tables carry multi-valued or time-series data (programmes, land, livelihoods, livestock, vulnerability, shocks, disability, household programmes, housing and services, household assets, scores).
- `IndividualDisability` follows the Washington Group Short Set — one row per affected domain (VISION, HEARING, MOBILITY, COGNITION, SELF_CARE, COMMUNICATION), with `disability_severity`.
- `foundational_id` is UNIQUE + INDEXED on Individual; the high-level `disability_status` flag on Individual is YES/NO/UNKNOWN only — per-domain detail lives in `IndividualDisability`.
- Only the two registers receive auto-generated functional IDs (`IN-` for Individual, `HH-` for Household); supporting-table rows are not assigned functional-ID prefixes.
- Verification and audit trail are provided by the platform's `g2p_register_verifications` table; NSR does not duplicate them.
- The NSR inherits all platform features: change-management and approval workflows, ingestion/outgestion pipelines, consent-aware data sharing, auditability, RBAC, deduplication, dynamic UI rendering, metadata-driven extensibility, and cloud-native deployment.
- The Farmer Registry is a sibling manifestation of the same Registry Platform, tuned for agricultural-extension use-cases.

## Terminology introduced

- **National Social Registry (NSR)** — a dynamic, centrally-maintained repository of socio-economic information on poor and vulnerable individuals and households, serving as the government's single source of truth for social-protection targeting and delivery.
- **Register** — a top-level entity in the Registry Platform that drives registration, change-requests, and search in the staff portal; NSR defines two (Individual, Household).
- **Supporting table** — multi-valued or time-series data linked to a register record via `link_internal_record_id`; not assigned a functional-ID prefix.
- **Washington Group Short Set** — the disability measurement framework used by `IndividualDisability`, covering six domains: VISION, HEARING, MOBILITY, COGNITION, SELF_CARE, COMMUNICATION.
- **`link_internal_record_id`** — the foreign-key field that links Individual to Household (and supporting-table rows to their parent register).
- **Functional ID prefix** — auto-generated identifier prefix; `IN-` for Individual, `HH-` for Household.
- **NSR extension** — the thin Python/Helm/Docker package that adds the NSR domain model on top of the Registry Platform without vendoring platform code.

## Cross-references

- OpenG2P Registry Platform — the base product NSR extends
- Farmer Registry — sibling product built on the same Registry Platform
- Registry concepts (register, table, section, tab, change request)
- Registry features (change-management workflows, ingestion/outgestion, consent-aware data sharing, RBAC, deduplication, dynamic UI, cloud-native deployment)
- `openg2p-registry` Helm chart — the platform chart that the NSR wrapper chart pins
- `g2p_register_verifications` — platform-owned audit/verification table (not duplicated by NSR)

## Notes for synthesis

- The source lists NSR-specific domain columns in detail; the entity page should characterise these thematically (identity, vulnerability, livelihood, dwelling, etc.) rather than enumerate every column — point at the model files in the repository for the full list.
- The `Score` table (`g2p_register_scores`) is described as a "core table" with parent Household, but it carries poverty/vulnerability scores — synthesis should note whether this table is owned by the platform or by NSR (the source implies platform ownership via the "core table" label).
- The distinction between the high-level `disability_status` flag on Individual (YES/NO/UNKNOWN) and the per-domain `IndividualDisability` rows is a non-obvious design decision worth carrying into the entity page.
- The source notes the repo moved to GitLab but links to `github.com/OpenG2P/national-social-registry` — synthesis should reconcile which is current with the repository entity page.
