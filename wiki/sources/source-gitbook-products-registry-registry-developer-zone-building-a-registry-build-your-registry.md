---
title: Phase 1 — Build Your Registry (Developer Guide)
type: source
slug: >-
  source-gitbook-products-registry-registry-developer-zone-building-a-registry-build-your-registry
sources:
  - >-
    gitbook/products/registry/registry/developer-zone/building-a-registry/build-your-registry.md
related: []
tags:
  - registry
  - developer
  - build
  - helm
  - docker
  - ci
  - extension
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: bdac3afa5c1ca9e397d3e69ffb35e045dd1d3947bc497cf8104a5cb3827fdf0a
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/developer-zone/building-a-registry/build-your-registry
---
## Origin

GitBook page at `products/registry/registry/developer-zone/building-a-registry/build-your-registry.md` — the Phase 1 developer guide for creating a custom OpenG2P registry, from repository setup to published images and Helm chart.

## Summary

This guide walks a developer through eight ordered steps to produce a deployable domain-specific registry: deciding registers, creating the repository from the platform's reference extension, writing domain models and metadata, building five thin Docker images, authoring a Helm chart that wraps the platform subchart, narrowing the sanity test suite, wiring GitLab CI, and confirming published artefacts. No Kubernetes cluster is needed until the final publish step. The guide uses the `farmer-registry` and `national-social-registry` repos as canonical worked examples and provides shell-executable "Done when" verification blocks at the end of every step.

## Key claims

- A registry's domain extension must install under its own Python package name (`openg2p_registry_<domain>_extension`) and must not add a `[tool.hatch.build.targets.wheel.sources]` alias onto `openg2p_registry_extensions`; factories are the sole exception and import via the entrypoint alias at startup.
- `<domain>` is the single slug that must be used verbatim as the repo name, Python package, Docker image names, Helm chart name, database schema prefix, and Keycloak client names.
- Five Docker images are required per registry: `staff-api`, `partner-api`, `celery`, `db-seed`, and `sanity-tests`; each is a thin layer `FROM` the matching platform image with `pip install` of the domain extension.
- The `db-seed` image must ship domain-specific `load_sample_data.py` and `upload_images.py` loaders because the base image's loaders are written for the reference registry and will crash against a different schema.
- Sample data should be sourced from Master Data country samples (`g2p_sample_individuals` / `g2p_sample_households`) first, falling back to the shared demography CSV only when the pack is absent; the CSV describes a single fixture country and produces incoherent data in other country deployments.
- The Helm chart declares the platform `openg2p-registry` chart as a pinned dependency aliased as `registry`; domain overrides nest under `registry.*`, while shared settings belong under `global.*`.
- MOSIP ID-generator functional-ID pools are declared per register (mnemonic, lowercased) in `registry.idgenerator.idGenerator.appConfig.idTypes.<mnemonic>`; a pool key that does not match the `G2PIdGeneratorService` branch results in records silently created with no functional ID.
- Inherited platform charts contribute pools (`farmer`, `household`, `individual`) that cannot be removed via Helm map merges; extra pools are harmless at runtime but unexpected on first inspection.
- GitLab CI must not introduce a `test` stage; available stages are `version`, `build`, `chart`, `changelog`. A job that names an undeclared stage causes the entire pipeline to fail instantly with zero jobs and a misleading empty error.
- Three scripts must be copied from a reference registry: `bump-rp-version.sh` (sync platform pin across Dockerfiles and chart), `test_rp_pin_lockstep.py` (CI guard ensuring they match), and `uninstall-registry.sh` (clean teardown including PVCs, databases, MinIO buckets, and Keycloak clients).
- Five Helm analytics templates (analytics-jobs, reporting-views-refresh, dashboard-bundle-configmap, maps-content-configmap, superset-service-account-secret) must be copied from a reference registry; a registry shipping none installs cleanly but has no reporting, with no visible error.
- `sanity-tests` image overrides `fixtures.py` only in values (never names); the inherited modules import `FARMER_INTERNAL_ID` and similar symbols by name, and renaming them breaks suite collection.
- `helm dependency update` (not `build`) must be used after changing the platform pin, as `build` honours a stale `Chart.lock` and silently resolves the old version.
- A variant loader must explicitly write `search_text`, resolve geography into both `geo_lowest_level_value_id` and `geo_code_hierarchy_json`, read target columns from `information_schema`, and wrap optional inserts in `SAVEPOINT` — the ORM hooks that normally handle these do not fire for raw SQL.

## Terminology introduced

- **Register** — a top-level entity a staff user searches for and raises change requests against (e.g. Farmer, Individual, Household); distinguished from sub-registers, which only hang off a register.
- **Sub-register** — an entity that only exists as a child of a register (e.g. land parcel, crop); normally does not mint functional IDs.
- **Mnemonic** — the one CamelCase word per register (e.g. `Farmer`, `IndividualLand`) that becomes the class-name suffix, DCI `reg_type`, and ID-pool key (lowercased).
- **Functional-ID pool** — a per-register allocation pool in the MOSIP ID-generator subchart; only registers marked `functional_id_generation_required = TRUE` need one.
- **`register_purpose`** — a metadata field distinguishing register types: `REGISTER` (top-level), `TABLE` (sub-register), `CORE_TABLE`.
- **`master_register_id`** — the UUID of the parent register for sub-registers; `NULL` for top-level registers.
- **`REGISTRY_EXTENSION_MODULE`** — environment variable that tells the platform entrypoint which Python package to alias as `openg2p_registry_extensions`.
- **`RP_VERSION`** — the platform version pin shared across all Dockerfiles and the chart dependency; must be kept in lockstep.
- **`CHART_INHERIT_QUESTIONS`** — CI variable instructing the pipeline to generate `questions.yaml` from the pinned platform chart dependency.
- **`questions.own.yaml`** — a file for chart-level questions that have no equivalent in the platform chart; CI appends these to the generated `questions.yaml`.
- **Done when** — a shell-executable verification block at the end of each step, designed to exit non-zero on failure and touch nothing.

## Cross-references

- Registry platform (`openg2p/registry-platform`) — the upstream platform chart and base Docker images from which all registries inherit.
- `farmer-registry` and `national-social-registry` — canonical reference registries on GitHub used as copy-paste starting points.
- Anatomy of an extension — companion page describing what goes in each folder of a domain extension.
- Extensions Contract — defines the module-alias pattern and class naming conventions.
- Base models — documents the platform base classes that register models inherit from.
- Register metadata — documents the metadata tables that seed SQL must populate in the correct order.
- Contracts that fail silently — documents six categories of name-mismatch failure in metadata and loaders.
- MOSIP ID generator — external service providing functional-ID allocation; integrated as a Helm subchart.
- Superset — analytics/dashboarding tool; bundle shipped as a chart ConfigMap.
- G2P Insights — the maps/analytics layer requiring `maps-content-configmap` templates.
- OpenG2P packaging CI (`openg2p/openg2p-packaging`) — the shared GitLab CI include providing the four pipeline stages.
- OpenG2P Helm registry (`openg2p/charts`) — the shared Rancher catalogue where chart artefacts are published.
- Master Data — the country-specific data pack providing sample individuals and households; authoritative source for geography and attributes.
- Keycloak — identity provider whose clients must be cleaned up by `uninstall-registry.sh`.
- MinIO — object storage whose buckets must be cleaned up by `uninstall-registry.sh`.

## Notes for synthesis

- The guide is prescriptive and highly actionable; confidence in individual claims is high. However, it is written against a specific platform version pattern (image tags like `0.0.0-develop.383`) — synthesis should not treat version numbers as durable facts.
- The "six silent failure modes" in step 3 are a synthesis-worthy cross-cutting hazard that deserves its own concept or entity note — they apply to any registry built on this platform, not just this guide's domain.
- The ID-pool accumulation behaviour (inherited `farmer`, `household`, `individual` pools that cannot be removed) is a non-obvious operational surprise worth surfacing in any entity page for the registry platform.
- The CI stage trap (`test` is not a declared stage; omitting `stage:` defaults to `test`) is a known footgun worth capturing in any playbook or entity page covering OpenG2P CI/CD patterns.
- The sample-data sourcing rules (Master Data first, CSV fallback, birth-year vs birth-date caveat, prevalence-rate sizing warning) are data-quality decisions that span all registries and may belong in a concept page.
- The guide references Phase 2 (`run-in-a-sandbox.md`) as the next step; a source page for that document should be cross-linked once ingested.
