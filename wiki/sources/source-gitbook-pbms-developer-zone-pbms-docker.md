---
title: PBMS Docker Images
type: source
slug: source-gitbook-pbms-developer-zone-pbms-docker
sources:
  - gitbook/pbms/developer-zone/pbms-docker.md
related:
  - entity-g2p-bridge
  - entity-openg2p-odoo-commons
  - entity-pbms
tags:
  - pbms
  - docker
  - build
  - devops
  - celery
  - odoo
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 993da722b516e3a94aa32cd4ecaae823aecc6f377680d962b9134e960cc0dd82
source_urls:
  - https://docs.openg2p.org/products/pbms/developer-zone/pbms-docker
---
## Origin

GitBook page at `gitbook/pbms/developer-zone/pbms-docker.md`, part of the PBMS developer zone documentation.

## Summary

All PBMS Docker images are built from local source in the consolidated [`OpenG2P/pbms`](https://github.com/OpenG2P/pbms) monorepo — no separate package files are pulled at build time. Five images are produced: the Odoo core image, staff portal API, beneficiary portal API, Celery workers, and Celery beat producers. A small set of shared OpenG2P libraries are pulled via overridable build args. Images are tagged by branch name (e.g., `develop` → `:develop`) and built via three GitHub Actions workflows, with manual `workflow_dispatch` support for overriding dependency refs.

## Key claims

- Five stable-named images are produced from the [`OpenG2P/pbms`](https://github.com/OpenG2P/pbms) monorepo: `openg2p-pbms-core`, `openg2p-pbms-staff-portal-api`, `openg2p-pbms-bene-portal-api`, `openg2p-pbms-bg-task-celery-workers`, `openg2p-pbms-bg-task-celery-beat-producers`.
- All Dockerfiles live under [`docker/`](https://github.com/OpenG2P/pbms/tree/develop/docker) in the repository root; build context is the repository root.
- PBMS code is copied from the local repo at build time — there are no separate component package files.
- Four external dependencies are pulled at build time via build args: `FASTAPI_COMMON_REF` (default `develop`), `G2P_BRIDGE_REF`, `ODOO_COMMONS_REF` (default `v1.4.0`), and `BASE_VERSION` (upstream Odoo base image tag).
- Three GitHub Actions workflows handle builds: [`docker-build-core.yml`](https://github.com/OpenG2P/pbms/blob/develop/.github/workflows/docker-build-core.yml) (Odoo), [`docker-build-apis.yml`](https://github.com/OpenG2P/pbms/blob/develop/.github/workflows/docker-build-apis.yml) (staff + bene portal APIs), [`docker-build-bg-tasks.yml`](https://github.com/OpenG2P/pbms/blob/develop/.github/workflows/docker-build-bg-tasks.yml) (Celery workers + beat producers).
- Image tags are derived from the branch name; a push to `develop` publishes `:develop`.
- Workflows can be triggered manually via `workflow_dispatch`, exposing the build-arg refs as inputs.
- Local builds use `docker build` from the repository root with `-f` pointing at the relevant Dockerfile.

## Terminology introduced

- `FASTAPI_COMMON_REF` — build arg controlling which ref of `openg2p-fastapi-common` is pulled for API and Celery images.
- `G2P_BRIDGE_REF` — build arg controlling which ref of `g2p-bridge` models is pulled for the Celery worker image.
- `ODOO_COMMONS_REF` — build arg controlling which ref of `openg2p-odoo-commons` is cloned into the Odoo core image.
- `BASE_VERSION` — build arg for the upstream `odoo:` base image tag.
- Branch-based versioning — convention where Docker image tags mirror the branch name (e.g., `develop` → `:develop`).

## Cross-references

- PBMS consolidated monorepo ([`OpenG2P/pbms`](https://github.com/OpenG2P/pbms))
- `openg2p-fastapi-common` shared library
- `g2p-bridge` (models used by Celery worker)
- `openg2p-odoo-commons` (cloned into Odoo core image)
- PBMS Versions page (branch-based versioning contract)
- GitHub Actions CI/CD workflows

## Notes for synthesis

- The shift to a consolidated monorepo with no separate package files is architecturally significant — entity pages for PBMS should note this build consolidation as a rationale point.
- `G2P_BRIDGE_REF` has no documented default, unlike the other three build args; this may be an omission worth flagging.
- The staff portal API and bene portal API images both include `core/` models and `extensions/` at build time — the exact boundary between what is "core" and what is "extension" is not defined in this source.

## Links in the source

- [openg2p-fastapi-common](https://github.com/OpenG2P/openg2p-fastapi-common)
- [g2p-bridge](https://github.com/OpenG2P/g2p-bridge)
- [openg2p-odoo-commons](https://github.com/OpenG2P/openg2p-odoo-commons)
