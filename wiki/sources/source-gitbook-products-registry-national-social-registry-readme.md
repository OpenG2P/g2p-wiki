---
title: National Social Registry README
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
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: a3166bae114a8de3a820becdfa87e5f8ef108e1651133ae7eb92903f6c1c38b2
source_urls:
  - https://docs.openg2p.org/products/registry/national-social-registry
---
## Origin

GitBook documentation page at `gitbook/products/registry/national-social-registry/README.md`, part of the OpenG2P documentation mirror.

## Summary

The National Social Registry (NSR) is a dynamic, centrally-maintained repository of socio-economic information on poor and vulnerable individuals and households, serving as the single source of truth for government social-protection targeting, enrolment, and delivery. It is a thin extension of the OpenG2P Registry Platform, adding a domain model tuned to social protection — specifically two top-level registers (Individual and Household) plus eleven supporting tables. All NSR source lives in a single repository at github.com/OpenG2P/national-social-registry. The NSR inherits all platform capabilities (change-management workflows, ingestion/outgestion, consent-aware sharing, deduplication, RBAC, audit trails, cloud-native deployment) and adds only domain-specific fields and seed content. Every register and supporting table has a corresponding history twin used by the change-management workflow.

## Key claims

- The NSR answers three questions across programmes: who is poor/vulnerable (and by what measure), where they are and their household, and what programmes they're on with consent/verification history.
- The NSR defines two top-level registers: Individual (`g2p_register_individuals`) and Household (`g2p_register_households`).
- An Individual may exist independently or belong to a Household, linked via `link_internal_record_id` on the Individual record.
- There are eleven supporting tables covering individual programs, land, livelihoods, livestock, vulnerability, shocks, disabilities, household programs, housing/services, household assets, and computed scores.
- The `IndividualDisability` table uses the Washington Group Short Set domains (VISION, HEARING, MOBILITY, COGNITION, SELF_CARE, COMMUNICATION) with one row per affected domain and a severity field.
- Only the two registers (Individual, Household) receive auto-generated functional IDs with prefixes `IN-` and `HH-` respectively; supporting-table rows are not assigned functional-ID prefixes.
- `foundational_id` is UNIQUE + INDEXED on the Individual register.
- The NSR is packaged as a wrapper Helm chart that pins the platform chart and overlays NSR-specific values; nothing from the platform is copied or vendored.
- Verification/audit trail is provided by the registry-core platform (`g2p_register_verifications`); NSR does not duplicate it.
- Every concrete table has a `g2p_register_history_*` snapshot table with the same domain columns, used by the change-management workflow.

## Terminology introduced

- **National Social Registry (NSR)** — a dynamic, centrally-maintained repository of socio-economic data on poor and vulnerable individuals and households, used for social-protection targeting and delivery.
- **Individual Register** — the NSR's primary person-level register (`g2p_register_individuals`), capturing demographics, identity evidence, vulnerability markers, and livelihoods.
- **Household Register** — the NSR's group-level register (`g2p_register_households`), capturing household composition, dwelling conditions, and basic services.
- **Supporting tables** — multi-valued or time-series tables linked to a parent register via `link_internal_record_id` (e.g. IndividualDisability, IndividualShock, HouseholdAsset).
- **Washington Group Short Set** — the disability measurement framework used to classify individual disability domains in `IndividualDisability`.
- **NSR extension** — the thin Python package, seed content, and wrapper chart that the NSR repository adds on top of the Registry Platform base.
- **Functional ID** — auto-generated unique identifier assigned to register records; Individual uses `IN-` prefix, Household uses `HH-` prefix.

## Cross-references

- OpenG2P Registry Platform — the base platform NSR extends
- Farmer Registry — a sibling manifestation of the same platform for agricultural-extension use-cases
- Registry Platform extension mechanism
- Registry Platform Helm chart (`openg2p-registry`)
- Registry concepts (register, table, section, tab, change request)
- Registry Platform data model (base classes `G2PRegister`, `G2PPerson`, `G2PGeo`, `G2PGeoShape`)
- NSR repository at github.com/OpenG2P/national-social-registry

## Notes for synthesis

- The domain model section in the source enumerates NSR-specific fields per table in detail; synthesis of entity pages should characterise the domain additions thematically rather than re-enumerating columns, pointing at the NSR repository model files for the full schema.
- The `Score` table (core table `g2p_register_scores`) is linked to Household and holds computed poverty/vulnerability scores — it is described as a "core table", suggesting it may be shared infrastructure rather than purely NSR-specific; worth investigating during cross-repo synthesis.
- The source notes that the NSR repository is now on GitHub (moved from GitLab) at github.com/OpenG2P/national-social-registry — the hint block confirms this migration.
- The relationship between individual-level vulnerability fields on the main Individual register and the separate `IndividualVulnerability` supporting table appears to overlap (e.g. `disability_status`, `orphanhood_flag` appear in both) — this may reflect a denormalisation pattern worth flagging for entity synthesis.

## Links in the source

- [github.com/OpenG2P/national-social-registry](https://github.com/OpenG2P/national-social-registry)
- [NSR repository](https://github.com/OpenG2P/national-social-registry/tree/develop/nsr-extension)
