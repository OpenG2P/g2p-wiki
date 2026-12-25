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
  - developer-zone
  - extension
  - orm
  - metadata
  - database
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: e89567a143c09851da32950b212787414b10e27e92881ff284864ccb70e2bd6a
source_urls:
  - https://docs.openg2p.org/products/registry/registry/developer-zone/building-a-registry/concepts
---
## Origin

GitBook page at `products/registry/registry/developer-zone/building-a-registry/concepts/README.md` — the conceptual overview chapter for developers building a domain registry extension on the OpenG2P registry platform.

## Summary

This page is the vocabulary and orientation guide for the registry developer zone. It maps the three-repository model (platform, packaging, domain extension), explains the ORM mixin inheritance pattern, describes the metadata-driven design where seed SQL rather than code additions control what screens and registers exist, and enumerates the three distinct kinds of database SQL (migrations, seed SQL, AWE seed SQL) with their different run-time and idempotency rules. The page closes with the extensions contract — the fixed import name `openg2p_registry_extensions` that the platform resolves at startup via `REGISTRY_EXTENSION_MODULE` and `sys.modules` aliasing.

## Key claims

- Three repositories define the design boundary: `registry-platform` (runnable images and Helm chart, consumed not forked), `openg2p/packaging` (shared CI, included not copied), and the domain `<domain>-registry` (owned by the team).
- A domain registry holds one Python package, five ~10-line Dockerfiles, a values overlay, and a handful of tests — everything else is inherited from the platform.
- `registry-platform/reference-extension` is both the copy-start template and the fallback when `REGISTRY_EXTENSION_MODULE` is unset; it is a working registry in its own right.
- Six SQLAlchemy mixins in `openg2p_registry_core.models` cover all register shapes: `G2PRegister`, `G2PPerson`, `G2PGeo`, `G2PGeoShape`, `G2PTable`, `G2PProgramRegister`.
- Every register requires three parallel tables — live record, history twin, intake-form twin — all sharing the same domain columns via a plain mixin; a column missing from one of the three causes the approval flow to fail silently.
- Pydantic schema field names must exactly match ORM column names; a mismatch produces a field the UI can display but never save.
- The metadata (seed SQL in `meta_data/`) is what makes the registry functional: migrations create structure, metadata populates screens and registers — a registry with migrations but no metadata has tables and no screens.
- Adding a field to an existing register is a seed-SQL change, not a platform release.
- Every `INSERT` in `meta_data/` must have an `ON CONFLICT` clause because the db-seed job re-runs on each upgrade and the entrypoint uses `ON_ERROR_STOP=0`, meaning a duplicate-key error aborts the file silently while the job still exits 0.
- `awe_meta_data/` targets a shared AWE database; policy keys may collide across registries, so `ON CONFLICT DO NOTHING` on natural keys (not id columns) is required.
- The platform imports extensions under the fixed name `openg2p_registry_extensions`; the container entrypoint aliases the module named by `REGISTRY_EXTENSION_MODULE` into `sys.modules` before any platform import runs.

## Terminology introduced

- **register** — a single data table (and its history/intake twins) within a registry; the atomic unit of a registry's data model.
- **sub-register** — a child register within the same extension, keyed to a parent record.
- **registry extension** — the domain-specific Python package a team authors; loaded by the platform via `REGISTRY_EXTENSION_MODULE`.
- **reference extension** — the sample extension shipped inside `registry-platform` that serves as copy-start template and default fallback.
- **db-seed Job** — the Kubernetes job that applies `meta_data/` and `awe_meta_data/` SQL on every install and upgrade.
- **AWE (Approval Workflow Engine)** — a shared service with its own database; `awe_meta_data/` SQL targets this database.
- **`REGISTRY_EXTENSION_MODULE`** — environment variable naming the installed Python package to alias as `openg2p_registry_extensions` at startup.
- **Master Data** — the data source that populates dropdown options referenced from register metadata.
- **Migrations** — schema-creating SQL run at API container start, generated from ORM class definitions via `create_migrate()`.
- **Seed SQL** — content SQL in `meta_data/` applied by the db-seed job on every install/upgrade.

## Cross-references

- Registry Platform (`registry-platform` GitHub repository)
- OpenG2P Packaging (`openg2p/packaging` GitLab repository)
- Base Models page (`base-models.md`)
- Register Metadata pages (`registry-and-register-metadata/`)
- Registry Configuration pages (`registry-configuration/`)
- Registry Extensions contract (`registry-extensions/extensions-contract.md`)
- Contracts that fail silently page (`contracts-that-fail-silently.md`)
- Approval Workflow Engine (AWE)
- OpenG2P Social Registry / Social Protection Registry (as the platform being extended)

## Notes for synthesis

- The three-table pattern (live / history / intake-form) is a non-obvious invariant that causes silent failures if violated; this should be prominently surfaced in any entity page for the registry platform or registry extensions.
- The `ON_ERROR_STOP=0` behaviour in the db-seed job is a known footgun — a failed seed looks like success. This is worth flagging in any playbook or concept page about registry deployment or upgrades.
- The AWE shared-database collision risk for `awe_meta_data/` policy keys is a cross-registry operational hazard not obvious from any single registry's codebase.
- The aliasing mechanism (`sys.modules`) for `openg2p_registry_extensions` is the key extensibility seam; understanding it is prerequisite to understanding why the reference extension exists and how `REGISTRY_EXTENSION_MODULE` works.

## Links in the source

- [registry-platform](https://github.com/OpenG2P/registry-platform)
