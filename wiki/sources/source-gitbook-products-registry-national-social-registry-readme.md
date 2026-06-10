---
title: National Social Registry — Product README
type: source
slug: source-gitbook-products-registry-national-social-registry-readme
sources:
  - gitbook/products/registry/national-social-registry/README.md
related: []
tags:
  - registry
  - nsr
  - social-protection
  - domain-model
  - helm
  - docker
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: f9e40f6367e21007d938ad28f7bcbde4e4752882b5ecc6604219d3275e9c78af
source_urls:
  - 'https://docs.openg2p.org/latest/products/registry/national-social-registry'
---
## Origin

GitBook page at `gitbook/products/registry/national-social-registry/README.md` — the top-level README for the National Social Registry product under the OpenG2P documentation.

## Summary

The National Social Registry (NSR) is OpenG2P's production manifestation of the Registry Platform targeted at national-level social-protection programmes. It extends the platform with a domain model covering two primary registers (Individual and Household) and eight supporting tables for multi-valued or time-series data. All source code — the Python extension package, Docker build definitions, and a complete self-sufficient Helm chart — lives in the single repository `github.com/OpenG2P/national-social-registry`. The NSR backend images are assembled by layering the `nsr-extension` package over runtimes pulled from `registry-platform`; the platform itself is not deployable standalone. The chart has no dependency on a shared base registry chart (that pattern was retired); it carries sub-dependencies on `common`, `redis`, `postgres-init`, `openg2p-id-generator`, `keycloak-init`, and `openg2p-awe`. Version convention is branch-name-equals-version (`develop` branch → `-develop` pre-release tags); the effective platform version is determined by which `registry-platform` SHA the NSR build consumes.

## Key claims

- NSR is a **manifestation** of the OpenG2P Registry Platform — it extends, not replaces, the platform's core capabilities.
- The platform itself **cannot be deployed standalone**; only product manifestations (NSR, Farmer Registry, etc.) produce deployable artefacts.
- NSR defines exactly **two registers**: Individual (`g2p_register_individuals`) and Household (`g2p_register_households`).
- NSR defines **eight supporting tables**: Individual Disability, Program Participation, Poverty Score, Asset, Shock, Consent, Grievance, Verification History — each linked to a parent register via `link_internal_record_id`.
- Every concrete table has a corresponding `g2p_register_history_*` snapshot table used by the change-management workflow.
- The **shared base registry chart pattern has been retired**; the `helm/openg2p-nsr` chart is self-sufficient with its own templates and values.
- The **Staff Portal UI image is built by `registry-platform`**, not by the NSR repo; it is `openg2p/openg2p-registry-staff-portal-ui`.
- The NSR repo builds exactly **four** Docker images: `nsr-staff-portal-api`, `nsr-partner-api`, `nsr-celery`, `nsr-db-seed`.
- The db-seed image applies meta-data SQL (register definitions, UI tabs/sections, attribute lookups) and optionally sample data (5 demo households, 15 individuals) as a Kubernetes Job at install time.
- Individual and Household `internal_record_id` values are auto-generated with prefixes `IND-` and `HH-` respectively; supporting-table IDs are externally supplied.
- `foundational_id` on Individual is UNIQUE + INDEXED; `grievance_case_id` on Grievance is UNIQUE.
- Individual's `disability_status` is a high-level YES/NO/UNKNOWN flag; per-domain severity detail is in the `IndividualDisability` table (one row per Washington Group Short Set functional domain).
- Program Participation can link to either an Individual or a Household record.
- Poverty scores use a PMT (Proxy Means Test) model, stored with score, variables, calculation date, and model version.
- The `nsr-celery` image serves as both Celery worker and Celery beat; the runtime mode is selected via environment variables.
- The chart is registered in the Rancher sub-index (`openg2p.org/add-to-rancher` annotation) and ships a `questions.yaml` for the Rancher Apps form.
- Version mapping between platform version, NSR version, and image tags was explicitly flagged as still being clarified in the source.

## Terminology introduced

- **National Social Registry (NSR)** — a dynamic, centrally-maintained repository of socio-economic data on poor and vulnerable individuals and households, serving as the single source of truth for targeting, enrolment, and delivery across social-protection programmes.
- **Manifestation** — a deployable product built by extending the Registry Platform; NSR and Farmer Registry are both manifestations.
- **Register** — a top-level entity type that drives registration, change-requests, and search in the staff portal (platform concept, instantiated by NSR as Individual and Household).
- **Supporting table** — a multi-valued or time-series table linked to a register record via `link_internal_record_id`; not independently searchable but queryable in context of the parent.
- **db-seed** — the Docker image and Kubernetes Job that applies ordered meta-data SQL (and optionally sample data) to the Postgres instance at install time.
- **nsr-extension** — the Python package (`nsr-extension/`) that contains SQLAlchemy models, Pydantic schemas, domain services, the ID generator config, and meta-data SQL for the NSR-specific domain.
- **Washington Group Short Set** — the functional-domain taxonomy used by the `IndividualDisability` table: VISION, HEARING, MOBILITY, COGNITION, SELF_CARE, COMMUNICATION.
- **PMT (Proxy Means Test) score** — a poverty-targeting score stored per household in `g2p_register_poverty_scores`, calculated from a set of observable variables.
- **Branch-name-equals-version** — the NSR versioning convention whereby the `develop` branch produces `-develop` pre-release tags on all artefacts.

## Cross-references

- OpenG2P Registry Platform — the base platform NSR extends, including all core features (change-management, approval workflows, ingestion/outgestion pipelines, consent-aware data sharing, RBAC, deduplication, dynamic UI, meta-data-driven extensibility, cloud-native deployment).
- `registry-platform` repository (`github.com/openg2p/registry-platform`) — source of platform runtimes consumed by NSR Docker builds; also builds the Staff Portal UI image.
- `national-social-registry` repository (`github.com/OpenG2P/national-social-registry`) — single source for all NSR artefacts.
- Farmer Registry — sibling manifestation of the same platform, tuned for agricultural-extension use-cases.
- Registry concepts page — defines register, table, section, tab, change request.
- Registry features page — enumerates capabilities NSR inherits.
- Meta Data Seeding design page — platform-level framework for the db-seed mechanism.
- Helm chart v4.x deployment guide — detailed install and teardown steps including database-secret persistence and `resource-policy: keep` annotations.
- Platform data model page — documents the inherited base-class fields (`G2PRegister`, `G2PPerson`, `G2PGeo`, etc.).
- OpenG2P ID Generator — sub-dependency used for auto-generating `IND-` and `HH-` prefixed identifiers.
- Keycloak — authentication/authorisation sub-dependency in the Helm chart (`keycloak-init`).
- `openg2p-awe` — listed as a Helm sub-dependency; purpose not described in this source.

## Notes for synthesis

- The source explicitly notes that the **platform ↔ NSR ↔ image-tag version mapping is still being clarified**; any entity page or comparison that references versioning should flag this gap.
- The source enumerates NSR-specific domain columns in considerable detail. Entity synthesis should characterise the domain model at the level of register purpose and key thematic groupings (identity, vulnerability, livelihood, dwelling, services) rather than reproducing the full column list — point at the model files in `nsr-extension/` for column-level detail.
- The retirement of the shared base registry chart is a significant architectural decision worth capturing in the entity and comparison pages: prior documentation or older implementations may reference a "base registry chart" that no longer exists.
- `openg2p-awe` appears as a Helm sub-dependency but is not explained in this source; synthesis should flag it as an open question if no other source clarifies its role.
- The Celery image's dual worker/beat mode (controlled by env vars at runtime) is a non-obvious deployment detail worth surfacing in the entity deployment-shape section.
