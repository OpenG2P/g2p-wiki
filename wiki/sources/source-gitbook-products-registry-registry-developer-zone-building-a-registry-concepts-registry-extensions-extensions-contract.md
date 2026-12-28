---
title: Extensions Contract — Registry Developer Zone
type: source
slug: >-
  source-gitbook-products-registry-registry-developer-zone-building-a-registry-concepts-registry-extensions-extensions-contract
sources:
  - >-
    gitbook/products/registry/registry/developer-zone/building-a-registry/concepts/registry-extensions/extensions-contract.md
related: []
tags:
  - registry
  - extensions
  - developer
  - domain-service
  - orm
  - contract
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: high
source_hash: 6a9c4272802b22544f144606ef710abce2381189829a9bc61585bd60f0e9fe9e
source_urls:
  - >-
    https://docs.openg2p.org/products/registry/registry/developer-zone/building-a-registry/concepts/registry-extensions/extensions-contract
---
## Origin

GitBook documentation page under `products/registry/registry/developer-zone/building-a-registry/concepts/registry-extensions/extensions-contract.md` — part of the OpenG2P Registry developer zone, describing what a domain extension must and may implement for the platform to load it correctly.

## Summary

This page defines the full contract that a domain extension package must satisfy to integrate with the OpenG2P Registry platform. For each register type (`REGISTER`, `TABLE`, `PROGRAM_REGISTER`), seven named artefacts are required: a live ORM, a history ORM, an intake ORM, and their corresponding schemas, plus a domain service class. The domain service must implement three required methods (`validate_domain_attributes`, `construct_record_name`, `construct_search_text`) and may implement several optional hooks (`pre_approve`, `post_approve`, `post_ingest`, etc.). At the package level, an `app.py` initializer, a `migrate_database()` function, and a correctly configured `pyproject.toml` are mandated. The post-1.0 module alias mechanism replaces the old `sources` map with a runtime registration under `REGISTRY_EXTENSION_MODULE`.

## Key claims

- For each `REGISTER`, `TABLE`, or `PROGRAM_REGISTER` defined in `g2p_register_definitions`, the extension must supply seven artefacts: `G2PRegister{Mnemonic}` (live ORM), `G2PRegisterHistory{Mnemonic}` (history ORM), `G2PIntakeForm{Mnemonic}` (intake ORM), `G2PRegisterSchema{Mnemonic}` (live schema), `G2PRegisterHistorySchema{Mnemonic}` (history schema), `G2PIntakeFormSchema{Mnemonic}` (intake schema), and `G2PRegisterDomainService{Mnemonic}` (domain service).
- `ACTIVITY` registers follow a different contract using `G2PActivity{Mnemonic}` and companions; `CORE_TABLE` registers (e.g. `Score`) use the core ORM and only need metadata seeding plus an optional `G2PScoreComputeService{Type}`.
- All classes must be exported from package `__init__.py` files.
- Three domain service methods are **required**: `validate_domain_attributes`, `construct_record_name`, and `construct_search_text`.
- `construct_record_name`, `construct_intake_record_name`, and `construct_search_text` are synchronous and cannot query related registers.
- Deduplication logic is inherited from the platform; it is configured via `g2p_register_schemas.deduplicate_schema` JSON, not inside domain services.
- Package-level requirements: `app.py` must invoke `CoreInitializer()`; `migrate_database()` must call `create_migrate()` on every domain ORM class; `pyproject.toml` must name the package correctly without a `[tool.hatch.build.targets.wheel.sources]` source map.
- Celery workers do not run `migrate_database()`; API containers must start first.
- Post-1.0 module alias: the extension installs under its own import name (`openg2p_registry_<domain>_extension`) and the container entrypoint registers it under `openg2p_registry_extensions` using the `REGISTRY_EXTENSION_MODULE` environment variable. The old `sources` map mechanism is deprecated but still functional.
- Platform-provided factories (`G2PRegisterDomainFactory`, `G2PIdGeneratorFactory`) mean new extensions do not need their own factory folder.
- Optional components include: `G2PIdGeneratorService` (custom ID generation), `G2PScoreComputeService{Type}` (score computation), enrichers (ingestion pipeline), and Jinja templates (uploaded to object store via db-seed).
- The reference working example is the [Farmer Registry extension on the `develop` branch](https://github.com/OpenG2P/farmer-registry/tree/develop/farmer-extension).

## Terminology introduced

- **Mnemonic** — the short identifier for a register type, used as a suffix in all required class names.
- **`g2p_register_definitions`** — the metadata table or configuration listing all register entries (`REGISTER`, `TABLE`, `PROGRAM_REGISTER`, `ACTIVITY`, `CORE_TABLE`).
- **Domain service** — the per-register service class that implements business rules, name construction, and optional lifecycle hooks.
- **`CORE_TABLE`** — a register type (e.g. `Score`) that uses the platform's core ORM and only requires metadata seeding.
- **`ACTIVITY`** — a register type with its own distinct contract, documented separately under Activity Register Design.
- **`REGISTRY_EXTENSION_MODULE`** — environment variable read by the container entrypoint to register the extension under the platform alias `openg2p_registry_extensions`.
- **`CoreInitializer`** — the platform initializer class that must be instantiated in the extension's `app.py`.
- **`create_migrate()`** — a platform utility that must be called on every domain ORM class inside `migrate_database()`.
- **Enrichers** — optional ingestion-pipeline services registered by exact class name in semantic pattern config.

## Cross-references

- Activity Register Design page (at `../../../../design/activity-register.md` relative to this doc)
- Farmer Registry extension on GitHub (`OpenG2P/farmer-registry`, `develop` branch)
- `G2PRegisterDomainFactory` — platform factory for domain services
- `G2PIdGeneratorFactory` — platform factory for ID generators
- `openg2p_registry_staff_api/main.py` — container entrypoint that performs module alias registration
- `g2p_register_schemas.deduplicate_schema` — platform JSON config for deduplication

## Notes for synthesis

- The distinction between pre-1.0 (`sources` map) and post-1.0 (runtime alias) module resolution is a migration concern; entity pages for the Registry extension mechanism should flag the old pattern as deprecated.
- The constraint that `construct_record_name` and related methods are synchronous and cannot query related registers is a non-obvious limitation that should be surfaced in any entity page describing domain service design.
- The page references an Activity Register Design doc that is not in this source; that content needs separate ingestion for a complete picture of the `ACTIVITY` contract.
- Celery worker ordering (API must start before workers) is a deployment constraint worth capturing in deployment-related entity or playbook pages.
