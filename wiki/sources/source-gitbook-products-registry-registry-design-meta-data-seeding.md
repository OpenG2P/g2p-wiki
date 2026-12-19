---
title: Meta Data Seeding — Registry Design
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
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: efd33899a5ad27321732b0a13be0805fa762425ecc8ba880d80a51d561ba7ac5
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/design/meta-data-seeding
---
## Origin

GitBook page at `products/registry/registry/design/meta-data-seeding.md` in the OpenG2P documentation repository.

## Summary

Every OpenG2P Registry deployment requires a set of meta data — register definitions, UI layouts, data-model definitions, verifiable-credential configurations, and message templates — to be seeded into its database before it can be used. Seeding runs as a Kubernetes post-install/post-upgrade hook Job (`db-seed`) after the application pods have started and created the tables. Two categories of data are seeded: mandatory configuration (SQL from the registry's extension package, Jinja templates, AWE callback secret) which applies on every install and upgrade, and optional sample data (sample records, approval policies, demo staff users, photos) which is off by default and must never be enabled in production. Datasets and geography are not seeded here — they are read live from Master Data loaded via the country pack. The platform publishes a base Docker image (`openg2p/openg2p-registry-db-seed`) containing shared seeding machinery; each registry builds its own image `FROM` it and packages its own SQL and loaders.

## Key claims

- Seeding is mandatory for a usable registry; without it the registry has empty tables and no registers.
- Two switches control seeding: `dbSeed.enabled` (configuration, must stay on in production) and `dbSeed.loadSampleData` (sample records/policies/users, off by default and off in production).
- A third switch `dbSeed.loadImages` controls sample photos and requires `loadSampleData` to be enabled.
- Configuration SQL, Jinja templates, and the AWE callback secret template live in the registry's own extension package (e.g., `farmer-extension/src/.../meta_data/`, `awe_meta_data/`, `templates/`).
- Sample data loaders and seed files live in `docker/db-seed/` of the registry repository.
- The base image applies SQL with `ON_ERROR_STOP=0`, so a single failed statement does not abort the entire seed; all SQL statements must therefore be idempotent.
- Datasets and geography come from Master Data (country pack), not from the db-seed Job.
- Changing seed content only requires publishing a new Docker image from the registry repository — no chart rebuild is needed.
- The Farmer Registry's db-seed image is tagged `1.0.2` (released 19 Apr 2026) as the initial version.

## Terminology introduced

- **meta data** — the configuration records (registers, screens, form-to-policy bindings, templates) that must exist in the database before the registry is usable; distinct from beneficiary/sample data.
- **db-seed Job** — the Kubernetes post-install/post-upgrade hook Job that applies meta data to the registry database.
- **Load Sample Data** (`dbSeed.loadSampleData`) — Helm value that enables seeding of sample records, sample approval policies, and demo staff users; off by default.
- **Load Sample Images** (`dbSeed.loadImages`) — Helm value that additionally seeds sample photos; requires `loadSampleData`.
- **Enable DB Seed** (`dbSeed.enabled`) — Helm value that enables the db-seed Job; must remain on in production.
- **awe_meta_data** — subdirectory in the extension package holding sample approval-policy SQL and the AWE callback-secret template.
- **openg2p-registry-db-seed** — the platform's base Docker image providing the seeding entrypoint, ordering logic, Master Data client, template upload, and demo-user creation machinery.

## Cross-references

- OpenG2P Registry (the product being seeded)
- Farmer Registry (`farmer-registry` / `farmer-extension`) — used as the concrete example throughout
- Master Data — provides datasets and geography; not seeded by db-seed
- Country pack — the source of country-specific datasets loaded into Master Data
- AWE (Approval Workflow Engine) — policies and callback secret are part of the seeded configuration
- OpenG2P platform Helm chart (`openg2p-registry`) — hosts the db-seed hook Job
- GitBook page "Country data & seeding" — covers dataset seeding, geography loading, and the full switch matrix
- GitBook page "Contracts that fail silently" — covers the idempotency requirement for seed SQL

## Notes for synthesis

- The description of `ON_ERROR_STOP=0` combined with the idempotency requirement is a notable operational constraint: seed SQL failures are silent unless operators actively check Job logs. This is worth surfacing in an entity page on the Registry deployment shape.
- The source cross-references "Country data & seeding" for the full switch matrix and seeding order; that page should be ingested to complete the picture of what runs and in what sequence.
- The table of Docker image versions contains only one entry (`1.0.2`, Farmer Registry, 19 Apr 2026); it is unclear whether other registry variants (Individual, Group) have equivalent entries — this is a potential gap.
- The Helm key path differs slightly depending on context: top-level `dbSeed.*` vs `registry.dbSeed.*` in the registry's own chart — synthesis should note this ambiguity when documenting deployment configuration.
