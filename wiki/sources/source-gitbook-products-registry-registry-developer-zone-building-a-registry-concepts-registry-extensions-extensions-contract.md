---
title: Extensions Contract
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
  - developer-zone
  - domain-service
  - orm
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 474a1bf97f42ca3d632c8dd989f20fdb52b13e8fa57d0d384a776bed5b68c5f7
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/developer-zone/building-a-registry/concepts/registry-extensions/extensions-contract
---
## Origin

GitBook page at `gitbook/products/registry/registry/developer-zone/building-a-registry/concepts/registry-extensions/extensions-contract.md` — part of the OpenG2P Registry developer documentation under Building a Registry → Concepts → Registry Extensions.

## Summary

This page defines the full contract that a domain extension package must satisfy for the registry platform to load and execute it correctly. For each register defined in `g2p_register_definitions` (of type `REGISTER`, `TABLE`, or `PROGRAM_REGISTER`), an extension must supply seven named artefacts: a live ORM, a history ORM, an intake ORM, and three matching Marshmallow schemas, plus a domain service class. The domain service has three required methods (`validate_domain_attributes`, `construct_record_name`, `construct_search_text`) and four optional lifecycle hooks (`pre_approve`, `post_approve`, `post_ingest`, `validate_intake_parent_link`). The package must also provide a `G2PRegisterDomainFactory` that resolves service classes via `importlib`, an `app.py` initialiser, a `migrate_database()` function that covers all domain ORM classes, and a valid `pyproject.toml`. A critical module-alias rule governs co-existence: the package installs under its own import name but all factories must import the alias `openg2p_registry_extensions`, which the container entrypoint maps into `sys.modules` at startup.

## Key claims

- Each `REGISTER`, `TABLE`, or `PROGRAM_REGISTER` in `g2p_register_definitions` requires exactly seven artefacts: `G2PRegister{Mnemonic}` (live ORM), `G2PRegisterHistory{Mnemonic}` (history ORM), `G2PIntakeForm{Mnemonic}` (intake ORM), `G2PRegisterSchema{Mnemonic}` (live schema), `G2PRegisterHistorySchema{Mnemonic}` (history schema), `G2PIntakeFormSchema{Mnemonic}` (intake schema), `G2PRegisterDomainService{Mnemonic}` (domain service).
- `CORE_TABLE` registers (e.g., `Score`) use the core ORM and require only metadata seeding; a `G2PScoreComputeService{Type}` is optional.
- Three domain service methods are required: `validate_domain_attributes`, `construct_record_name`, `construct_search_text`.
- `construct_record_name`, `construct_intake_record_name`, and `construct_search_text` are synchronous and cannot query related registers.
- Deduplication logic is inherited from the platform; it is configured via `g2p_register_schemas.deduplicate_schema` JSON, not in domain services.
- `G2PRegisterDomainFactory` resolves domain services via `importlib` using the alias `openg2p_registry_extensions`, not the extension's own package name.
- The container entrypoint installs the module named by the `REGISTRY_EXTENSION_MODULE` environment variable into `sys.modules` as `openg2p_registry_extensions` before any platform import runs.
- Using a `[tool.hatch.build.targets.wheel.sources]` map onto `openg2p_registry_extensions` was the pre-1.0 mechanism and must not be used; it prevents co-existence with the reference extension in a single image.
- Celery workers do not run `migrate_database()`; API containers must start first to run migrations.
- A `readme = "README.md"` line in `pyproject.toml` requires the file to exist or the build fails.
- Optional components include `G2PIdGeneratorService` (ID generation, resolved via factory with keys matching Helm `idTypes`), `G2PScoreComputeService{Type}` (score computation), custom enrichers (registered by exact class name in semantic pattern config), and Jinja templates for ingest/outgest (uploaded to S3 and attached to `g2p_registry_documents`).

## Terminology introduced

- **Mnemonic** — the per-register identifier appended to all artefact class names (e.g., `G2PRegisterDomainServicePerson`).
- **`REGISTER` / `TABLE` / `PROGRAM_REGISTER`** — register definition types in `g2p_register_definitions`; each requires the full seven-artefact extension contract.
- **`CORE_TABLE`** — a register type (e.g., `Score`) that reuses core platform ORM; extensions seed metadata only.
- **`G2PRegisterDomainFactory`** — package-level boilerplate class that resolves domain services at runtime via `importlib`.
- **`REGISTRY_EXTENSION_MODULE`** — environment variable naming the installed package; the entrypoint maps it to the `openg2p_registry_extensions` alias in `sys.modules`.
- **Module alias rule** — the convention that factory code always imports `openg2p_registry_extensions` while the package itself installs under its own name.
- **`G2PIdGeneratorService`** — optional extension component for custom ID generation; keys match Helm `idTypes` (lowercase).
- **`G2PScoreComputeService{Type}`** — optional extension component for score computation; type is derived from metadata.
- **Enrichers** — optional ingestion pipeline components registered by exact class name in semantic pattern configuration.

## Cross-references

- Registry platform (registry staff API — `openg2p_registry_staff_api`)
- `g2p_register_definitions` — platform-level register definition table
- `g2p_register_schemas` — platform table holding deduplication schema JSON
- `g2p_registry_documents` — platform table that Jinja templates attach to
- Helm chart (`idTypes` configuration for ID generator)
- Celery workers (mentioned in migration ordering constraint)
- S3 object storage (Jinja template upload target)
- Reference extension (`openg2p_registry_extensions` package — the platform's own extension used as the co-existence counterpart)

## Notes for synthesis

- The module alias rule is a subtle but critical constraint: entity pages for the registry extension mechanism should prominently flag that factories must import `openg2p_registry_extensions` even when the installed package has a different name.
- The pre-1.0 source-map mechanism (`[tool.hatch.build.targets.wheel.sources]`) is deprecated; synthesis should mark this as a known migration pitfall.
- The migration ordering constraint (API container must run `migrate_database()` before Celery workers start) is a deployment-time invariant worth capturing in any playbook covering registry extension deployment.
- The source does not describe how `g2p_register_definitions` entries are created or seeded — a gap worth tracking.
