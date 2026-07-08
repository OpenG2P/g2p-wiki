---
title: Meta Data Seeding — Registry Design
type: source
slug: source-gitbook-products-registry-registry-design-meta-data-seeding
sources:
  - gitbook/products/registry/registry/design/meta-data-seeding.md
related:
  - entity-farmer-registry
  - entity-openg2p-deployment
tags:
  - registry
  - deployment
  - seeding
  - helm
  - docker
  - configuration
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 260223e7224324db6cab582a2ce4342cc5a579dc145f756512e690f7ec455b30
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/design/meta-data-seeding
---
## Origin

GitBook page at `gitbook/products/registry/registry/design/meta-data-seeding.md`, part of the Registry design documentation under the OpenG2P Registry product.

## Summary

Every OpenG2P Registry deployment requires a meta data seeding step that runs after application pods start and database tables are created. The seed data is split into mandatory configuration scripts (register definitions, UI layouts, lookup attributes, data-model definitions, VC configurations, message templates) and optional sample data for testing. SQL scripts live in the `openg2p-registry-gen2-extensions` repository, organised per registry variant (farmer, family, etc.) in separate extension folders. A lightweight Docker image built from the extensions repo is executed as a Helm post-install/post-upgrade hook Job, with a flag (`LOAD_SAMPLE_DATA`) to control whether sample data is included. Without the configuration seed, a deployed registry has an empty schema and is non-functional.

## Key claims

- Meta data seeding is a mandatory post-deployment step; the registry will not function without the `configurations/` seed scripts.
- Seed scripts are stored in `openg2p-registry-gen2-extensions`, one extension sub-folder per variant (e.g. `openg2p-registry-farmer-extension`, `openg2p-registry-family-extension`).
- The `configurations/` folder contains: data-models, lookup-data, register-metadata, registry-configurations, registry-inbound-message-rules, and registry-outbound-messages-templates.
- Sample data (`sample_data/`) is optional and disabled by default; it should typically be skipped in production.
- The seed Docker image is based on `postgres:16-alpine` and contains only SQL scripts and an entrypoint shell script.
- Image naming convention: `openg2p/openg2p-<variant>-registry-db-seed:<branch>`, where the branch tag maps `main`/`master` → `develop`.
- The CI workflow (`.github/workflows/docker-build-db-seed.yml`) builds all variant images in parallel using a matrix strategy, triggered on changes to SQL scripts, Dockerfile, or the entrypoint.
- The entrypoint executes `.sql` files under `/seed/configurations/` in alphabetical order; sample data scripts run only when `LOAD_SAMPLE_DATA=true`.
- `ON_ERROR_STOP=0` is used so individual statement failures (e.g. duplicate key on re-run) do not abort the entire seed.
- The Registry Helm Chart 4.x runs the seed image as a post-install/post-upgrade hook Job, controlled by `dbSeed.enabled`, `dbSeed.loadSampleData`, and `dbSeed.image.*` values.
- Updating meta data only requires publishing a new seed image; no Helm chart rebuild is needed.
- Initial version of the farmer registry seed image (`1.0.2`) was released 19 Apr 2026.

## Terminology introduced

- **Meta data seeding** — the post-deployment process of loading configuration and optional demo data into the registry database via SQL scripts.
- **configurations/** — the mandatory seed folder containing register definitions, UI layouts, lookup data, VC configs, and message templates.
- **sample_data/** — the optional seed folder containing demo registrants and records for testing/training.
- **Registry variant** — a domain-specific instantiation of the registry (e.g. farmer registry, family registry), each with its own extension folder and seed image.
- **db-seed image** — the lightweight Docker image (based on `postgres:16-alpine`) that packages and executes the seed SQL scripts.
- **post-install / post-upgrade hook Job** — a Helm lifecycle hook that runs the seed image after application pods are healthy.
- **LOAD_SAMPLE_DATA** — environment variable that controls whether sample data scripts are executed during seeding.

## Cross-references

- openg2p-registry-gen2-extensions repository (GitHub: OpenG2P/openg2p-registry-gen2-extensions)
- Registry Helm Chart 4.x (referenced as the deployment mechanism for the hook Job)
- Farmer Registry variant (`openg2p-registry-farmer-extension`)
- Family Registry variant (`openg2p-registry-family-extension`)
- Registry Gen2 core API services (create the database tables that seeding populates)

## Notes for synthesis

- The seeding design tightly couples the registry variant to a dedicated Docker image; synthesis of the entity pages for each variant should note this image as a deployment dependency.
- The `ON_ERROR_STOP=0` choice is intentional for idempotency on re-runs but means silent failures are possible — worth flagging in any deployment/operations entity page.
- The source does not describe how lookup-data or data-model definitions are structured inside the SQL files; the extensions repo itself is the authoritative source for that detail.
- No mention of rollback or migration versioning — seeding appears to be append/idempotent only, not reversible; this gap may be worth tracking.
