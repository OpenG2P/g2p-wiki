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
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: 30fe067c7d17dd838a6e22e333064e05f1e66be1faa8ce58fd92ce6e3bea611d
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/developer-zone/building-a-registry/concepts/registry-extensions/extensions-contract
---
## Origin

GitBook page at `gitbook/products/registry/registry/developer-zone/building-a-registry/concepts/registry-extensions/extensions-contract.md`, describing everything a domain extension must and may implement for the OpenG2P registry platform to load it.

## Summary

A registry domain extension is structured around a mnemonic identifier and must expose seven artefacts per register type (`REGISTER`, `TABLE`, or `PROGRAM_REGISTER`): a live ORM, a history ORM, an intake ORM, and matching Marshmallow schemas for each, plus a domain service class. `CORE_TABLE` registers (such as `Score`) are an exception — they reuse the core ORM and only require metadata seeding. The domain service has three required methods (`validate_domain_attributes`, `construct_record_name`, `construct_search_text`) and several optional lifecycle hooks (`pre_approve`, `post_approve`, `post_ingest`). Deduplication logic is inherited from platform configuration rather than coded in the service. A critical module-alias mechanism means extension code installs under its own package name but the platform resolves it via `sys.modules` aliased to `openg2p_registry_extensions`; the factory classes must be copied unchanged. Optional components — ID generators, score compute services, enrichers, and Jinja templates — are registered via factory or config keys.

## Key claims

- Every `REGISTER`/`TABLE`/`PROGRAM_REGISTER` entry in `g2p_register_definitions` requires seven named artefacts: `G2PRegister{Mnemonic}`, `G2PRegisterHistory{Mnemonic}`, `G2PIntakeForm{Mnemonic}`, and three matching schema classes, plus `G2PRegisterDomainService{Mnemonic}`.
- All classes must be exported from package `__init__.py` files.
- `CORE_TABLE` registers (e.g. `Score`) use core ORM classes; extensions only seed metadata and optionally supply a `G2PScoreComputeService{Type}`.
- `validate_domain_attributes`, `construct_record_name`, and `construct_search_text` are required domain service methods.
- `construct_record_name`, `construct_intake_record_name`, and `construct_search_text` are synchronous and cannot query related registers.
- Deduplication logic is configured via `g2p_register_schemas.deduplicate_schema` JSON, not implemented in the domain service.
- The container entrypoint installs the extension module into `sys.modules` as `openg2p_registry_extensions` (keyed by `REGISTRY_EXTENSION_MODULE` env var), so factories always import via the alias — not the extension's own package name.
- Extensions must not add a `[tool.hatch.build.targets.wheel.sources]` map onto `openg2p_registry_extensions`; that was a pre-1.0 mechanism that breaks coexistence in a shared image.
- `migrate_database()` must call `create_migrate()` on every domain ORM class; Celery workers do not run migrations — the API container must start first.
- Optional components: `G2PIdGeneratorService` (keys match Helm `idTypes`, lowercase), `G2PScoreComputeService{Type}` (factory-resolved by `score_type` metadata), enrichers (resolved by exact class name in semantic pattern config), and Jinja templates (uploaded to MinIO, attached to `g2p_registry_documents`).

## Terminology introduced

- **Mnemonic** — the short identifier suffix appended to all class names for a given register definition.
- **`REGISTER` / `TABLE` / `PROGRAM_REGISTER`** — the three register definition types that require the full seven-artefact contract.
- **`CORE_TABLE`** — a register type (e.g. `Score`) that reuses core ORM and only needs metadata seeding.
- **`G2PRegisterDomainFactory`** — standard boilerplate class that resolves domain services via `importlib` using the module alias.
- **`REGISTRY_EXTENSION_MODULE`** — environment variable that names the extension package the entrypoint aliases into `sys.modules`.
- **`openg2p_registry_extensions`** — the import alias the platform always uses internally; extensions install under a different name but are mounted here at startup.
- **`deduplicate_schema`** — JSON configuration field on `g2p_register_schemas` that controls inherited deduplication behaviour.
- **`G2PIdGeneratorService`** — optional ID generator service; factory-resolved, keys match Helm `idTypes` in lowercase.
- **`G2PScoreComputeService{Type}`** — optional score compute service resolved by `score_type` in register metadata.

## Cross-references

- OpenG2P Registry platform (staff API container, `openg2p_registry_staff_api/main.py`)
- `g2p_register_definitions` configuration table
- `g2p_register_schemas` configuration table (hosts `deduplicate_schema` JSON)
- `g2p_registry_documents` (Jinja template attachment target)
- MinIO (Jinja template storage)
- Helm chart (`idTypes` config driving ID generator factory keys)
- Celery workers (excluded from migration runs)

## Notes for synthesis

- The module-alias mechanism is a non-obvious invariant: the rule "package name → yours, import target inside factories → `openg2p_registry_extensions`" is load-bearing and easy to get wrong. Entity and concept pages on registry extensions should call this out explicitly.
- The synchronous constraint on `construct_record_name` / `construct_search_text` (no cross-register queries) is a hidden limitation that will affect implementations attempting to join related register data in display names.
- No version number is stated for when the `[tool.hatch.build.targets.wheel.sources]` approach was deprecated; labelled "pre-1.0". Synthesis should flag if other sources clarify the version boundary.
