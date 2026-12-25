---
title: Meta Data Seeding
type: source
slug: source-gitbook-products-registry-registry-design-meta-data-seeding
sources:
  - gitbook/products/registry/registry/design/meta-data-seeding.md
related: []
tags:
  - registry
  - seeding
  - deployment
  - helm
  - docker
  - configuration
created: 2026-12-25T00:00:00.000Z
updated: 2026-12-25T00:00:00.000Z
confidence: high
source_hash: f50b7a25dbbb45d04971d31e1a86d1fdbf4ef1366449f41f586acd1f5f1316e0
source_urls:
  - 'https://docs.openg2p.org/products/registry/registry/design/meta-data-seeding'
---
## Origin

GitBook documentation page under `products/registry/registry/design/meta-data-seeding.md` in the OpenG2P documentation repository.

## Summary

Every OpenG2P Registry deployment requires a set of meta data — register definitions, UI layouts, data-model definitions, verifiable-credential configurations, and message templates — to be seeded into the database before the registry is usable. Seeding is performed by a Kubernetes `db-seed` Job that runs after application pods have started and created the tables. Meta data content is bundled directly into a Docker image (`openg2p/openg2p-<variant>-registry-db-seed`) built per registry variant, and applied via the platform Helm chart as a post-install/post-upgrade hook. Configuration seeding is mandatory and always enabled; sample data seeding is optional (off by default) and must never be enabled in production.

## Key claims

- Two categories of seeded content exist: **configuration** (registers, screens, form-to-policy bindings, Jinja templates, AWE callback secret) and **sample data** (approval policies, demo staff users, sample records, sample photos).
- Configuration is applied on every install and upgrade; sample data is only loaded when `dbSeed.loadSampleData` is `true`.
- Datasets and geography are NOT seeded by the db-seed job; they are loaded live from Master Data using the country pack.
- SQL is sourced from each registry variant's extension package (e.g., `farmer-extension/src/openg2p_registry_farmer_extension/meta_data/`, `awe_meta_data/`, `templates/`).
- The base image `openg2p/openg2p-registry-db-seed` provides the entrypoint, ordering logic, and shared machinery; each registry variant builds `FROM` it and copies in variant-specific content.
- The entrypoint uses `ON_ERROR_STOP=0`, so a failed SQL statement does not abort the entire seed run; therefore all seed statements must be idempotent.
- The Helm chart key `dbSeed.enabled` controls configuration seeding (must stay `true` in production); `dbSeed.loadSampleData` controls sample records; `dbSeed.loadImages` controls sample photos.
- The seed image for Farmer Registry is `openg2p/openg2p-farmer-registry-db-seed`, tag `1.0.2`, dated 19 Apr 2026.
- Changing seed content only requires a new Docker image rebuild, not a Helm chart rebuild.

## Terminology introduced

- **meta data** — the configuration and optional sample data seeded into a registry database before first use (register definitions, UI layouts, data models, VC configs, templates).
- **db-seed Job** — the Kubernetes Job that applies meta data to the registry database post-deployment.
- **dbSeed.loadSampleData** — Helm value flag controlling whether sample records, demo staff users, and sample approval policies are loaded.
- **dbSeed.loadImages** — Helm value flag controlling whether sample photos are loaded (requires `loadSampleData` to also be true).
- **Enable DB Seed / dbSeed.enabled** — Helm value flag controlling whether configuration seeding runs; must remain `true` in production.
- **ON_ERROR_STOP=0** — psql flag used by the seed entrypoint allowing the seed to continue past individual SQL failures.
- **idempotent seed statements** — a contract required of all seed SQL so re-running on upgrade does not corrupt data.

## Cross-references

- Farmer Registry (`openg2p/farmer-registry` repository)
- OpenG2P Registry platform Helm chart (`openg2p-registry`)
- Master Data service (provides datasets and geography; not seeded by db-seed)
- Country pack (source of geography/dataset content loaded by Master Data)
- AWE (Approval Workflow Engine) — callback secret is part of the seeded configuration
- GitBook pages referenced: `deployment/country-data-and-seeding.md`, `developer-zone/building-a-registry/contracts-that-fail-silently.md`

## Notes for synthesis

- The relationship between `dbSeed.enabled` (top-level chart) and `registry.dbSeed.*` (registry's own chart) is mentioned but not fully disambiguated — it is unclear whether `registry.dbSeed` nests under the platform chart or is specific to a standalone registry chart deployment.
- The document describes the Farmer Registry as the exemplar; it is implied other registry variants follow the same pattern but this is not explicitly confirmed for all variants.
- The step ordering for what runs and in what order is deferred to `deployment/country-data-and-seeding.md` — that page should be ingested to complete the full seeding lifecycle picture.
- The `contracts-that-fail-silently.md` page is cross-referenced as the source for idempotency contract details; it should also be ingested.

## Links in the source

- [awe_meta_data/40_callback_secret.sql.tpl](https://github.com/OpenG2P/farmer-registry/blob/develop/farmer-extension/src/openg2p_registry_farmer_extension/awe_meta_data/40_callback_secret.sql.tpl)
- [docker/db-seed/load_sample_data.py](https://github.com/OpenG2P/farmer-registry/blob/develop/docker/db-seed/load_sample_data.py)
- [farmer-extension](https://github.com/OpenG2P/farmer-registry/tree/develop/farmer-extension)
