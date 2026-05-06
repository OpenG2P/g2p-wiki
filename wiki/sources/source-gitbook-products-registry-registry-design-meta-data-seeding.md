---
title: Meta Data Seeding — Registry Design
type: source
slug: source-gitbook-products-registry-registry-design-meta-data-seeding
sources:
  - gitbook/products/registry/registry/design/meta-data-seeding.md
related:
  - entity-farmer-registry
tags:
  - registry
  - seeding
  - deployment
  - helm
  - docker
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: 260223e7224324db6cab582a2ce4342cc5a579dc145f756512e690f7ec455b30
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/design/meta-data-seeding
---
## Origin

GitBook page at `gitbook/products/registry/registry/design/meta-data-seeding.md`, part of the OpenG2P Registry product documentation.

## Summary

Every OpenG2P Registry deployment requires meta data to be loaded into the database before it is operational. This meta data — register definitions, UI layouts, lookup attributes, data-model definitions, verifiable-credential configs, and message templates — lives in the `openg2p-registry-gen2-extensions` repository, organised per registry variant (farmer, family, etc.). A lightweight Docker image is built from these scripts and executed as a Helm post-install/post-upgrade Job that runs after application pods are healthy. Configuration data in the `configurations/` folder is mandatory; sample data in `sample_data/` is optional and disabled by default via the `LOAD_SAMPLE_DATA` environment variable. Updating meta data requires only publishing a new seed image, with no Helm chart rebuild needed.

## Key claims

- Meta data seeding must run after application pods have started and created database tables; without it the registry has no register definitions, no intake forms, and no lookup values.
- Two categories of seed data exist: mandatory `configurations/` (register definitions, UI layouts, lookup data, VC configs, message templates) and optional `sample_data/` (demo registrants, households, land records).
- SQL scripts reside in `openg2p-registry-gen2-extensions`, with each variant owning a dedicated extension folder (`openg2p-registry-farmer-extension`, `openg2p-registry-family-extension`).
- The seed Docker image is based on `postgres:16-alpine` and contains only SQL scripts plus an entrypoint shell script.
- Image naming follows the pattern `openg2p/openg2p-<variant>-registry-db-seed:<branch>`; the `main`/`master` branch maps to the `develop` tag.
- The entrypoint executes all `.sql` files under `/seed/configurations/` in alphabetical order; it additionally processes `/seed/sample_data/` when `LOAD_SAMPLE_DATA=true`.
- `ON_ERROR_STOP=0` is used so individual statement failures (e.g. duplicate key on re-run) do not abort the entire seed process.
- The Registry Helm Chart 4.x integrates the seed image as a post-install/post-upgrade hook Job, controlled by `dbSeed.enabled`, `dbSeed.loadSampleData`, and `dbSeed.image.*` values.
- The CI workflow (`.github/workflows/docker-build-db-seed.yml`) builds all variant images in parallel via a matrix strategy on any push that changes SQL scripts, the Dockerfile, or the entrypoint.
- The first published version of the farmer seed image is `1.0.2`, dated 19 Apr 2026.

## Terminology introduced

- **Meta data seeding** — the process of loading mandatory configuration data (and optionally sample data) into the registry database after deployment.
- **configurations/** — the folder within each variant extension containing mandatory seed SQL scripts.
- **sample_data/** — the folder within each variant extension containing optional demo/training SQL scripts.
- **LOAD_SAMPLE_DATA** — environment variable that, when set to `true`, causes the entrypoint to also execute sample-data scripts.
- **db-seed image** — the lightweight `postgres:16-alpine`-based Docker image that packages the SQL scripts for a given registry variant.
- **post-install / post-upgrade hook Job** — a Helm hook that executes the seed container after the main application pods are healthy.

## Cross-references

- `openg2p-registry-gen2-extensions` repository — source of all seed SQL scripts.
- Registry Helm Chart 4.x — integrates the seed image as a hook Job via `dbSeed.*` values.
- Farmer Registry variant — has its own extension folder and `openg2p/openg2p-farmer-registry-db-seed` image.
- Family Registry variant — has its own extension folder and `openg2p/openg2p-family-registry-db-seed` image.

## Notes for synthesis

- The document references a specific registry variant structure (`farmer`, `family`) but implies new variants can be added by creating a new extension folder; the exact convention for naming new variants is not stated beyond "follow the same structure."
- `ON_ERROR_STOP=0` means idempotent re-runs are intentionally tolerated but also means silent failures are possible; synthesis passes for deployment guidance should flag this trade-off.
- The document references `../deployment/helm-chart-4.x.md` for Helm chart details but does not reproduce them here; the entity page for the Helm chart should be the authoritative source for full `dbSeed.*` value documentation.
