---
title: Plan your domain — Guide to Building a Registry
type: source
slug: >-
  source-gitbook-products-registry-registry-developer-zone-building-a-registry-guide-to-building-a-registry-plan-your-domain
sources:
  - >-
    gitbook/products/registry/registry/developer-zone/building-a-registry/guide-to-building-a-registry/plan-your-domain.md
related:
  - entity-openg2p-deployment
tags:
  - registry
  - developer-guide
  - domain-modelling
  - registry-gen2
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 08d231a5b47fe6d144863c6ef50eb4abdbad398743d9f3d40d60de3293f914e7
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/developer-zone/building-a-registry/guide-to-building-a-registry/plan-your-domain
---
## Origin

GitBook page at `gitbook/products/registry/registry/developer-zone/building-a-registry/guide-to-building-a-registry/plan-your-domain.md`, part of the Registry developer zone's "Guide to Building a Registry" series.

## Summary

This page is a pre-coding design guide for registry implementers. It instructs developers to choose register purposes, PascalCase mnemonics, mixin compositions, and table-naming conventions before writing any code, because those choices propagate into generated class names, SQL table names, Helm `idTypes` keys, and Celery worker configuration. The page covers four cross-cutting concerns that must be decided up front — functional ID generation, deduplication, domain service hooks, and optional capabilities (ingestion, outgestion, scoring, input channels) — and closes with a five-point checklist of design artefacts required before moving to the implementation step.

## Key claims

- Core recognises four `RegisterPurposeEnum` values: `REGISTER` (top-level searchable subject), `TABLE` (repeating child data via `link_internal_record_id`), `PROGRAM_REGISTER` (programme enrolment with specialised validation), and `CORE_TABLE` (platform-managed rows; developer seeds metadata, core supplies the ORM).
- Each register's PascalCase mnemonic `{Mnemonic}` is the seed for an entire class family: live ORM `G2PRegister{Mnemonic}`, history ORM `G2PRegisterHistory{Mnemonic}`, intake ORM `G2PIntakeForm{Mnemonic}`, schema classes, and domain service `G2PRegisterDomainService{Mnemonic}`. Core resolves these via `importlib` against the installed alias `openg2p_registry_extensions`.
- A mnemonic typo surfaces as an `AttributeError` on the first change request, not at import time.
- Domain models compose platform mixins; person-like registers typically stack `G2PRegister` + `G2PPerson` + `G2PGeo`, group registers drop the person mixins, and child TABLE registers use `G2PRegister` + a trait mixin only.
- Physical table naming follows `g2p_register_{snake_plural}` (live), `g2p_register_history_{snake_plural}` (history), and `g2p_intake_form_{snake_plural}` (intake staging).
- Functional ID generation requires three aligned layers: a Python `G2PIdGeneratorService` that compares a **lowercase** mnemonic string, a Helm `idgenerator.idGenerator.appConfig.idTypes.{key}.idLength` entry whose key is the same lowercase string, and a `functional_id_allocation_worker` Celery task that runs after approval.
- Deduplication is enabled per register via `dedup_is_enabled` and `dedup_threshold_score` metadata flags; weighted field lists live in `g2p_register_schemas.deduplicate_schema` JSON; the core implements the matcher and developers only configure which fields count.
- Core invokes four domain service hooks at defined moments: `validate_domain_attributes` (before persistence in the change-request controller), `construct_record_name` / `construct_search_text` (during CR payload assembly), `post_approve` (after approval commits), and `post_ingest` (Celery, after pipeline insert).
- Factory resolution for domain services is lazy for most registers; only the factory and one or two root services are eager-initialised in `app.py`.
- Optional capabilities (ingestion, outgestion, scoring, input channels) are additive and each requires specific metadata, configuration, or code artefacts described in linked design pages.

## Terminology introduced

- `RegisterPurposeEnum` — the core enumeration of the four register purposes.
- `REGISTER` — top-level subject register purpose.
- `TABLE` — repeating child data register purpose, linked via `link_internal_record_id`.
- `PROGRAM_REGISTER` — programme enrolment register purpose with specialised validation.
- `CORE_TABLE` — platform-managed register purpose; developer seeds metadata, platform supplies the ORM.
- `{Mnemonic}` — the PascalCase identifier chosen per register that seeds all generated class names.
- `openg2p_registry_extensions` — the installed Python package alias through which core resolves extension classes via `importlib`.
- `G2PRegisterDomainService{Mnemonic}` — the per-register domain service class resolved lazily by the factory.
- `functional_id_generation_required` — metadata flag that activates human-readable identifier generation.
- `functional_id_allocation_worker` — the Celery task that allocates functional IDs after approval.
- `dedup_is_enabled` / `dedup_threshold_score` — metadata flags controlling near-duplicate detection per register.
- `validate_domain_attributes` — domain service hook called before persistence in the change-request controller.
- `post_approve` — domain service hook called after approval commits, used for life events and parent aggregates.
- `post_ingest` — domain service hook called by Celery after bulk partner pipeline inserts.
- `{variant}` — a variant slug used for the extension package name, Docker image names, and Helm chart name.

## Cross-references

- OpenG2P Registry Gen 2 core (change-request controller, factory, domain service resolution)
- OpenG2P Registry Gen 2 Celery (functional ID allocation worker, dedup workers, post-ingest worker)
- OpenG2P Registry Gen 2 deployment / Helm (idgenerator idTypes configuration)
- Ingestion pipeline design page (referenced for ingestion capability detail)
- Staff portal (input channel configuration)

## Notes for synthesis

- The guide explicitly instructs developers to pick mnemonics before writing code; the runtime consequence of a mismatch (lazy `AttributeError`) is a non-obvious failure mode worth surfacing in entity pages covering the core and extension loading mechanism.
- The three-layer alignment requirement for functional IDs (Python lowercase string, Helm key, Celery worker) is a common misconfiguration trap not visible from reading any single layer's source alone.
- The `link_internal_record_id` field is named as the join column for TABLE registers but its schema definition is not explained here; synthesis of data-model pages should locate it in migration files.
- "Reference implementations differ mainly in graph size and ingestion depth" — this implies there are reference implementations in the codebase that could be surfaced as examples in entity or comparison pages.
