---
title: Anatomy of an Extension — Registry Developer Zone
type: source
slug: >-
  source-gitbook-products-registry-registry-developer-zone-building-a-registry-anatomy-of-an-extension
sources:
  - >-
    gitbook/products/registry/registry/developer-zone/building-a-registry/anatomy-of-an-extension.md
related: []
tags:
  - registry
  - extension
  - developer
  - repository-structure
  - python-package
  - seed-sql
  - helm
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: high
source_hash: f05aac9af8dc6c43d4d7dee2809eff643e5b2f2b206094c0d488d752b38b3b23
source_urls:
  - >-
    https://docs.openg2p.org/products/registry/registry/developer-zone/building-a-registry/anatomy-of-an-extension
---
## Origin

GitBook documentation page under `products/registry/registry/developer-zone/building-a-registry/anatomy-of-an-extension.md`, part of the OpenG2P Registry developer zone.

## Summary

This page is a reference map of the folder structure for a registry extension repository and Python package. It explains what each directory is for, what belongs in it, and what invariants must be preserved. The canonical example referenced throughout is the Farmer Registry (`develop` branch on GitHub). The page covers the top-level repository layout (extension package, docker, helm, test, scripts, CI workflows), drills into the Python extension package structure, and details the seed SQL layout under `meta_data/` including partner-ingest classification logic. It also explicitly lists things that belong in the repository but outside the Python package, such as sample data, reporting views, dashboards, and translation files.

## Key claims

- A registry extension lives in a single repository with five top-level folders: `<domain>-extension/`, `docker/`, `helm/openg2p-<domain>-registry/`, `test/`, and `scripts/`.
- The only place domain logic lives is `<domain>-extension/`; the helm chart is a values overlay wrapping the pinned platform subchart.
- `README.md` is mandatory inside the extension package because `pyproject.toml` declares `readme = "README.md"` and Hatchling validates it at Docker build time — a missing file fails the build, not at runtime.
- Extensions must not alias their package onto `openg2p_registry_extensions` in `pyproject.toml`; that is the previous mechanism and prevents coexistence with the platform's reference extension.
- The extension is selected at runtime via the `REGISTRY_EXTENSION_MODULE` environment variable.
- `register_domain/` is the heart of the extension and contains models (SQLAlchemy ORM), schemas (Pydantic mirrors), services (`G2PRegisterDomainService{Mnemonic}`), and optional `id_generator/`.
- Each register's columns must be declared once on a plain mixin class composed across the register, history, and intake-form tables; a column added only to the live table causes approval failures when copying records to history.
- `meta_data/` contains seed SQL applied at install in sorted path order and covers register definitions, schemas, sections, UI tabs, score definitions, documents, registry-wide settings, data models, partner-ingest classification rules, outbound templates, AWE binding, data scopes, VC views, and upgrade corrections.
- `zz-upgrades/` should start empty for new registries and only receive entries once live; do not copy the Farmer Registry's upgrade scripts.
- Partner-ingest classification uses a two-pass system: rows in `incoming_model_register_semantic_patterns` enable pass 1 (register identification via JSONPath identifier lookup), while `incoming_model_semantic_patterns` handles pass 2 (section matching for UPDATE) and intake-form matching for ADD.
- With no register-pattern rows for a data model, classification is legacy (always ADD); the Farmer Registry uses this shape while the National Social Registry demonstrates two-pass UPDATE support.
- Pattern values in classification tables are `jsonpath=>regex` format where the regex must full-match.
- A matching register pattern with an empty identifier fails with `RECORD_IDENTIFIER_EMPTY` and does not fall through to ADD.
- Outbound message templates receive child registers keyed by snake_case of the register mnemonic; inbound templates use registry field names for the master register and section mnemonic for all other sections — keys matching no section mnemonic are silently dropped.
- AWE seed SQL (`awe_meta_data/`) writes to the AWE database, not the registry database; policy/stage/approver rows are sample data applied only under "Load Sample Data"; the callback secret is applied on every install.
- Datasets (country data) do not belong in the extension; they live in the country pack loaded by Master Data, referenced by `attribute_id` in section metadata.
- Domain translations in `translation/domain.json` are an advisory copy only — nothing reads the file; actual translation values reach the database through `meta_data/registry-configurations/registry_languages.sql`.
- The sample-data loader image entrypoint hard-fails if `LOAD_SAMPLE_DATA=true` and no variant loader is present, because the platform provides none.

## Terminology introduced

- **register mnemonic** — a short identifier the platform uses to resolve class names and service bindings for a given register within an extension.
- **`REGISTRY_EXTENSION_MODULE`** — environment variable that selects which extension package the platform loads at runtime.
- **two-pass classification** — partner-ingest classification mode activated by rows in `incoming_model_register_semantic_patterns`; pass 1 identifies the register and existing record, pass 2 matches the section or intake form for UPDATE or ADD respectively.
- **`incoming_model_register_semantic_patterns`** — seed SQL table enabling pass 1 of two-pass classification; contains `pattern_for_register` (jsonpath=>regex) and `key_path_for_record_identifier` (JSONPath).
- **`incoming_model_semantic_patterns`** — seed SQL table for pass 2 (section matching on UPDATE and intake-form matching on ADD).
- **`SECTION_PATTERN_NOT_MATCHED` / `INTAKE_FORM_PATTERN_NOT_MATCHED` / `RECORD_IDENTIFIER_EMPTY` / `REGISTER_PATTERN_NOT_MATCHED`** — named classification failure codes.
- **`zz-upgrades/`** — subdirectory of `meta_data/` for post-go-live metadata corrections; intentionally empty at initial build.
- **data scopes** — partner-visible field catalogue defined in `meta_data/data-scopes/`; fields outside a partner's consented scopes are null in outbound templates.
- **db-seed** — the install-time process that applies seed SQL and loads sample data.
- **`G2PRegisterDomainService{Mnemonic}`** — naming convention for per-register service classes the platform resolves by mnemonic.
- **`G2PScoreComputeInterface`** — interface implemented by `score_compute/` service classes and bound to registers via seed metadata.

## Cross-references

- Farmer Registry (`farmer-registry` GitHub repository, `develop` branch) — canonical example of this layout.
- National Social Registry — example of two-pass partner-ingest classification with UPDATE support.
- Extensions Contract — defines exact class names, methods, and the `REGISTRY_EXTENSION_MODULE` / module-alias rules.
- Base models — describes what extension ORM models inherit.
- Register Metadata concepts — documents each metadata table in `meta_data/`.
- Ingestion pipeline design page — covers pipeline stages and enrichers (`ingestion_pipeline/`).
- Score computation framework design page — covers `score_compute/` interface and binding.
- AWE integration design page — background on the approval workflow database.
- Data scopes design page — partner field-access catalogue.
- Partner APIs design page — outbound template scoping behaviour.
- Activity register design page — covers `activity-config/` seed SQL.
- Contracts that fail silently — spells out the template key conventions and repository guard tests.
- Testing and sanity suite deployment page — covers `test/` CI checks.
- Country data and seeding deployment page — covers datasets, approval policies, demo staff.
- Build your registry (Phase 1) — the procedural sequencing companion to this reference page.

## Notes for synthesis

- The page is authoritative and self-consistent; no internal contradictions detected.
- The two-pass classification description is detailed and nuanced — it warrants a dedicated concept or flow page; entity pages for partner-ingest should cross-reference it.
- The distinction between "sample data" (outside the package, in `docker/db-seed/`) and "seed SQL" (inside `meta_data/`, part of the extension) is a frequent source of confusion per the source itself; worth surfacing in a glossary entry.
- The `awe_meta_data/` writing to a *different* database (AWE) than the registry database is a non-obvious architectural detail that synthesis passes on AWE integration should capture.
- The silent-drop behaviour for unrecognised section mnemonic keys in inbound templates is a failure mode that belongs in any flow page covering partner ingest.
- `zz-upgrades/` being intentionally empty for new builds is a constraint that should appear in any playbook phase covering initial registry setup.

## Links in the source

- [Farmer Registry, develop branch](https://github.com/OpenG2P/farmer-registry/tree/develop)
- [National Social Registry](https://github.com/OpenG2P/national-social-registry)
