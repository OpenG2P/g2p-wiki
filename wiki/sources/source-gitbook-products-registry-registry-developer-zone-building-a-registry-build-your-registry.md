---
title: Phase 1 — Build Your Registry (Developer Zone)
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
  - build
  - helm
  - docker
  - ci
  - metadata
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 017ab762bcae18e27062db53299fd64e05bf348527b837d1ed700c09c2d584f2
source_urls:
  - https://docs.openg2p.org/products/registry/registry/developer-zone/building-a-registry/build-your-registry
---
## Origin

GitBook page at `products/registry/registry/developer-zone/building-a-registry/build-your-registry.md` — the Phase 1 guide for creating a custom OpenG2P registry from an empty repository through to published Docker images and a Helm chart.

## Summary

This source is an eight-step procedural guide for building a domain-specific registry extension on the OpenG2P registry platform. It starts from deciding register structure (registers vs sub-registers, mnemonics, frozen UUIDs, functional-ID requirements) and proceeds through repository scaffolding, domain code authoring, Docker image construction, Helm chart composition, CI pipeline wiring, and final publish verification. Each step ends with a shell-executable "Done when" block so both human readers and automated agents can verify completion. The guide emphasises a "copy, don't invent" principle — using `farmer-registry` or `national-social-registry` as the working reference — and flags a class of silent metadata mismatches as the platform's primary hazard.

## Key claims

- A registry extension must install under its own Python package name (`openg2p_registry_<domain>_extension`); adding a `[tool.hatch.build.targets.wheel.sources]` alias onto `openg2p_registry_extensions` is explicitly forbidden.
- The `<domain>` slug is a single decision point that propagates to the repo name, Python package, Docker image names, Helm chart, DB schema prefix, and Keycloak clients — it must be chosen once and used verbatim everywhere.
- Registers are top-level entities (Farmer, Individual, Household); things that only hang off a register (land parcel, crop) are sub-registers; only registers that mint functional IDs need an ID pool, an `id_generator/` branch, and a chart pool entry.
- Five Dockerfiles exist under `docker/` (staff-api, partner-api, celery, db-seed, plus the platform's sanity image used as-is); each is ~10 lines inheriting a platform base image; the build context must be the repository root, not the Dockerfile's directory.
- Building an image is not the same as the image running: each Python image must have its own app module imported after aliasing the extension, exactly as the entrypoint does; cross-package imports that succeed in `staff-api` will `CrashLoopBackOff` in `partner-api` or `celery`.
- The Helm chart declares the platform chart as a pinned dependency with `alias: registry`; overlay values for platform components must nest under `registry.`; Helm merges maps and a `null` cannot delete a subchart's default pool.
- Functional-ID pool keys must be the register mnemonic lowercased; a key that does not match what `G2PIdGeneratorService.generate_prefix_suffix()` branches on produces records with no functional ID, silently.
- Unused inherited ID pools (farmer, household, individual from the subchart defaults) accumulate in every install but cost nothing at runtime.
- Analytics templates (reporting-view Jobs, Superset dashboard ConfigMap, maps content) cannot come from the platform subchart because they are written against the domain schema; a registry that ships none installs cleanly but has no reporting, with no indication that anything is missing.
- The platform's CI pipeline uses `openg2p/packaging` via an include and declares exactly four stages: `version`, `build`, `chart`, `changelog`. There is no `test` stage; a job that names an undeclared stage causes the entire pipeline to fail instantly with zero jobs executed.
- Repository guard tests (`test_rp_pin_lockstep.py`, `test_metadata_consistency.py`) must run in the `version` stage to block image and chart publishing on a broken repository.
- Sample data loaders must call Master Data's `/samples` API (via `mds_client.py`) rather than inventing their own population; stopping with a non-zero exit when Master Data is unreachable is required, not optional.
- Loaders that write directly to the database (bypassing the ORM) must explicitly write `search_text` and `geo_code_hierarchy_json`, read target columns from `information_schema`, and wrap optional inserts in a `SAVEPOINT`.
- `helm dependency update` must be used (not `build`) after changing a platform pin, because `build` honours a stale `Chart.lock` and silently resolves the old version.
- `scripts/uninstall-registry.sh` is expected by convention for every OpenG2P service; `helm uninstall` alone leaves PVCs, database, S3 buckets, and Keycloak clients behind.

## Terminology introduced

- **register** — a top-level entity a staff user searches for and raises change requests against; distinct from a sub-register.
- **sub-register** — a child entity that only ever hangs off a register (e.g. land parcel, crop); does not have its own staff search or change-request flow.
- **mnemonic** — a CamelCase one-word identifier per register that becomes the class-name suffix and the DCI `reg_type`; changing it later requires touching code, SQL and templates.
- **functional ID** — an application-level identifier minted per record by the MOSIP ID generator; only registers explicitly marked for it receive one.
- **functional-ID pool** — a per-register allocation table in the MOSIP ID generator subchart; keyed by the register mnemonic lowercased.
- **`register_purpose`** — a metadata column distinguishing `REGISTER` (top-level), `TABLE` (sub-register), and `CORE_TABLE` (platform-owned sub-register).
- **`master_register_id`** — a UUID FK in register metadata pointing to the parent register; `NULL` for a top-level register.
- **db-seed image** — the Docker image that applies SQL seed data, runs the sample loader, and uploads templates; different in shape from the API images because it must clear platform reference content and substitute domain content.
- **`REGISTRY_EXTENSION_MODULE`** — environment variable read by all platform entrypoints to alias the domain extension onto `openg2p_registry_extensions`.
- **`bump-rp-version.sh`** — a script that updates the platform pin in both Dockerfiles and the Helm chart dependency simultaneously, with `-n` for preview.
- **`test_rp_pin_lockstep.py`** — a CI guard that fails the build when the chart's platform-pin version differs from any Dockerfile's `RP_VERSION`.
- **`questions.yaml`** — a Rancher UI form descriptor generated by CI from the pinned platform chart; not committed to the repository because it rots against the pin.
- **`questions.own.yaml`** — a hand-authored file for Rancher questions specific to the domain registry's own chart keys; CI appends it to the generated `questions.yaml`.
- **stage trap** — the CI failure mode where a job names a stage not declared by the included pipeline file, causing the entire config to be rejected with zero jobs and an empty `failure_reason`.

## Cross-references

- Registry platform extension contract (`openg2p_registry_extensions` module alias, factory classes)
- farmer-registry and national-social-registry reference repositories
- Anatomy of an extension (sibling GitBook page — describes folder contents)
- Contracts that fail silently (sibling GitBook page — silent metadata mismatch catalogue)
- Registry vs Register concept page (sibling GitBook page)
- Base models and Extensions contract (sibling GitBook pages under concepts)
- Register metadata documentation (sibling GitBook pages under concepts)
- Master Data Service (MDS) — provides sample people, geography levels, and dataset attribute values
- MOSIP ID generator — runs as a subchart; allocates functional IDs from per-register pools
- Approval Workflow Engine (AWE) — receives `awe_meta_data/` seed content for approval policies
- Superset — receives dashboard bundles via a Helm hook Job
- G2P Insights — receives maps content via a ConfigMap template
- OpenG2P packaging CI pipeline (`openg2p/openg2p-packaging`)
- Creating a New Platform Service (platform docs — naming conventions a registry inherits)
- Helm and Docker versioning and CI (operations docs)
- Partner-ingest classification and Ingestion pipeline (design docs — governs `meta_data/registry-inbound-message-rules/`)
- openg2p-data (country pack — source of Master Data codes, geography, and sample people)

## Notes for synthesis

- The guide is specifically for Phase 1 (repository to published artefacts); Phase 2 (sandbox deployment) is a separate page. Entity pages for the registry platform should cross-reference both phases.
- The "copy, don't invent" instruction and the two reference repositories (farmer-registry, national-social-registry) are worth surfacing in any entity page about the registry developer workflow.
- The silent-failure table in step 3 and the "Done when" shell blocks represent executable contracts — these are the most citable artefacts from this source for a playbook page about registry implementation.
- The ID pool inheritance issue (unused inherited pools appearing in every install) is a known gotcha worth calling out in any comparison or concept page about functional IDs.
- The GitLab CI stage trap (undeclared `test` stage causing zero-job failure) is specific to GitLab; the wiki should note this applies to all OpenG2P services that extend the shared packaging pipeline, not only registries.
- The source references `openg2p.github.io/versions` as a changelog index but the CI section uses GitLab syntax (`include: project:`); there may be a migration in progress between GitLab CI and GitHub Actions — worth flagging for any synthesis pass that covers CI/CD.
- Sample data sizing warning (a pack's fixture is tens of people, not thousands; applying a prevalence rate yields near-empty demos) is an operational lesson worth carrying into a playbook or concept page about demo/seed data.

## Links in the source

- [farmer-registry](https://github.com/OpenG2P/farmer-registry)
- [national-social-registry](https://github.com/OpenG2P/national-social-registry)
