---
title: Extensions Contract — Registry Developer Zone
type: source
slug: >-
  source-gitbook-products-registry-registry-developer-zone-building-a-registry-concepts-registry-extensions-extensions-contract
sources:
  - >-
    gitbook/products/registry/registry/developer-zone/building-a-registry/concepts/registry-extensions/extensions-contract.md
related:
  - entity-id-generator
  - entity-openg2p-deployment
tags:
  - registry
  - extensions
  - developer-zone
  - orm
  - domain-service
  - gen2
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: d004a2ecfe1558e5f8eecda5142b565816dcdd48def279d540c7eadf9f8c0a37
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/developer-zone/building-a-registry/concepts/registry-extensions/extensions-contract
---
## Origin

GitBook page at `products/registry/registry/developer-zone/building-a-registry/concepts/registry-extensions/extensions-contract.md` — the authoritative specification of what a Registry Gen2 domain extension package must and may implement for the platform to load it.

## Summary

The Extensions Contract specifies the exact set of artefacts that every domain extension must expose for each register definition of type `REGISTER`, `TABLE`, or `PROGRAM_REGISTER`. For each mnemonic, a conforming package must supply three ORM classes (Live, History, Intake), three Marshmallow/Pydantic schema classes (Live, History, Intake), and one domain service class — all named using the `G2P<Artefact>{Mnemonic}` convention and exported from the package `__init__.py`. The domain service must implement three required methods (`validate_domain_attributes`, `construct_record_name`, `construct_search_text`) and may optionally implement `post_approve` and `post_ingest` hooks. Deduplication logic is deliberately excluded from domain services and is instead configured via the `g2p_register_schemas.deduplicate_schema` JSON field. Package bootstrapping requires a `G2PRegisterDomainFactory` (resolved via `importlib`), an `app.py` initialiser calling `CoreInitializer()`, a `migrate_database()` that runs `create_migrate()` on every domain ORM class (called only from the API container, not Celery workers), and a `pyproject.toml` with a Hatch source map to `openg2p_registry_extensions`. Several optional extension points exist: a custom ID generator service, score compute services, enricher services, and Jinja templates stored in MinIO.

## Key claims

- Every `REGISTER`, `TABLE`, or `PROGRAM_REGISTER` mnemonic requires exactly seven artefacts: `G2PRegister{Mnemonic}` (Live ORM), `G2PRegisterHistory{Mnemonic}` (History ORM), `G2PIntakeForm{Mnemonic}` (Intake ORM), `G2PRegisterSchema{Mnemonic}` (Live schema), `G2PRegisterHistorySchema{Mnemonic}` (History schema), `G2PIntakeFormSchema{Mnemonic}` (Intake schema), and `G2PRegisterDomainService{Mnemonic}` (Domain service).
- `CORE_TABLE` registers (e.g. `Score`) use the core ORM and only require seeding metadata; they do not need the full seven-artefact set, but may optionally provide a `G2PScoreComputeService{Type}`.
- Three domain service methods are required: `validate_domain_attributes` (business-rule validation before change-request creation), `construct_record_name` (display name for lists/headers), and `construct_search_text` (full-text search string).
- Two domain service methods are optional: `post_approve` (runs after approval commits) and `post_ingest` (runs after ingestion inserts).
- Dedup logic is inherited by the platform and configured via `g2p_register_schemas.deduplicate_schema` JSON — it must not be placed in domain services.
- `G2PRegisterDomainFactory` is standard boilerplate that resolves domain service classes via `importlib`; it is required in every extension package.
- `migrate_database()` must call `create_migrate()` on every domain ORM class; Celery workers do not run this — the API container must start first.
- `pyproject.toml` must include a Hatch source map pointing to `openg2p_registry_extensions`.
- Optional `G2PIdGeneratorService` lives under `register_domain/id_generator/` and is resolved lazily via factory; keys match Helm `idTypes` values in lowercase.
- Optional enricher services live under `ingestion_pipeline/enricher_services/` and are registered by exact class name in the semantic pattern config.
- Jinja templates for ingest and outgest are stored in MinIO and attached to related references and `g2p_registry_documents`.

## Terminology introduced

- **Mnemonic** — the short identifier for a register definition; forms the suffix of all generated class names (e.g. `FarmerRegistry` → classes named `G2PRegisterFarmerRegistry`).
- **`REGISTER`** — a register definition type representing a standalone beneficiary register.
- **`TABLE`** — a register definition type for a domain-specific table within a register.
- **`PROGRAM_REGISTER`** — a register definition type linking a register to a program.
- **`CORE_TABLE`** — a register definition type (e.g. `Score`) that uses the platform's core ORM; does not require the full seven-artefact set.
- **`G2PRegisterDomainFactory`** — standard boilerplate class that resolves domain service implementations via `importlib`; required in every extension package.
- **`g2p_register_schemas.deduplicate_schema`** — the JSON configuration field that controls deduplication logic; intentionally kept out of domain service code.
- **`G2PIdGeneratorService`** — optional extension point for custom ID generation; keys matched to Helm `idTypes`.
- **`G2PScoreComputeService{Type}`** — optional extension point for custom score computation; `score_type` in metadata maps to the class name.
- **Enricher services** — optional pipeline components placed under `ingestion_pipeline/enricher_services/`; registered by exact class name in semantic pattern config.
- **`CoreInitializer`** — the platform bootstrapper called in `app.py` before the domain factory and optional eager domain services.

## Cross-references

- OpenG2P Registry Gen2 core platform (loads and validates extension packages)
- `g2p_register_definitions` (the metadata table that declares registers and drives class-name generation)
- `g2p_register_schemas` (holds `deduplicate_schema` JSON column)
- `g2p_registry_documents` (referenced by Jinja template attachment)
- Helm chart `idTypes` values (must match `G2PIdGeneratorService` keys in lowercase)
- MinIO (object storage for ingest/outgest Jinja templates)
- Celery workers (explicitly excluded from running `migrate_database()`)

## Notes for synthesis

- The naming convention (`G2P<Artefact>{Mnemonic}`) is load-bearing: `G2PRegisterDomainFactory` uses `importlib` to resolve classes by constructed name, so a typo in the class name silently breaks loading. Entity pages for Registry Gen2 should highlight this fragility.
- The distinction between `CORE_TABLE` (seed metadata only, no ORM) and `REGISTER`/`TABLE`/`PROGRAM_REGISTER` (full seven artefacts) is non-obvious and likely a common mistake for extension authors; worth surfacing in any developer-facing entity page.
- The Celery / API startup ordering constraint (`migrate_database()` must not run in workers; API must start first) is an operational invariant that belongs in the deployment shape section of any Registry Gen2 entity page.
- The source does not specify where `g2p_register_definitions` metadata is seeded or what format the `deduplicate_schema` JSON takes — a gap worth tracking.
