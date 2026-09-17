---
title: 'Build Your Registry — Phase 1: Empty Repo to Published Images'
type: source
slug: >-
  source-gitbook-products-registry-registry-developer-zone-building-a-registry-build-your-registry
sources:
  - >-
    gitbook/products/registry/registry/developer-zone/building-a-registry/build-your-registry.md
related: []
tags:
  - registry
  - developer-zone
  - extension
  - helm
  - ci
  - docker
  - build
created: 2026-09-13T00:00:00.000Z
updated: 2026-09-13T00:00:00.000Z
confidence: high
source_hash: c7ccbbb57a5916633a69e70e6ff743c96ecbd57f70a6f029f12a176dc8b07db3
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/developer-zone/building-a-registry/build-your-registry
---
## Origin

GitBook page at `products/registry/registry/developer-zone/building-a-registry/build-your-registry.md`, covering Phase 1 of the registry build guide — from an empty repository to published Docker images and a Helm chart, requiring no cluster until the final step.

## Summary

This document is an eight-step procedural guide for building a custom OpenG2P registry extension. It prescribes starting from a reference registry (`farmer-registry` or `national-social-registry`) rather than inventing structure from scratch, and it organises each step around a "Done when" block — a set of shell commands that exit non-zero on failure and can be run by an automated agent. The guide covers: designing registers and freezing their UUIDs and mnemonics before touching code; creating the repository and Python package structure; writing domain models, schemas, services, seed SQL and metadata; building five thin Docker images layered on platform base images; writing a Helm overlay that pins the platform chart as a subchart aliased as `registry`; narrowing the inherited sanity test suite to domain-specific fixtures; wiring CI using exactly four declared stages; and confirming published artefacts. The document explicitly catalogues six categories of silent-failure mismatches in the domain step and four mandatory obligations for variant loaders in the db-seed step.

## Key claims

- A registry build has exactly eight steps; no cluster is needed until step 8 (Publish and check).
- A **register** is a top-level entity staff users search and raise change requests against; things that only hang off a register are **sub-registers**. The distinction drives architecture throughout.
- Each register must have a **mnemonic** (one CamelCase word) frozen before writing code — it becomes the Python class-name suffix, the DCI `reg_type`, the Helm ID-pool key (lowercased), and the `G2PIdGeneratorService` branch target. Changing it later requires touching code, SQL and templates.
- A UUID per register must be frozen before writing metadata because metadata rows reference each other by these UUIDs.
- The Python package must install under its own name (`openg2p_registry_<domain>_extension`); adding a `[tool.hatch.build.targets.wheel.sources]` alias onto `openg2p_registry_extensions` is explicitly forbidden. Factory files are the exception and import from `openg2p_registry_extensions...` via an entrypoint alias.
- A missing `README.md` in the extension fails the Docker build with `OSError: Readme file does not exist` — a non-obvious failure far from its cause.
- Six categories of silent mismatch in the domain step: widget path ↔ ORM column (blank field), dropdown `attribute_id` ↔ code list (empty dropdown), enum value ↔ code-list value (field refuses to save), inbound template key ↔ section mnemonic (empty tables), consent scope ↔ template key (records clamp to `{}`), seed INSERT without `ON CONFLICT` (second install half-applies metadata and exits 0).
- Five Docker images are required: `staff-api`, `partner-api`, `celery`, `db-seed`, `sanity-tests`; `staff-ui` and `bene-api` use platform images as-is.
- The Docker build context is the **repository root**, not the Dockerfile's directory.
- "It builds" is not "it runs": the platform packages differ per image, so a cross-package import may break `partner-api` and `celery` while `staff-api` stays green; each image must be boot-tested by importing its own app module.
- The `celery` image carries both `openg2p_registry_celery_worker` and `openg2p_registry_celery_beat`; which one runs is chosen at deploy time by `CELERY_APP`.
- For sample people in `db-seed`, Master Data country samples (`g2p_sample_individuals`, `g2p_sample_households`) are preferred over the shared demography CSV, which describes one fixture country and produces wrong names/geography in any other deployment without erroring.
- Variant loaders have four mandatory obligations: write `search_text` explicitly (SQLAlchemy listeners do not fire for raw SQL); resolve and write `geo_lowest_level_value_id` and `geo_code_hierarchy_json` explicitly; read target table columns from `information_schema` rather than hard-coding them; wrap optional inserts in a `SAVEPOINT`.
- The platform chart is declared as a **pinned Helm dependency** aliased as `registry`; all platform values must nest under `registry.` in the overlay.
- Functional-ID pools accumulate from three layers (subchart defaults, platform chart defaults, overlay) and cannot be removed — a Helm `null` in a parent does not delete a subchart default. Unused pools cost nothing at runtime.
- The Rancher "ID Types Configuration" note is a static string from the platform chart and does not reflect the overlay's values; use Edit YAML to see the real rendered block.
- CI uses exactly four stages: `version`, `build`, `chart`, `changelog`. There is no `test` stage. A job that names an undeclared stage (including GitLab's default `test`) causes the entire pipeline to fail instantly with zero jobs and `yaml_errors: null`.
- Repository guard tests (metadata consistency, RP pin lockstep) must be placed in stage `version` so failures stop image and chart publishing.
- `helm dependency update` (not `build`) must be used after changing the platform pin; `build` honours a stale `Chart.lock` and silently resolves the old version.
- The chart owns no service templates but does own five analytics templates (reporting views, dashboard import, maps content, Superset service account); a registry without them installs cleanly but has no reporting, with no indication anything is missing.
- `scripts/uninstall-registry.sh` is an expected artefact; `helm uninstall` leaves PVCs, the database, MinIO buckets and Keycloak clients behind, causing stale-state reinstalls.

## Terminology introduced

- **Register** — top-level entity a staff user searches for and raises change requests against; distinct from a sub-register, which only ever hangs off a register.
- **Sub-register** — an entity (e.g. land parcel, crop) that only ever hangs off a register; does not warrant its own register in the schema.
- **Mnemonic** — the CamelCase single-word name for a register, used as class-name suffix, DCI `reg_type`, Helm ID-pool key (lowercased), and `id_generator` branch target.
- **RP_VERSION** — the pinned registry platform version used in Dockerfiles and the Helm chart dependency; kept in lockstep by `test_rp_pin_lockstep.py`.
- **`register_purpose`** — metadata column distinguishing `REGISTER`, `TABLE`, and `CORE_TABLE` register types.
- **Functional-ID pool** — per-register ID allocation pool configured in the MOSIP ID generator subchart under `idgenerator.idGenerator.appConfig.idTypes.<mnemonic-lowercase>`.
- **Repository guards** — fast CI tests (metadata consistency, pin lockstep) that run without a cluster on every push, as distinct from the sanity suite which requires a deployed cluster.
- **"Done when" block** — a shell snippet at the end of each build step designed to be machine-executable; exits non-zero if the step is incomplete.
- **`bump-rp-version.sh`** — script that moves the platform pin in both Dockerfiles and the chart dependency together; `-n` previews the change.
- **`uninstall-registry.sh`** — clean teardown script expected in every OpenG2P service; `helm uninstall` alone leaves persistent resources behind.
- **`CHART_INHERIT_QUESTIONS`** — CI variable that tells the pipeline to generate `questions.yaml` by inheriting from a named subchart dependency; the output file should be gitignored.
- **`questions.own.yaml`** — file for chart keys the platform has no concept of; CI appends these to the generated `questions.yaml`.

## Cross-references

- farmer-registry (reference registry on GitHub, two registers and several sub-registers)
- national-social-registry (reference registry on GitHub)
- Anatomy of an extension (companion page describing what goes in each folder)
- Extensions Contract (class names, module alias)
- Base models (inherited fields for domain models)
- Register metadata (metadata table structure)
- Contracts that fail silently (six silent-failure categories and a check suite)
- Creating a New Platform Service (full naming conventions a registry inherits)
- MOSIP ID generator (subchart providing functional-ID pool allocation)
- Testing and the sanity suite (full model for the sanity test layer)
- Helm and Docker versioning and CI (versioning rules)
- Phase 2 — Run it in a sandbox (next phase of the build guide)
- Master Data service (source of country-coherent sample individuals and households)
- G2P Insights (consumes the maps-content templates)
- Superset (consumes the dashboard bundle)

## Notes for synthesis

- The "Done when" block pattern is a deliberate design choice making the guide machine-executable; entity and playbook pages for the registry developer zone should flag this as a distinctive contract.
- The six silent-failure categories in step 3 and the four variant-loader obligations in step 4 are high-value, non-obvious facts that belong in any entity page covering the registry extension platform, as they are invisible from code inspection alone.
- The CI stage trap (no `test` stage; undeclared stages fail silently with zero jobs) is a sharp edge that the entity page for the registry CI pipeline should surface explicitly.
- The three-layer Helm pool accumulation rule (pools can't be removed, only added) is a non-obvious Helm behaviour specific to this subchart nesting pattern; worth surfacing in any comparison or concept page about OpenG2P Helm chart architecture.
- The Master Data preference over the shared CSV is a deployment decision with country-correctness implications; the source warns explicitly that loading the CSV into a non-fixture country produces wrong data without erroring.
