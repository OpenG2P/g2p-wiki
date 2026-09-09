---
title: Registry Developer Concepts Overview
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
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: 07a3072383c4fe267f316935aaad1a2c258828dadc7497cb2d38d671c0e7a48d
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/developer-zone/building-a-registry/concepts
---
## Origin

GitBook page at `gitbook/products/registry/registry/developer-zone/building-a-registry/concepts/README.md` — the conceptual orientation for developers building a registry extension on the OpenG2P registry platform.

## Summary

This page is the vocabulary layer for the OpenG2P registry developer zone. It explains the three-repository model that separates the runnable platform (`registry-platform`), shared CI (`openg2p/packaging`), and the domain-specific extension repository that implementers own. It describes how every registry table is composed from abstract SQLAlchemy mixins inherited from `openg2p_registry_core.models`, and how those ORM shapes are mirrored one-for-one in Pydantic schemas from `openg2p_registry_core.schemas`. The source also distinguishes three kinds of database SQL (migrations, seed SQL, AWE seed SQL) with different idempotency rules, and explains the extension-loading contract: the platform imports all extensions under the fixed alias `openg2p_registry_extensions`, with the actual module named by the `REGISTRY_EXTENSION_MODULE` environment variable.

## Key claims

- Three repositories define the boundary of the model: `registry-platform` (consumed, never forked), `openg2p/packaging` (included, never copied), and `<domain>-registry` (owned by the implementer).
- A domain repository holds one Python package, five ~10-line Dockerfiles, a values overlay over the platform chart, and a handful of tests; everything else is inherited.
- `registry-platform/reference-extension` is the canonical reference — it is both the starting template and a working registry that runs when `REGISTRY_EXTENSION_MODULE` is unset.
- Every register requires three tables: a live record, a history twin, and an intake-form twin; all three must carry identical domain columns or approval will fail when copying records into history.
- Base ORM mixins are `G2PRegister`, `G2PPerson`, `G2PGeo`, `G2PGeoShape`, `G2PTable`, and `G2PProgramRegister`; all live in `openg2p_registry_core.models`.
- Pydantic schema base classes mirror the ORM exactly (`G2PRegisterBaseSchema`, `G2PPersonSchema`, `G2PGeoSchema`, `G2PRegisterHistorySchema`, `G2PIntakeFormSchemaBase`); field names must match ORM column names exactly.
- The metadata (seed SQL in `meta_data/`) is what makes a registry real — tables without metadata produce no screens.
- `meta_data/` seed SQL must be idempotent with `ON CONFLICT` clauses; missing clauses cause partial metadata application on upgrade because the db-seed entrypoint runs with `ON_ERROR_STOP=0` and exits `0` even when a file aborts mid-run.
- `awe_meta_data/` targets the shared AWE database (one per environment, serving all registries); `ON CONFLICT DO NOTHING` is required, and child-row inserts must guard on parent existence to avoid cross-registry key collisions.
- Migrations create structure only and never carry content; `dbSeed.enabled` stays `true` in production.
- The platform aliases the module named by `REGISTRY_EXTENSION_MODULE` into `sys.modules` as `openg2p_registry_extensions` before any platform import runs; this indirection allows the reference extension and a domain extension to coexist in one image.

## Terminology introduced

- **Register** — a single data table (live + history + intake-form triple) within a registry, not to be confused with the registry itself.
- **Sub-register** — a register nested under another.
- **Registry extension** — the Python package that a domain implementer provides; loaded by the platform under the alias `openg2p_registry_extensions`.
- **Reference extension** — the sample extension shipped in `registry-platform/reference-extension`; the default when `REGISTRY_EXTENSION_MODULE` is unset.
- **Seed SQL** — idempotent SQL in `meta_data/` that defines what a registry looks like (screens, dropdowns, approvals); distinct from migrations.
- **AWE seed SQL** — seed SQL in `awe_meta_data/` targeting the shared AWE database, with stricter idempotency requirements due to cross-registry key collision risk.
- **db-seed Job** — the Kubernetes Job that runs all seed SQL on every install and upgrade.
- **`REGISTRY_EXTENSION_MODULE`** — the environment variable that names the Python module to alias as the registry extension.

## Cross-references

- Registry platform (`registry-platform` GitHub repository)
- OpenG2P packaging repository (`gitlab.com/openg2p/packaging`)
- AWE (Approval Workflow Engine) — a shared deployment serving all registries in an environment
- OpenG2P staff portal (consumes Pydantic schemas for display and save)
- Partner API (serialises the same Pydantic schemas)
- Helm chart `openg2p-registry` (published by `registry-platform`)

## Notes for synthesis

- The three-table-per-register rule (live / history / intake-form) is a critical constraint that the entity page for the registry platform should surface prominently — it is easy to violate and silently breaks approval flows.
- The `ON_ERROR_STOP=0` + exit-0 behaviour of the db-seed entrypoint is a sharp edge: failed seed SQL is not surfaced as a job failure, making partial-upgrade metadata corruption possible. Worth flagging in any entity or playbook page covering upgrades.
- The source cross-links to `base-models.md`, `registry-and-register-metadata/README.md`, `registry-configuration/README.md`, `registry-extensions/README.md`, and `contracts-that-fail-silently.md` — each of these is a candidate for its own source page.
- The source explicitly states that copying platform code, templates, or CI into the domain repository is the "pre-1.0 model" — a useful historical anchor for understanding why the three-repo split exists.
