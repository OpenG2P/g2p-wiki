---
title: National Social Registry — Product README
type: source
slug: source-gitbook-products-registry-national-social-registry-readme
sources:
  - gitbook/products/registry/national-social-registry/README.md
related:
  - entity-national-social-registry
  - entity-registry-platform
  - entity-farmer-registry
  - entity-awe
  - entity-id-generator
  - entity-keycloak-init
tags:
  - registry
  - nsr
  - social-protection
  - helm
  - domain-model
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: high
source_hash: e8c866f3182fd952a84bb2260a7b63d2b53f508b167db85210a0fefbfb298351
source_urls:
  - 'https://docs.openg2p.org/latest/products/registry/national-social-registry'
---
## Origin

GitBook product page at `gitbook/products/registry/national-social-registry/README.md`, the top-level README for the OpenG2P National Social Registry (NSR) product.

## Summary

The National Social Registry (NSR) is the OpenG2P Registry Platform instantiated for national-level social-protection use cases, adding a domain model tuned to poverty targeting across government programmes. It defines two top-level registers — Individual and Household — plus a set of supporting tables for multi-valued or time-series data (programmes enrolled, disabilities, shocks, assets, land, livelihoods), all extending the platform's base classes. All NSR source code — Python extension, Docker build definitions, and a complete self-sufficient Helm chart — lives in a single repository (`github.com/OpenG2P/national-social-registry`); the platform itself is not deployable on its own. A notable recent architecture shift decoupled AWE from the registry chart: AWE is now installed once per environment as part of commons-services and consumed by the registry via `global.aweBaseUrl`, rather than being bundled per-registry deployment. Helm chart versions are derived from the branch name, with `develop` producing `0.0.0-develop.<run>`, release lines producing `N.N.0-develop.<run>`, and frozen releases producing exact `N.N.N` versions.

## Key claims

- NSR is a **manifestation** of the OpenG2P Registry Platform: NSR Docker images assemble platform runtimes together with the `nsr-extension` Python package; the platform is not independently deployable.
- NSR defines exactly **two registers**: Individual (`g2p_register_individuals`) and Household (`g2p_register_households`). An Individual may exist independently or link to a Household via `link_internal_record_id`.
- Supporting tables (IndividualProgram, IndividualDisability, IndividualShock, HouseholdAsset, HouseholdHousingAndServices, Score, etc.) carry multi-valued or time-series data and are linked to their parent register via `link_internal_record_id`. Every register and supporting table has a `*_history` twin for change-management snapshots.
- Only the two registers receive auto-generated functional IDs: Individual gets prefix `IN-` (length 12), Household gets prefix `HH-` (length 10). Supporting-table rows are not assigned functional IDs.
- `foundational_id` (national ID / alias) on Individual is `UNIQUE + INDEXED`.
- Disability granularity is split: a high-level `disability_status` flag lives on the Individual register; per-domain severities live in `IndividualDisability`, which uses the Washington Group Short Set domains (VISION, HEARING, MOBILITY, COGNITION, SELF_CARE, COMMUNICATION) — one row per affected domain.
- The NSR Helm chart is **self-sufficient** — it owns all templates and values directly; the shared "base registry chart" wrapper model has been retired.
- **AWE is no longer bundled** with the registry chart; it is installed once per environment via commons-services. The registry registers its own callback secret into the shared AWE database rather than deploying its own AWE instance. Multiple registries can co-exist in one namespace because the Keycloak staff client, MinIO buckets, keymanager app-id, and AWE callback-secret id remain release-scoped.
- Four Docker images are built from the NSR repo: `openg2p-nsr-staff-portal-api`, `openg2p-nsr-partner-api`, `openg2p-nsr-celery`, `openg2p-nsr-db-seed`. The Staff Portal UI image (`openg2p-registry-staff-portal-ui`) is built by `registry-platform` and referenced, not rebuilt.
- Backend images (staff-portal-api, partner-api, celery) run as non-root user `USER 1001`, matching the chart's `runAsUser`/`fsGroup` — compatible with a restricted pod `securityContext`.
- Meta-data seeding is performed by the db-seed image, which runs ordered SQL files from `nsr-extension/src/openg2p_registry_nsr_extension/meta_data/` (register-metadata, lookup-data, data-models, registry-configurations). Sample data is loaded when `LOAD_SAMPLE_DATA=true`; load order is controlled by `load_order.txt`.
- The `global.registryVariant: nsr` Helm value identifies this deployment as the NSR variant.
- The Farmer Registry is a sibling manifestation of the same Registry Platform, tuned for agricultural-extension use cases.

## Terminology introduced

- **National Social Registry (NSR)** — a dynamic, centrally-maintained socio-economic repository for targeting, enrolling, and delivering social-protection programmes; the OpenG2P product name for a registry-platform manifestation at national scale.
- **Register** — a top-level entity that drives registration, change-requests, and search in the staff portal (e.g. Individual, Household).
- **Supporting table** — a multi-valued or time-series table linked to a parent register via `link_internal_record_id`; not assigned its own functional ID.
- **Manifestation** — the NSR's relationship to the Registry Platform: the platform provides base runtimes and base classes; a manifestation adds domain-specific extension code and its own Helm chart.
- **`link_internal_record_id`** — the linking field that associates an Individual to a Household (or a supporting-table row to its parent register).
- **`foundational_id`** — the national ID or alias on the Individual register; unique and indexed.
- **Washington Group Short Set** — disability classification framework used for `IndividualDisability` domain values (VISION, HEARING, MOBILITY, COGNITION, SELF_CARE, COMMUNICATION).
- **db-seed** — a Postgres-client Docker image that applies ordered meta-data and sample-data SQL to a target database at install time.
- **`global.registryVariant`** — Helm values flag identifying which platform manifestation is being deployed (e.g. `nsr`).
- **Self-sufficient chart** — a Helm chart that owns all its templates and values without depending on a shared wrapper/base chart.

## Cross-references

- OpenG2P Registry Platform — the base that NSR extends; source of base classes (`G2PRegister`, `G2PPerson`, `G2PGeo`) and the Staff Portal UI image.
- Farmer Registry — sibling manifestation of the Registry Platform for agricultural-extension use cases.
- AWE (Automated Workflow Engine) — formerly bundled per registry, now shared via commons-services; registry connects via `global.aweBaseUrl`.
- ID Generator — sub-dependency in the Helm chart; configured with `individual` (length 12) and `household` (length 10) ID types.
- Keycloak / keycloak-init — sub-dependency; each registry deployment gets a release-scoped Keycloak staff client.
- postgres-init — sub-dependency; updated in the 0.0.0-develop chart to re-sync the DB-user password idempotently and run the Job as a plain resource.
- MinIO — object storage; buckets are release-scoped so multiple NSR deployments can co-exist in one namespace.
- Celery — task queue; one image runs as both worker and beat, mode selected via env vars.
- Rancher — chart distribution target; `openg2p-nsr` appears in the Rancher sub-index with a `questions.yaml` form.

## Notes for synthesis

- The AWE decoupling (bundled → shared commons-services) is an architectural change with deployment implications; entity pages for NSR and AWE should reflect the new model and explicitly note the old pattern for operators upgrading from earlier chart versions.
- The "self-sufficient chart" decision (retiring the shared base registry wrapper) is significant rationale for the entity-national-social-registry page.
- The source enumerates domain model columns in detail; the entity page should characterise the schema and point back to this source and the NSR repository model files rather than reproducing column lists.
- Farmer Registry is described only as a sibling with no further detail in this source; a cross-comparison page covering registry-platform manifestations (NSR vs. Farmer Registry) would be valuable once the Farmer Registry source is ingested.
- The Helm versioning scheme (branch-derived, `N.N` → three-part expansion, `N.N.N` → frozen exact version) is non-obvious and worth surfacing in the entity page as operational context.
- Tag pushes explicitly do **not** trigger chart publication — a potential footgun for operators expecting tag-driven releases.
