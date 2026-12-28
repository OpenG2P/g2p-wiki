---
title: 'Registry Developer Zone — Building a Registry: Concepts Overview'
type: source
slug: >-
  source-gitbook-products-registry-registry-developer-zone-building-a-registry-concepts-readme
sources:
  - >-
    gitbook/products/registry/registry/developer-zone/building-a-registry/concepts/README.md
related: []
tags:
  - registry
  - developer
  - concepts
  - orm
  - metadata
  - extensions
  - database
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: high
source_hash: 3a16d7ae0bd2f7c737a0717ae5938514d3870cf930b6cd095f86dbe33dfacf49
source_urls:
  - >-
    https://docs.openg2p.org/products/registry/registry/developer-zone/building-a-registry/concepts
---
## Origin

GitBook documentation page at `gitbook/products/registry/registry/developer-zone/building-a-registry/concepts/README.md` — the conceptual overview for the "Building a Registry" developer guide within the OpenG2P Registry product.

## Summary

This page introduces the vocabulary and architectural building blocks a developer must understand before creating a registry extension. It describes the three-repository model (`registry-platform`, `openg2p-packaging`, and a domain-specific `<domain>-registry`), where platform code is consumed but never forked. It enumerates the SQLAlchemy ORM mixins and mirroring Pydantic schemas that form every register's data layer, explains that register metadata (seed SQL) is what makes a registry functional on screen — not migrations alone — and distinguishes four kinds of database script with different run-times and idempotency rules. It concludes with the extension contract mechanism: the platform imports domain code under the aliased module name `openg2p_registry_extensions`, not the package's own name, resolved at container startup via `REGISTRY_EXTENSION_MODULE`.

## Key claims

- The boundary between `registry-platform` (runnable images and Helm chart), `openg2p-packaging` (shared CI), and `<domain>-registry` (four thin images + values overlay) is described as "the whole design"; platform code must never be forked or copied.
- The reference starting point for a new registry extension is the Farmer Registry `develop` branch; the platform's own `reference-extension` is not suitable as a template.
- Every register requires **three** tables: a live record table, a history twin, and an intake-form twin — all carrying identical domain columns via a shared mixin. A column added to only the live table causes approval to fail when copying to history.
- Base ORM mixins live in `openg2p_registry_core.models`: `G2PRegister`, `G2PPerson`, `G2PGeo`, `G2PGeoShape`, `G2PTable`, `G2PProgramRegister`, `G2PActivity`.
- Base Pydantic schemas in `openg2p_registry_core.schemas` mirror the ORM one-for-one; field names must match ORM column names exactly, or the UI will display but never save a field.
- Register metadata (seed SQL in `meta_data/`) defines screens, labels, dropdowns, and approval rules; a registry installed with migrations but no metadata has tables but no screens.
- Metadata changes (labels, dropdowns, approval rules) require no platform release; a new field requires a column in the extension and new images.
- Migrations only create missing tables; they never add columns to existing tables.
- Every `INSERT` in `meta_data/` must include an `ON CONFLICT` clause; absence causes silent partial failure — the seed Job exits `0` and upgrades appear successful without the changes taking effect.
- `awe_meta_data/` targets a shared AWE database across all registries; `ON CONFLICT DO NOTHING` (untargeted) is required because a targeted `("id")` clause leaves natural-key clashes unguarded and can abort entire policy statements.
- The platform imports the domain model under the fixed alias `openg2p_registry_extensions`; the actual package installs under its own name and is aliased into `sys.modules` before any platform import runs, controlled by the `REGISTRY_EXTENSION_MODULE` environment variable.

## Terminology introduced

- **Register** — a single data table (or trio of tables) within a registry, as distinguished from the registry itself.
- **Sub-register** — a register scoped within another register.
- **Registry extension** — the domain-specific Python package and container images that extend the platform for one registry deployment.
- **`REGISTRY_EXTENSION_MODULE`** — the environment variable used to alias a domain package into the fixed `openg2p_registry_extensions` name at container startup.
- **`openg2p_registry_extensions`** — the fixed module name under which the platform always imports the active domain extension.
- **db-seed Job** — the Kubernetes Job that runs seed SQL (`meta_data/` and `awe_meta_data/`) on every install and upgrade.
- **AWE (Approval Workflow Engine)** — a shared service deployed once per environment, with its own database that all registries in the environment share.
- **Activity register** — a distinct register type that works differently from the standard register pattern; documented separately.
- **`loadSampleData`** — a Helm flag that controls whether sample data and AWE sample policies are loaded by the db-seed Job.

## Cross-references

- Registry Platform (`registry-platform` repository)
- OpenG2P Packaging (`openg2p-packaging` repository)
- Farmer Registry (reference extension, `develop` branch)
- Registry vs Register concept page
- Base Models page
- Register Metadata page
- Registry Configuration page
- Registry Extensions / Extensions Contract page
- Contracts that fail silently page
- Activity Register design page
- Phase 1 — Build your registry guide
- Anatomy of an extension guide

## Notes for synthesis

- The three-table pattern (live / history / intake-form) is a non-obvious constraint with real failure consequences; entity pages for the registry platform should surface this as a key design rule rather than an implementation detail.
- The silent-failure behaviour of seed SQL missing `ON CONFLICT` (Job exits `0` while changes are lost) is a critical operational hazard that belongs in any playbook or operator guide for registry deployment.
- The AWE shared-database constraint and the untargeted `ON CONFLICT DO NOTHING` rule are subtle enough to warrant their own note in a comparison or concept page covering multi-registry environments.
- The module-aliasing mechanism for extensions (`sys.modules` injection before platform imports) is worth capturing in an entity or concept page — it is not obvious from code alone and has implications for testing and local development.
- The claim that "migrations never add columns to existing tables" should be cross-checked against migration file behaviour in `registry-platform` raw sources; if accurate it is a significant constraint.

## Links in the source

- [registry-platform](https://github.com/OpenG2P/registry-platform)
- [openg2p-packaging](https://github.com/OpenG2P/openg2p-packaging)
- [Farmer Registry, develop branch](https://github.com/OpenG2P/farmer-registry/tree/develop)
