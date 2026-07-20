---
title: Meta Data Seeding — Registry Design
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
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: high
source_hash: 0eefda6485a61d893957015deacb2fbe21da61e2518ebb9d32e27008f415490d
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/design/meta-data-seeding
---
## Origin

GitBook page at `gitbook/products/registry/registry/design/meta-data-seeding.md`, part of the OpenG2P Registry design documentation.

## Summary

Every OpenG2P Registry deployment requires a meta data seeding step that runs after application pods are up and database tables have been created. The seed data lives in the `openg2p-registry-gen2-extensions` repository, organised per registry variant (farmer, family, etc.) into a mandatory `configurations/` folder and an optional `sample_data/` folder. A lightweight Docker image (based on `postgres:16-alpine`) is built automatically by CI for each variant and contains the SQL scripts plus an entrypoint that executes them. The image is integrated into the Registry Helm chart as a post-install / post-upgrade hook Job, controlled by the `dbSeed.enabled` and `dbSeed.loadSampleData` values. Updating meta data only requires publishing a new seed image — no Helm chart rebuild is needed.

## Key claims

- Meta data seeding is mandatory; without the `configurations/` seed, the registry has no register definitions, no intake forms, and no lookup values — it is unusable.
- The `sample_data/` seed is optional and disabled by default (`LOAD_SAMPLE_DATA` env var must be `true` to enable it).
- SQL scripts are stored per variant under `openg2p-registry-gen2-extensions/<variant>/src/<package>/configurations/` and `.../sample_data/`.
- The seed Docker image is based on `postgres:16-alpine` and is named `openg2p/openg2p-<variant>-registry-db-seed:<branch>` (e.g. `openg2p/openg2p-farmer-registry-db-seed:develop`).
- The CI workflow (`.github/workflows/docker-build-db-seed.yml`) builds all variant images in parallel on any change to SQL scripts, the Dockerfile, or the entrypoint; the image tag matches the Git branch name, with `main`/`master` mapping to `develop`.
- The entrypoint executes `.sql` files under `/seed/configurations/` in alphabetical order by full path, and optionally those under `/seed/sample_data/`.
- `ON_ERROR_STOP=0` is used so individual statement failures (e.g. duplicate keys on re-run) do not abort the full seed.
- The Helm chart runs the seed image as a post-install / post-upgrade hook Job; the Job waits for all application pods to be healthy before executing.
- The farmer variant seed image reached version `1.0.2` on 19 Apr 2026.

## Terminology introduced

- **Meta data seeding** — the process of loading register definitions, UI layouts, lookup data, VC configurations, and message templates into the registry database before first use.
- **configurations/** — the mandatory seed folder containing operational meta data (data-models, lookup-data, register-metadata, registry-configurations, inbound-message-rules, outbound-message-templates).
- **sample_data/** — the optional seed folder containing demo registrants, households, land records, etc.; skipped in production by default.
- **Registry variant** — a deployment-specific extension of the registry (e.g. farmer registry, family registry), each packaged as its own extension folder and seed image.
- **db-seed image** — the lightweight Docker image (postgres:16-alpine base) that carries the SQL seed scripts for a given variant.
- **post-install / post-upgrade hook Job** — the Kubernetes Job created by Helm to run the seed after the application is healthy.

## Cross-references

- openg2p-registry-gen2-extensions repository (GitHub: `OpenG2P/openg2p-registry-gen2-extensions`)
- Registry Helm Chart 4.x (referenced in the source as the chart that defines the `dbSeed` values block)
- Farmer registry variant (`openg2p-registry-farmer-extension`)
- Family registry variant (`openg2p-registry-family-extension`)

## Notes for synthesis

- The source references the Registry Helm Chart 4.x doc via an `_archive` path (`../_archive/deployment/helm-chart-4.x.md`), suggesting that chart version may be older or archived documentation; synthesis passes should verify whether the current Helm chart still follows the same hook pattern.
- The `openg2p-registry-gen2-extensions` repository is distinct from the core registry repo; entity pages for the registry should note this seeding dependency.
- The `ON_ERROR_STOP=0` flag makes the seed idempotent across re-runs but also silently swallows real errors; this is a notable operational characteristic worth flagging in any entity or deployment playbook page.
