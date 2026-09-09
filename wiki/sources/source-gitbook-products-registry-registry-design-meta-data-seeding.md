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
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: ba397d583896616844bd903047afa39fed5b42ed9e32d380746c48ad1deb832f
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/design/meta-data-seeding
---
## Origin

GitBook page at `gitbook/products/registry/registry/design/meta-data-seeding.md`, part of the OpenG2P Registry design documentation.

## Summary

Every OpenG2P Registry deployment requires meta data to be loaded into the database before the registry is operational. This meta data — including register definitions, UI layouts, lookup attributes, data-model definitions, verifiable-credential configurations, and message templates — lives in each registry variant's own extension package (e.g. `farmer-extension`, `nsr-extension`) split into mandatory `configurations/` and optional `sample_data/` folders. A lightweight Docker image (based on `postgres:16-alpine`) is built automatically from the extensions repository and contains only the SQL scripts and an entrypoint that executes them in alphabetical order. The image is integrated into the Registry Helm chart as a post-install/post-upgrade hook Job, ensuring seeding runs only after application pods are healthy and database tables exist. Updating meta data requires only publishing a new seed image — no Helm chart rebuild is needed.

## Key claims

- Meta data seeding runs **after** application pods start and create database tables; without it the registry is non-functional (no registers, no intake forms, no lookup values).
- The `configurations/` folder is mandatory; `sample_data/` is optional and disabled by default in Helm (`loadSampleData: false`).
- SQL scripts live inside each variant's own repository under its extension package, not in a shared central repo.
- The seed Docker image is built on `postgres:16-alpine` and contains only SQL scripts plus an entrypoint shell script.
- The entrypoint executes `.sql` files under `configurations/` alphabetically; if `LOAD_SAMPLE_DATA=true`, also executes files under `sample_data/`.
- The entrypoint uses `ON_ERROR_STOP=0` so duplicate-key errors on re-runs do not abort the entire process, making it safe to re-run.
- CI (`.github/workflows/docker-build-db-seed.yml`) builds all variant images in parallel via a matrix strategy on any push that touches SQL scripts, the Dockerfile, or the entrypoint.
- Image tag matches the Git branch name; `main`/`master` maps to the `develop` tag.
- The Helm chart `dbSeed.image.repository` can be overridden to switch variants; no chart rebuild is required.
- First released version of the seeder image (`openg2p/openg2p-farmer-registry-db-seed:1.0.2`) was published 19 Apr 2026.

## Terminology introduced

- **Meta data seeding** — the process of loading mandatory configuration SQL scripts (and optionally sample data) into a registry database after initial deployment.
- **configurations/** — the mandatory subfolder within an extension package containing register definitions, UI layouts, lookup data, VC configs, and message templates.
- **sample_data/** — the optional subfolder containing demo registrants and records, intended for testing and training only.
- **db-seed image** — the lightweight Docker image (`postgres:16-alpine`-based) that packages SQL scripts and the entrypoint for running the seed process.
- **post-install / post-upgrade hook Job** — the Helm hook mechanism used to run the seed image only after all application pods are healthy.
- **LOAD_SAMPLE_DATA** — environment variable controlling whether sample data scripts are executed during seeding.

## Cross-references

- Farmer Registry (`farmer-registry` repo, `farmer-extension` package)
- National Social Registry (`national-social-registry` repo, `nsr-extension` package)
- Family Registry (`openg2p-registry-family-extension`)
- Registry Helm Chart 4.x (controls `dbSeed.*` values)
- GitHub Actions CI workflow `.github/workflows/docker-build-db-seed.yml`

## Notes for synthesis

- The source references `../_archive/deployment/helm-chart-4.x.md`, indicating the Helm chart 4.x documentation is in the archive; synthesis passes should note that the current chart version may differ.
- The `ON_ERROR_STOP=0` behaviour is a deliberate idempotency choice — it silently swallows errors on re-runs, which could mask genuine failures. Worth flagging as an operational risk in any entity or playbook page covering registry deployment.
- The image naming convention (`openg2p/openg2p-<variant>-registry-db-seed`) and the branch-to-tag mapping (`main`/`master` → `develop`) are non-obvious and should be surfaced in any deployment playbook.
- The source covers Farmer and Family variants explicitly; other variants (NSR, etc.) are implied by the pattern but not enumerated with image names.
