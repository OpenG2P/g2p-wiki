---
title: PBMS Docker Images — Build and Structure
type: source
slug: source-gitbook-pbms-developer-zone-pbms-docker
sources:
  - gitbook/pbms/developer-zone/pbms-docker.md
related: []
tags:
  - pbms
  - docker
  - build
  - devops
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: high
source_hash: e7bf8f5f4b37cdf2c4f682f2d8954b5bf25819aed0b104ad38b7dbd3a263344d
source_urls:
  - 'https://docs.openg2p.org/products/pbms/developer-zone/pbms-docker'
---
## Origin

GitBook documentation page under `pbms/developer-zone/pbms-docker.md` in the OpenG2P documentation repository, describing PBMS Docker image construction.

## Summary

PBMS produces five Docker images, all built from local source within the consolidated [`OpenG2P/pbms`](https://github.com/OpenG2P/pbms) monorepo (build context is the repository root). There are no separate package files — components are co-located rather than pulled from individual repositories at build time. Images are published via a single GitHub Actions workflow ([`build-publish.yml`](https://github.com/OpenG2P/pbms/blob/develop/.github/workflows/build-publish.yml)) triggered on push or manually via `workflow_dispatch`. Image tags follow a branch-based versioning scheme (branch name becomes the tag). A small set of shared OpenG2P libraries are injected at build time via overridable build arguments.

## Key claims

- All five PBMS Docker images are built from the [`OpenG2P/pbms`](https://github.com/OpenG2P/pbms) monorepo root; there are no external package pulls for PBMS's own code.
- The five images are: `openg2p-pbms-core` (Odoo), `openg2p-pbms-staff-portal-api`, `openg2p-pbms-bene-portal-api`, `openg2p-pbms-bg-task-celery-workers`, and `openg2p-pbms-bg-task-celery-beat-producers`.
- Dockerfiles reside under [`docker/`](https://github.com/OpenG2P/pbms/tree/develop/docker) within the pbms repository.
- Four external build-arg overrides exist: `FASTAPI_COMMON_REF` (default `develop`), `G2P_BRIDGE_REF`, `ODOO_COMMONS_REF` (default `v1.4.0`), and `BASE_VERSION` (upstream Odoo base image tag).
- The Odoo core image (`openg2p-pbms-core`) bundles modules from `odoo/`, `odoo/extensions/`, and `odoo/community-addons/`.
- The staff-portal-api and bene-portal-api images include `core/` models and `extensions/` in addition to their own API source.
- The Celery workers image incorporates `g2p-bridge` models via the `G2P_BRIDGE_REF` build arg.
- All five images are built by a single workflow ([`build-publish.yml`](https://github.com/OpenG2P/pbms/blob/develop/.github/workflows/build-publish.yml)); it runs automatically on relevant path pushes and supports manual dispatch with build-arg overrides.
- Local builds are performed with `docker build` from the repository root, supplying the relevant `-f docker/...` Dockerfile path.
- Image tag equals the branch name (e.g., `develop` → `:develop`).

## Terminology introduced

- **PBMS** — Programme and Beneficiary Management System; the OpenG2P module set built on Odoo.
- **`openg2p-pbms-core`** — Docker image for the Odoo-based PBMS core modules.
- **`openg2p-pbms-staff-portal-api`** — Docker image for the staff-facing FastAPI layer.
- **`openg2p-pbms-bene-portal-api`** — Docker image for the beneficiary-facing FastAPI layer.
- **`openg2p-pbms-bg-task-celery-workers`** — Docker image for Celery background task workers.
- **`openg2p-pbms-bg-task-celery-beat-producers`** — Docker image for Celery beat (scheduler) producers.
- **`FASTAPI_COMMON_REF`** — Build arg pinning the `openg2p-fastapi-common` library version used by API and Celery images.
- **`G2P_BRIDGE_REF`** — Build arg pinning the `g2p-bridge` model library version used by the Celery worker image.
- **`ODOO_COMMONS_REF`** — Build arg pinning the `openg2p-odoo-commons` library version cloned into the Odoo image.
- **`BASE_VERSION`** — Build arg selecting the upstream `odoo:` base image tag.
- **Branch-based versioning** — Tagging convention where the Docker image tag equals the source branch name.

## Cross-references

- OpenG2P/pbms monorepo (GitHub)
- openg2p-fastapi-common library (OpenG2P/openg2p-fastapi-common)
- g2p-bridge models library (OpenG2P/g2p-bridge)
- openg2p-odoo-commons library (OpenG2P/openg2p-odoo-commons)
- PBMS Versions page (`pbms/versions.md`)
- GitHub Actions workflow [`build-publish.yml`](https://github.com/OpenG2P/pbms/blob/develop/.github/workflows/build-publish.yml) in the pbms repository

## Notes for synthesis

- The document states there are "no package files" for PBMS's own components, clarifying a previous multi-repo build pattern was retired in favour of the consolidated monorepo. Synthesis of PBMS entity pages should reflect this monorepo consolidation.
- `G2P_BRIDGE_REF` has no stated default value in the source; this could be a gap or intentional (always required to be set explicitly for the Celery worker build).
- The source cross-references a `versions.md` page that should be ingested to understand the full versioning contract.

## Links in the source

- [openg2p-fastapi-common](https://github.com/OpenG2P/openg2p-fastapi-common)
- [g2p-bridge](https://github.com/OpenG2P/g2p-bridge)
- [openg2p-odoo-commons](https://github.com/OpenG2P/openg2p-odoo-commons)
