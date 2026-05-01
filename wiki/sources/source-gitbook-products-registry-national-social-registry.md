---
title: National Social Registry
type: source
slug: source-gitbook-products-registry-national-social-registry
sources:
  - gitbook/products/registry/national-social-registry.md
related: []
tags:
  - registry
  - nsr
  - social-protection
  - domain-model
  - helm
  - docker
created: 2026-05-01T00:00:00.000Z
updated: 2026-05-01T00:00:00.000Z
confidence: high
source_hash: 82ae5fcd6f21677fd18eca9502493f07540d353b24fdee3d05f5f533101f6a6e
---
## Origin

GitBook documentation page at `gitbook/products/registry/national-social-registry.md`, part of the OpenG2P product documentation for the National Social Registry.

## Summary

The National Social Registry (NSR) is a dynamic, centrally-maintained socio-economic repository for poor and vulnerable individuals and households, serving as a single source of truth for government social-protection programmes. It is built as a manifestation of the OpenG2P Registry Platform, inheriting all platform features (change-management workflows, ingestion/outgestion pipelines, consent-aware data sharing, RBAC, deduplication, meta-data-driven extensibility, cloud-native deployment) and adding a domain model tuned to social protection. The NSR defines two top-level registers — Individual and Household — plus eight supporting tables for multi-valued or time-series data. Deployment is shipped as a thin Helm wrapper chart over the base OpenG2P Registry chart, overriding only Docker image names, ID generator types, and Rancher branding. All source code lives in `github.com/OpenG2P/national-social-registry`.

## Key claims

- The NSR is a domain-specific instantiation of the OpenG2P Registry Platform, not a standalone product; the relationship is: OpenG2P Registry Platform + NSR Extensions = National Social Registry.
- The NSR defines two registers: **Individual** (`g2p_register_individuals`) and **Household** (`g2p_register_households`); an Individual optionally links to a Household via `link_internal_record_id`.
- Individual register NSR-specific fields cover: identity evidence (`foundational_id_masked`, `foundational_id_verification_status`), vulnerability markers (`disability_status`, `plw_status`, `orphanhood_flag`, `chronic_illness_flag`, `displacement_status`), livelihood (`primary_livelihood`, `employment_status`, `coping_strategies_index`), and household membership (`relationship_to_head`, `residency_status`).
- Household register NSR-specific fields cover: headship/composition (sizes by age/gender), dwelling conditions (materials, tenure, overcrowding), and basic services (water, sanitation, lighting, cooking fuel, mobile phone type).
- Eight supporting tables extend the registers: Individual Disability, Program Participation, Poverty Score, Asset, Shock, Consent, Grievance, Verification History.
- Individual Disability uses the Washington Group Short Set six functional domains (VISION, HEARING, MOBILITY, COGNITION, SELF_CARE, COMMUNICATION) with one row per affected domain per individual.
- Auto-generated identifiers use prefixes: `IND-` (Individual) and `HH-` (Household); other supporting-table IDs are externally supplied.
- `foundational_id` is UNIQUE + INDEXED on Individual; `grievance_case_id` is UNIQUE on Grievance.
- The Helm wrapper chart (`openg2p-nsr`, version `0.0.0-develop`) depends on the base registry chart (`openg2p-registry`, version `4.0.0-develop`) and overrides only five Docker image repositories, ID generator `idTypes`, and Rancher catalog branding (~30 lines of YAML).
- Five Docker images are produced: `openg2p-nsr-staff-portal-api`, `openg2p-nsr-partner-api`, `openg2p-nsr-staff-portal-ui`, `openg2p-nsr-celery`, `openg2p-nsr-db-seed`.
- The `db-seed` image applies ordered SQL files (meta-data definitions + optional sample data) as a Kubernetes Job at install time; sample data covers 5 demo households, 15 demo individuals, and demo rows for every supporting table.
- NSR follows branch-name-equals-version convention: `develop` branch carries `-develop` pre-release tags; release branches drop the suffix.
- Every concrete table has a corresponding `g2p_register_history_*` snapshot table used by the change-management workflow.
- The Poverty Score table stores PMT (Proxy Means Test) scores with model version, variables, and calculation date linked to Household records.

## Terminology introduced

- **National Social Registry (NSR)** — dynamic, centrally-maintained socio-economic repository serving as single source of truth for social-protection programme targeting, enrolment, and delivery.
- **Register** — top-level entity in the NSR that drives registration, change-requests, and search in the staff portal (Individual and Household are the two NSR registers).
- **Supporting tables** — multi-valued or time-series data tables linked to a parent register via `link_internal_record_id`.
- **Wrapper chart** — a thin Helm chart that depends on a base chart and overrides only product-specific values, enabling new variants without forking.
- **Washington Group Short Set** — six functional domains used to categorise individual disability: VISION, HEARING, MOBILITY, COGNITION, SELF_CARE, COMMUNICATION.
- **PMT (Proxy Means Test) score** — poverty scoring methodology stored in the Poverty Score supporting table.
- **`foundational_id`** — national ID or alias field on Individual; UNIQUE + INDEXED.
- **db-seed image** — Docker image that packages register definitions, UI configuration, and optional sample data as ordered SQL files, applied as a Kubernetes Job at install time.
- **PLW status** — field on Individual (`plw_status`), likely referring to Pregnant and Lactating Women status.
- **`link_internal_record_id`** — foreign-key field linking an Individual record to its parent Household, and linking supporting-table rows to their parent register.

## Cross-references

- OpenG2P Registry Platform — the base platform that NSR extends
- Farmer Registry — sibling product built on the same Registry Platform, tuned for agricultural-extension use-cases
- OpenG2P Registry concepts (register, table, section, tab, change request)
- OpenG2P Registry features (change-management & approval workflows, ingestion/outgestion pipelines, consent-aware data sharing, audit-ability, RBAC, deduplication, dynamic UI rendering, meta-data-driven extensibility, cloud-native deployment)
- Registry Platform data model (`registry/design/data-model.md`) — defines the base classes `G2PRegister`, `G2PPerson`, `G2PGeo`, `G2PGeoShape` and their `*History` twins that NSR extends
- Meta Data Seeding design (`registry/design/meta-data-seeding.md`) — platform-level framework for the db-seed pattern
- Helm chart v4.x deployment guide (`registry/deployment/helm-chart-4.x.md`) — teardown procedures inherited by NSR
- `openg2p-registry-gen2-deployment` GitHub repository — hosts the base registry Helm chart
- `openg2p-registry-gen2-staff-portal-ui` GitHub repository — cloned at build time for the NSR staff portal UI image
- Keycloak, Postgres, RabbitMQ — infrastructure dependencies inherited from the base chart

## Notes for synthesis

- The source gives the full NSR-specific field list for Individual and Household registers but explicitly states that inherited platform fields (`internal_record_id`, `functional_record_id`, `record_name`, `search_text`, `record_status`, person-level fields, geo fields, audit stamps) are not repeated; synthesis of an entity page must source those from the platform data model page.
- The meaning of `PLW` in `plw_status` is not spelled out in this source (likely Pregnant and Lactating Women — a common social-protection term) but should be confirmed against the model files.
- The source states that supporting-table ID prefixes (DIS-, PP-, PMT-, AST-, SHK-, CNS-, GRV-, VER-) are "externally supplied" but does not clarify the mechanism; this gap is worth flagging for the entity synthesis pass.
- Version numbers (`0.0.0-develop`, `4.0.0-develop`) are pre-release and will change; entity pages should note the versioning convention rather than hard-coding these values.
- The Rancher sub-index URL (`https://openg2p.github.io/openg2p-helm/rancher/`) is referenced but not verified; treat as informational.
