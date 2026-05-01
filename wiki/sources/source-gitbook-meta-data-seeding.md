---
title: Meta Data Seeding (Registry)
type: source
slug: source-gitbook-meta-data-seeding
sources: [gitbook/products/registry/registry/design/meta-data-seeding.md]
related: []
tags: [registry, seeding, deployment, helm, docker, configuration]
created: 2026-05-01
updated: 2026-05-01
confidence: high
---

## Origin

GitBook page at `gitbook/products/registry/registry/design/meta-data-seeding.md`, part of the OpenG2P Registry product documentation under the Design section.

## Summary

Every OpenG2P Registry deployment must have meta data loaded into its database before the registry is operational. This meta data — register definitions, UI layouts, lookup attributes, data-model definitions, verifiable-credential configurations, and message templates — lives in the `openg2p-registry-gen2-extensions` GitHub repository, organised per registry variant (e.g., farmer, family). A lightweight Docker image is built from that repository for each variant and is executed as a Helm post-install/post-upgrade hook Job. The entrypoint runs all SQL scripts under `configurations/` unconditionally, and optionally runs scripts under `sample_data/` when the `LOAD_SAMPLE_DATA` environment variable is set to `true`. Configuration meta data is mandatory; sample data is optional and off by default.

## Key claims

- Meta data seeding runs after application pods start and database tables are created; the registry is unusable without it.
- Seed data is split into two categories: `configurations/` (mandatory) and `sample_data/` (optional, for testing/training only).
- SQL scripts are stored in `openg2p-registry-gen2-extensions`, with each variant in its own extension folder under a consistent directory structure.
- Docker images are named `openg2p/openg2p-<variant>-registry-db-seed:<branch>` and are built automatically by a CI workflow (`.github/workflows/docker-build-db-seed.yml`) on any push that changes SQL scripts, the Dockerfile, or the entrypoint.
- The image tag matches the Git branch name; `main`/`master` branches map to the `develop` tag.
- The entrypoint applies SQL files in alphabetical order by full path and uses `ON_ERROR_STOP=0` so re-runs do not abort on duplicate-key errors.
- The Registry Helm Chart 4.x exposes a `dbSeed` stanza (`enabled`, `loadSampleData`, `image.repository`, `image.tag`) to control seeding behaviour.
- Updating meta data only requires publishing a new Docker image; no Helm chart rebuild is needed.
- The `openg2p/openg2p-farmer-registry-db-seed` image reached version `1.0.2` on 19 Apr 2026.

## Terminology introduced

- **Meta data seeding** — the process of loading mandatory configuration (and optional demo) SQL scripts into the registry database after deployment.
- **configurations/** — the mandatory subfolder of each variant extension containing register definitions, UI layouts, lookup data, VC configs, and message templates.
- **sample_data/** — the optional subfolder containing demo registrants, households, land records, etc.; disabled by default in production.
- **Registry variant** — a specialised edition of the registry (e.g., farmer, family), each with its own extension folder and seed image.
- **db-seed image** — the lightweight `postgres:16-alpine`-based Docker image that packages SQL scripts and an entrypoint for seeding.
- **LOAD_SAMPLE_DATA** — environment variable that controls whether sample data scripts are executed during seeding.
- **post-install / post-upgrade hook Job** — a Helm lifecycle hook that runs the seed image after all application pods are healthy.

## Cross-references

- openg2p-registry-gen2-extensions repository (GitHub: OpenG2P/openg2p-registry-gen2-extensions)
- Registry Helm Chart 4.x (referenced as `../deployment/helm-chart-4.x.md`)
- OpenG2P Registry (farmer variant)
- OpenG2P Registry (family variant)

## Notes for synthesis

- The document references a Helm Chart 4.x page but does not describe its full schema; the entity page for the Registry Helm Chart should cross-check the `dbSeed` stanza fields.
- The CI workflow filename (`.github/workflows/docker-build-db-seed.yml`) could be verified against the actual extensions repository if/when that repo is ingested.
- `ON_ERROR_STOP=0` means silent failures on re-runs; synthesis of operational/deployment guidance should flag this as a potential observability gap (failed statements are swallowed).
- Only two variants (farmer, family) are listed; the document states new variants follow the same structure — the entity page should note this is an open-ended list.
