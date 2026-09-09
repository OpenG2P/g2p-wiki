---
title: Anatomy of a Registry Extension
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
  - structure
  - reference
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: 0799eb935c564ec6eb8e865437ac26b8d4d84ec36343357dbaee550248eb5ae0
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/developer-zone/building-a-registry/anatomy-of-an-extension
---
## Origin

GitBook page at `gitbook/products/registry/registry/developer-zone/building-a-registry/anatomy-of-an-extension.md`, the folder-by-folder reference for OpenG2P registry extension repositories, validated against the Farmer Registry and National Social Registry implementations.

## Summary

A registry extension lives in a single repository whose top-level structure contains five main areas: the Python extension package (the only place domain logic lives), thin Dockerfiles under `docker/`, a Helm values overlay under `helm/openg2p-<domain>/`, field-specific sanity tests under `test/`, and shared scripts. The extension package itself is organised into `register_domain/` (ORM models, Pydantic schemas, services, and factories), `meta_data/` (seed SQL applied at install), `awe_meta_data/` (approval-workflow seed SQL targeting the AWE database), `templates/` (Jinja templates for DCI and message rendering), and optional `score_compute/` and `ingestion_pipeline/` folders. Several artefacts that might seem like extension content — sample data loaders, reporting views, dashboards, analytics jobs, and translations — live in `docker/` or `helm/` rather than inside the package. The source emphasises two silent-failure contracts: outbound DCI templates must emit the correct consent scope keys, and inbound keys that do not match a section mnemonic are silently dropped.

## Key claims

- The extension Python package is the **only** place domain logic lives; all other repository folders are infrastructure wrappers.
- `README.md` is mandatory in the extension package: its absence fails the Docker build at metadata-generation time, not at runtime.
- The package must **not** alias itself onto `openg2p_registry_extensions` in `pyproject.toml`; that was the previous mechanism and prevents coexistence with the platform's reference extension in one image.
- Factories must still import the `openg2p_registry_extensions` alias because the entrypoint installs it into `sys.modules` before any platform import runs.
- Register columns must be declared on a shared mixin composed into the live, history, and intake-form tables; a column added only to the live table causes approval to fail when copying records into history.
- `meta_data/` seed SQL is applied in sorted path order at install time and turns ORM tables into a working registry.
- `awe_meta_data/` SQL is written to the **AWE database**, not the registry database, and is numbered to enforce dependency order.
- Outbound Jinja templates: the top-level keys emitted are the consent scopes a partner can be granted; wrong keys cause clamping to return `{}` silently.
- Outbound templates: child registers arrive under the snake_case of the register mnemonic (e.g., `AssistiveTechnology` → `assistive_technology`).
- Inbound templates: keys are registry field names for the master register; for other sections, keys must match the `section_mnemonic`; unmatched keys are silently dropped.
- The sample-data loader in `docker/db-seed/` is always domain-owned; the platform's loader is written against the reference registry's tables and will crash-loop against a custom schema. The entrypoint hard-fails if `LOAD_SAMPLE_DATA=true` and no variant loader is present.
- Domain translations in `translation/domain.json` are an advisory copy only; nothing reads the file — values reach the database via seed SQL.
- Helm umbrella chart owns no service templates but does own the analytics layer (analytics jobs, maps ConfigMap, reporting-refresh CronJob).

## Terminology introduced

- **Extension package** — the Python package (`src/openg2p_registry_<domain>_extension/`) that carries all domain logic for a registry.
- **Register mnemonic** — the short string by which the platform resolves a register to its domain service class; used as snake_case keys in DCI outbound templates.
- **`REGISTRY_EXTENSION_MODULE`** — the environment variable the platform uses to select which extension package to load at runtime.
- **Set 2 field tests** — the domain-specific sanity tests the extension author owns (distinguished from the generic platform-inherited test harness).
- **Pin guard** — a test in `test/` that enforces lockstep between the platform version pin in Dockerfiles and the Helm chart.
- **`bump-rp-version.sh`** — the script that moves the platform pin in Dockerfiles and chart together; copied unchanged into every extension repo.
- **`__variant__`** — a string in `__init__.py` that identifies the extension variant at runtime.
- **`awe_meta_data/`** — seed SQL targeting the AWE (approval-workflow engine) database, distinct from the registry database.
- **`section_mnemonic`** — the key used to route inbound DCI payload fields to the correct registry section; mismatches cause silent data loss.
- **Consent scope** — the access boundary granted to a partner; determined by the top-level keys emitted by the outbound DCI Jinja template.

## Cross-references

- Farmer Registry (GitHub: OpenG2P/farmer-registry) — primary worked example for the anatomy described.
- National Social Registry (GitHub: OpenG2P/national-social-registry) — second worked example confirming the structure.
- Phase 1 build sequence (`build-your-registry.md`) — the procedural counterpart to this reference.
- Extensions Contract (`concepts/registry-extensions/extensions-contract.md`) — defines the exact class names and methods the platform resolves by mnemonic, and documents the module-alias two-halves.
- Base models (`concepts/base-models.md`) — what extension ORM models inherit.
- Register Metadata concepts (`concepts/registry-and-register-metadata/`) — documents each metadata table touched by `meta_data/` seed SQL.
- Testing & sanity suite (`deployment-and-extension/testing-and-sanity-suite.md`) — explains the Set 1 / Set 2 test split.
- Contracts that fail silently (`contracts-that-fail-silently.md`) — elaborates the silent-failure modes for DCI template keys and section mnemonics.
- AWE integration (`design/awe-integration.md`) — background on approval-workflow engine that `awe_meta_data/` seeds.
- Partner APIs (`design/partner-apis.md`) — explains consent scope and clamping behaviour.
- Score computation framework (`design/score-computation-framework.md`) — describes `G2PScoreComputeInterface` that `score_compute/` implements.
- Ingestion pipeline (`design/ingestion-pipeline.md`) — describes enrichers that `ingestion_pipeline/` provides.
- Country data & seeding (`deployment-and-extension/country-data-and-seeding.md`) — explains how country packs can override `_defaults` code lists from Master Data.
- OpenG2P packaging repository — referenced as where CI workflow logic lives (`openg2p/packaging`); extension `.github/workflows/` are ~40-line thin wrappers.

## Notes for synthesis

- The module-alias contract (package must not self-alias, but factories must import the alias) is explicitly described as "looking contradictory" and is a common source of confusion. The entity page for the Registry extension system should call this out prominently.
- The silent-failure modes (consent scope keys, section mnemonic routing, domain translation file ignored) are high-value synthesis targets — they represent unintuitive behaviour not derivable from reading the code alone.
- The sample-data loader crash-loop failure mode (hard-fail when `LOAD_SAMPLE_DATA=true` and no variant loader present) is a deployment gotcha worth surfacing in any operator-facing entity or playbook page.
- The mixin column pattern (declare once, compose into three tables) is an architectural invariant the synthesis pass should carry into any entity page describing the registry data model layer.
- The source cross-references several concept pages that may or may not yet exist as wiki pages; the cross-repo synthesis pass should check for `extensions-contract`, `base-models`, and `register-metadata` entity/concept pages.
