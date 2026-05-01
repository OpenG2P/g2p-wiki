---
title: Meta Data Seeding
type: source
slug: source-gitbook-products-registry-registry-design-meta-data-seeding
sources:
  - gitbook/products/registry/registry/design/meta-data-seeding.md
related: []
tags:
  - registry
  - deployment
  - seeding
  - helm
  - docker
  - configuration
created: 2026-05-01T00:00:00.000Z
updated: 2026-05-01T00:00:00.000Z
confidence: high
source_hash: 260223e7224324db6cab582a2ce4342cc5a579dc145f756512e690f7ec455b30
---
## Origin

GitBook page at `gitbook/products/registry/registry/design/meta-data-seeding.md`, part of the OpenG2P Registry design documentation.

## Summary

Every OpenG2P Registry deployment requires meta data to be loaded into the database before the registry becomes operational. This meta data includes register definitions, UI layouts, lookup attributes, data-model definitions, verifiable-credential configurations, and message templates. The SQL scripts are hosted in the `openg2p-registry-gen2-extensions` repository, organised by registry variant (e.g., farmer, family), and split into mandatory `configurations/` and optional `sample_data/` folders. A lightweight Docker image is built from these scripts and executed as a Helm post-install/post-upgrade hook Job, running after application pods are healthy to ensure database tables already exist. The `LOAD_SAMPLE_DATA` environment variable controls whether demo data is also loaded; it defaults to false and should remain false in production.

## Key claims

- Meta data seeding runs after application pods start and database tables are created; without it the registry is non-functional.
- Configuration meta data (`configurations/` folder) is mandatory; sample data (`sample_data/` folder) is optional and disabled by default.
- SQL scripts live in `openg2p-registry-gen2-extensions`, with one extension folder per variant (farmer, family, etc.), each following an identical sub-folder structure.
- The seed Docker image is based on `postgres:16-alpine` and contains only the SQL scripts and an entrypoint shell script.
- The entrypoint executes all `.sql` files under `/seed/configurations/` in alphabetical order, and optionally `/seed/sample_data/` when `LOAD_SAMPLE_DATA=true`.
- `ON_ERROR_STOP=0` is used so that duplicate-key errors on re-runs do not abort the full seed process.
- Image tags match Git branch names; `main`/`master` maps to the `develop` tag.
- The CI workflow (`.github/workflows/docker-build-db-seed.yml`) builds all variant images in parallel via a matrix strategy on any push touching SQL scripts, the Dockerfile, or the entrypoint.
- The Registry Helm Chart 4.x runs the seed image as a post-install/post-upgrade hook Job, configurable via a `dbSeed` stanza.
- Updating meta data only requires publishing a new seed image; no Helm chart rebuild is needed.
- The farmer seed image `openg2p/openg2p-farmer-registry-db-seed` version `1.0.2` (tagged 19 Apr 2026) is noted as the initial version.

## Terminology introduced

- **Meta data seeding** — the process of loading mandatory configuration and optional sample SQL data into a registry database after deployment.
- **configurations/** — the mandatory folder within an extension containing register definitions, UI layouts, lookup data, VC configs, and message templates.
- **sample_data/** — the optional folder containing demo registrants and records for testing/training; must not be loaded in production by default.
- **LOAD_SAMPLE_DATA** — environment variable set to `true` to enable loading of sample data during seeding.
- **openg2p-registry-gen2-extensions** — the repository housing all variant-specific SQL seed scripts.
- **db-seed image** — the lightweight Docker image (based on `postgres:16-alpine`) that packages the SQL scripts for a given variant.
- **post-install / post-upgrade hook Job** — Helm hook mechanism used to run the seed container after the main application is healthy.

## Cross-references

- openg2p-registry-gen2-extensions repository (GitHub)
- Registry Helm Chart 4.x (referenced as `../deployment/helm-chart-4.x.md`)
- Farmer registry variant extension (`openg2p-registry-farmer-extension`)
- Family registry variant extension (`openg2p-registry-family-extension`)

## Notes for synthesis

- The source states `ON_ERROR_STOP=0` makes re-runs safe for duplicate keys, but does not discuss how to verify that a seed completed correctly — a gap worth flagging in any deployment playbook.
- No mention of idempotency guarantees beyond the `ON_ERROR_STOP=0` behaviour; synthesis passes covering deployment should note this limitation.
- The versions table lists only the farmer seed image; no family image version is recorded in this document.
