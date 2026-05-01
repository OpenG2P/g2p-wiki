---
title: "National Social Registry (GitBook)"
type: source
slug: source-gitbook-national-social-registry
sources: [gitbook/products/registry/national-social-registry.md]
related: []
tags: [registry, nsr, social-protection, domain-model, helm]
created: 2026-05-01
updated: 2026-05-01
confidence: high
---

## Origin

GitBook documentation page at `gitbook/products/registry/national-social-registry.md`, describing the OpenG2P National Social Registry product.

## Summary

The National Social Registry (NSR) is a dynamic, centrally-maintained repository of socio-economic data on poor and vulnerable individuals and households, serving as a single source of truth for government social-protection programmes. It is implemented as a thin extension layer on top of the OpenG2P Registry Platform, inheriting all platform capabilities (change-management workflows, deduplication, consent-aware sharing, RBAC, meta-data-driven extensibility) and adding a domain model tuned to social protection. The domain model defines two top-level registers — Individual and Household — linked via `link_internal_record_id`, plus eight supporting tables for multi-valued or time-series data. Deployment is handled by a wrapper Helm chart (`openg2p-nsr`) that depends on the base registry chart and overrides only image names, ID generator configuration, and Rancher branding; all other infrastructure (Keycloak, Postgres, RabbitMQ, ingress) is inherited unmodified. Five Docker images are produced from a single repository, with CI path-filters ensuring each rebuilds only on relevant input changes.

## Key claims

- NSR is a direct manifestation of the OpenG2P Registry Platform; it adds no new platform capabilities, only a domain-specific data model.
- Two top-level registers are defined: `g2p_register_individuals` (extending `G2PRegister`, `G2PPerson`, `G2PGeo`) and `g2p_register_households` (extending `G2PRegister`, `G2PGeo`).
- An Individual may exist independently or belong to a Household; the link is carried on the Individual record via `link_internal_record_id`.
- Eight supporting tables cover: Individual Disability, Program Participation, Poverty Score, Asset, Shock, Consent, Grievance, and Verification History.
- Individual Disability uses the Washington Group Short Set functional domains (VISION, HEARING, MOBILITY, COGNITION, SELF_CARE, COMMUNICATION), one row per affected domain per individual.
- `foundational_id` on Individual is UNIQUE and INDEXED; `grievance_case_id` on Grievance is UNIQUE.
- Only Individual (`IND-`) and Household (`HH-`) identifiers are auto-generated; all other supporting-table identifiers are externally supplied.
- The Helm wrapper chart (`openg2p-nsr`, version `0.0.0-develop`) overrides exactly three things over the base chart: Docker image repositories, the ID generator `idTypes`, and Rancher catalog metadata.
- Five Docker images are produced: `openg2p-nsr-staff-portal-api`, `openg2p-nsr-partner-api`, `openg2p-nsr-celery`, `openg2p-nsr-staff-portal-ui`, `openg2p-nsr-db-seed`.
- The Celery image serves as both worker and beat, with the mode selected via environment variable at runtime.
- Meta-data (register definitions, schemas, UI tabs, attribute lookups) is packaged as ordered SQL files in the `db-seed` image and applied as a Kubernetes Job at install time.
- NSR follows a branch-name-equals-version convention: the `develop` branch carries `-develop` pre-release tags on both Helm chart and Docker images; release branches drop the suffix in lockstep.
- All NSR source — Python extension, Dockerfiles, Helm wrapper chart, CI workflows — lives in one repository: `github.com/OpenG2P/national-social-registry`.
- The wrapper-chart pattern is explicitly framed as reusable: new social-programme variants cost approximately 30 lines of YAML instead of a forked chart.
- Sample data seeding (5 demo households, 15 demo individuals, demo rows for every supporting table) is toggled via `openg2p-registry.dbSeed.loadSampleData=true`.

## Terminology introduced

- **National Social Registry (NSR)** — a dynamic, centrally-maintained repository of socio-economic data on poor and vulnerable individuals and households, used to target, enrol, and deliver social-protection programmes.
- **Register** — a top-level entity in the OpenG2P Registry Platform that drives registration, change-requests, and search; NSR defines Individual and Household registers.
- **Supporting table** — a multi-valued or time-series table linked to a register record via `link_internal_record_id`; NSR defines eight such tables.
- **Wrapper chart pattern** — a Helm chart that depends on a base chart and overrides only deployment-variant-specific values, inheriting all templates and infrastructure unmodified.
- **Washington Group Short Set** — the functional disability domains used to classify individual disability records: VISION, HEARING, MOBILITY, COGNITION, SELF_CARE, COMMUNICATION.
- **PMT score** — Proxy Means Test score stored per household in the Poverty Score supporting table, including score type, variables used, calculation date, and model version.
- **PLW status** — a vulnerability flag on the Individual register (field `plw_status`); the expansion is not stated explicitly in this source.
- **foundational_id** — a national identity number or alias stored (masked) on the Individual register; unique and indexed.
- **functional_record_id** — an inherited platform field on register records (not NSR-specific, but used in identifier configuration).
- **link_internal_record_id** — the inherited platform field used to link an Individual to a Household and to link supporting table rows to their parent register record.
- **db-seed image** — a Postgres-client Docker image that applies meta-data SQL (and optionally sample data) to a target database as a Kubernetes Job at install time.
- **Branch-name-equals-version convention** — NSR's release discipline where the branch name (`develop`, a release branch name) maps directly to Helm chart and Docker image version tags.
- **meta-data seeding** — the mechanism by which register definitions, UI configuration, and attribute lookups are loaded into the database from SQL files packaged in the db-seed image.

## Cross-references

- OpenG2P Registry Platform — the base platform NSR extends; source references its features, concepts, and data model extensively.
- Farmer Registry — described as a sibling manifestation of the same Registry Platform, tuned for agricultural-extension use cases.
- Registry concepts (register, table, section, tab, change request) — definitional reference for the structural vocabulary used throughout this source.
- Registry features — the full capability list NSR inherits (change-management, deduplication, consent-aware sharing, RBAC, audit, dynamic UI, meta-data-driven extensibility, cloud-native deployment).
- OpenG2P Registry base Helm chart (`openg2p-registry`, version `4.0.0-develop`) — the chart dependency that provides all infrastructure templates.
- Helm chart v4.x deployment guide — referenced for teardown procedure and caveats (PVC cleanup, secret persistence, password-mismatch recovery).
- Meta Data Seeding design — referenced for the platform-level framework that the NSR db-seed image implements.
- Rancher — referenced as a deployment channel; the wrapper chart carries annotations and a `questions.yaml` for the Rancher Apps catalog.
- Keycloak, Postgres, RabbitMQ — infrastructure components inherited from the base chart.

## Notes for synthesis

- The source lists the full NSR-specific column additions per register but explicitly states that inherited platform fields (`internal_record_id`, `functional_record_id`, `link_internal_record_id`, `record_name`, etc.) are not repeated. An entity page for NSR should cross-link to the platform data model page rather than attempting to reproduce the inherited schema.
- `PLW status` appears as a field name (`plw_status`, `plw_status_date`) without expanding the acronym; synthesis passes should attempt to resolve this from other sources (likely Pregnant and Lactating Women).
- The wrapper chart pattern is described with enough detail to warrant a concept page on Helm chart composition / wrapper charts across OpenG2P products, especially given the explicit claim that it generalises to future social-programme variants.
- The `nsr-extension/` Python package is referenced but its internal structure (SQLAlchemy models, Pydantic schemas, domain services, ID generator, meta-data SQL) is only summarised at directory level; deeper entity pages should reference the repository source tree directly.
- Program Participation links to either Individual or Household (via `linked_register_mnemonic`); Verification History has the same dual-parent pattern. This polymorphic linkage is not explained further in this source and may need clarification from the codebase.
