---
title: Anatomy of an Extension (Registry Developer Zone)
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
  - architecture
  - seed-sql
  - partner-ingest
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: aac90558606fc4c25336bee359e3914d1cc992d53b4757cbee39c95d44b85af8
source_urls:
  - https://docs.openg2p.org/products/registry/registry/developer-zone/building-a-registry/anatomy-of-an-extension
---
## Origin

GitBook page at `products/registry/registry/developer-zone/building-a-registry/anatomy-of-an-extension.md`, part of the OpenG2P registry developer zone documentation.

## Summary

This reference document maps every folder and file in an OpenG2P registry extension repository, using the Farmer Registry and National Social Registry as the canonical examples. A registry extension is a single Python package that declares domain-specific ORM models, seed SQL, Jinja templates, and optional enrichers, all wired into the platform via the `REGISTRY_EXTENSION_MODULE` environment variable. The document specifies which parts of the repository are owned entirely by the extension author (the Python package), which are thin wrappers around platform conventions (Dockerfiles, Helm chart), and which components must be customised even though they look generic (the sample-data loader). It provides authoritative failure-mode documentation for partner-ingest two-pass classification, the README requirement, and the module-alias contract, all of which are non-obvious from the code alone.

## Key claims

- A registry extension repository has six top-level folders: `<domain>-extension/`, `docker/`, `helm/openg2p-<domain>/`, `test/`, `scripts/`, and `.github/workflows/`.
- `README.md` inside the extension package is **not optional**: its absence causes a Docker build failure (`OSError: Readme file does not exist: README.md`) via Hatchling metadata generation, not a runtime error.
- The extension package must **not** be aliased onto `openg2p_registry_extensions` in `pyproject.toml`; that was the previous mechanism and prevents coexistence with the platform's reference extension in one image.
- Factories must still import via the `openg2p_registry_extensions` alias because the entrypoint installs it into `sys.modules` before any platform import runs.
- Each register requires exactly three ORM tables: the register table, its `history` table, and its `intake_form` table; columns should be declared once on a plain mixin to prevent approval failure when history copies are written.
- `meta_data/` seed SQL is applied to the registry database at install in sorted path order, covering register definitions, schemas, sections, UI tabs, data models, and partner-ingest classification rules.
- Rows in `incoming_model_register_semantic_patterns` enable **two-pass classification** for a data model; without them, classification is legacy and the action is always ADD.
- Two-pass classification failure modes (not inferrable from code): `SECTION_PATTERN_NOT_MATCHED`, `INTAKE_FORM_PATTERN_NOT_MATCHED`, `RECORD_IDENTIFIER_EMPTY` (a register pattern match with empty identifier does **not** fall through to ADD), `REGISTER_PATTERN_NOT_MATCHED`.
- Once any register-pattern row exists for a data model, every payload for that model must match one — there is no fallback to ADD.
- The sample-data loader (`docker/db-seed/*.py`) must always be customised; the platform's version is written against reference registry tables and will crash-loop against a custom schema.
- `translation/domain.json` is an advisory copy only; nothing reads it — values reach the database via `registry_languages.domain_translation` in seed SQL.
- Outbound templates receive child registers keyed by snake_case of the register mnemonic; inbound templates must key master-register fields by field name and all other fields by `section_mnemonic`.

## Terminology introduced

- **register mnemonic** — the string key the platform uses to resolve a register to its extension service class (e.g., maps to `G2PRegisterDomainService{Mnemonic}`).
- **two-pass classification** — partner-ingest mode enabled by rows in `incoming_model_register_semantic_patterns`; pass 1 determines register and ADD vs UPDATE, pass 2 determines section.
- **key_path_for_record_identifier** — JSONPath stored in `incoming_model_register_semantic_patterns` used to extract the identifier from an inbound payload during two-pass classification.
- **functional_record_id / foundational_id** — identifier fields looked up in sequence when resolving ADD vs UPDATE in two-pass classification.
- **REGISTRY_EXTENSION_MODULE** — environment variable that selects which extension package the platform loads at runtime.
- **data scopes** — field-level consent filters applied to outbound records before they reach the Jinja template; fields outside the partner's consented scopes are nulled.
- **awe_meta_data/** — seed SQL written to the AWE (approval workflow engine) database rather than the registry database, covering approval policies, stages, approver rules, and callback secrets.
- **db-seed** — the install-time process that applies `meta_data/` SQL and loads sample data.

## Cross-references

- Farmer Registry (`github.com/OpenG2P/farmer-registry`) — the canonical extension example referenced throughout.
- National Social Registry (`github.com/OpenG2P/national-social-registry`) — second canonical example.
- Build Your Registry (Phase 1) — the procedural companion to this reference page.
- Extensions Contract (`concepts/registry-extensions/extensions-contract.md`) — defines the module-alias two-halves mechanism and the per-register class naming convention.
- Base models (`concepts/base-models.md`) — what register ORM models inherit.
- Register Metadata concepts — documents each `meta_data/` table.
- Ingestion pipeline design — covers pipeline stages that classification feeds into.
- AWE integration design — background for `awe_meta_data/`.
- Data scopes design — scope catalogue referenced by outbound templates.
- Partner APIs design — context for inbound/outbound template contracts.
- Score computation framework — interface implemented by `score_compute/`.
- Country data & seeding — covers datasets (not in the extension), approval policies, and demo staff.
- Contracts that fail silently — documents the outbound/inbound key-naming rules and repository guard tests.
- Testing & the sanity suite — context for the `test/` folder.

## Notes for synthesis

- The module-alias two-halves pattern (don't alias in pyproject, but factories must import the alias) is explicitly called out as contradictory-looking; the entity page for the registry extension mechanism should surface this as a named design constraint rather than leaving it as a code-level detail.
- The two-pass classification failure modes are authoritative operational specification and should be carried into the entity or concept page for partner ingest — they are not derivable from schema inspection.
- The sample-data loader customisation requirement is an operational trap that should appear in any playbook covering registry deployment.
- `translation/domain.json` being advisory-only is a known source of confusion (the document says so explicitly); worth flagging in a concept or entity page on localisation.
- The document references `Contracts that fail silently` as a separate page covering silent key-drop behaviour in inbound templates — that page likely warrants its own source summary.

## Links in the source

- [Farmer Registry](https://github.com/OpenG2P/farmer-registry)
- [National Social Registry](https://github.com/OpenG2P/national-social-registry)
