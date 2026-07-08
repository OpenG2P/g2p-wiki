---
title: Build Docker Images — Registry Developer Guide
type: source
slug: >-
  source-gitbook-products-registry-registry-developer-zone-building-a-registry-guide-to-building-a-registry-build-docker-images
sources:
  - >-
    gitbook/products/registry/registry/developer-zone/building-a-registry/guide-to-building-a-registry/build-docker-images.md
related:
  - entity-iam-service
  - entity-openg2p-deployment
  - entity-openg2p-staff-portal-ui
  - entity-registry-platform
tags:
  - registry
  - docker
  - build
  - developer-guide
  - db-seed
  - celery
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: b7642c667760a4295caaa15c5dff94f4e3930548251ed2edeb1d51aaff06b688
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/developer-zone/building-a-registry/guide-to-building-a-registry/build-docker-images
---
## Origin

GitBook page at `gitbook/products/registry/registry/developer-zone/building-a-registry/guide-to-building-a-registry/build-docker-images.md`, part of the Registry Developer Zone guide to building a registry variant.

## Summary

Each domain (variant) registry produces five Docker images: three backend images that include the extension wheel (`{variant}-staff-portal-api`, `{variant}-partner-api`, `{variant}-celery`) and two assets images without it (`{variant}-staff-portal-ui`, `{variant}-db-seed`). Backend service images are defined by spec files under `docker/{service}/develop.txt` that declare the output image tag on line 1 and list pip-installable platform packages at pinned git refs on subsequent lines. A shared `parse_service.py` script reads these spec files, stages local extension deps into `docker/local_deps/`, and drives `build.sh` for both local and CI builds. The db-seed image carries all registry metadata SQL, optional sample data rows, and flat Jinja2 templates that are uploaded to MinIO at install time; templates are intentionally absent from API and Celery images.

## Key claims

- Five image roles per variant: `staff-portal-api` (migrate → serve FastAPI), `partner-api` (migrate → serve FastAPI), `celery` (beat or worker via env var), `staff-portal-ui` (Next.js, cloned from platform repo at build time), `db-seed` (psql + optional MinIO upload).
- API images run database migrations on startup before the db-seed Kubernetes Job executes metadata SQL; this ordering means core and extension tables exist before seed data is applied.
- The Celery image does not run the extension `Initializer` or database migrations; domain code loads lazily at task time.
- Platform git pins in `docker/{service}/develop.txt` must be **identical** across `staff-portal-api`, `partner-api`, and `celery` on every release.
- `parse_service.py` accepts `--service-file`, `--repo-root`, `--source-root`, and optional `--output-env` flags; it writes `local_deps/` and `adapters.requirements.txt` under the docker build context.
- `build.sh` can build one service (`./docker/scripts/build.sh staff-portal-api/develop.txt`) or all default services when called with no arguments.
- db-seed build context is the **repository root**, making both `docker/db-seed/` and `{variant}-extension/` reachable.
- Jinja2 templates are copied from the **top-level only** of the extension's `templates/` folder; nested subfolders are not copied into the db-seed image.
- At runtime, `entrypoint.sh` in db-seed runs SQL in sorted path order, optionally loads sample data when `LOAD_SAMPLE_DATA=true`, and uploads templates when `LOAD_TEMPLATES=true` with the object key equal to the filename.

## Terminology introduced

- **variant** — the domain-specific identifier that prefixes all image names and the extension package (e.g., `openg2p-{variant}-staff-portal-api`).
- **service spec file** — a `develop.txt` file under `docker/{service}/` that declares the output image and lists pip-installable platform packages at pinned git refs.
- **extension wheel** — the built Python package for the registry variant, staged into `docker/local_deps/` by `parse_service.py`.
- **db-seed image** — a lightweight Postgres-client image that ships registry metadata SQL and Jinja2 templates, uploading them at install time.
- **`parse_service.py`** — the script that parses a service spec file and prepares the Docker build context.
- **`build.sh`** — the shell wrapper that invokes `parse_service.py` and `docker build` for one or all services.

## Cross-references

- OpenG2P registry platform repositories: `openg2p-fastapi-common`, `iam-service` (iam-core), `openg2p-registry-gen2-core` (openg2p-registry-core), `openg2p-registry-gen2-apis` (openg2p-registry-staff-portal-api, openg2p-registry-partner-api), `openg2p-registry-celery-beat-producers`, `openg2p-registry-celery-workers`.
- Staff Portal UI — Next.js frontend cloned from the platform's `staff-portal-ui` repo at image build time.
- MinIO — object storage target for Jinja2 template upload from db-seed at install time.
- Kubernetes Job — the mechanism by which db-seed runs after API images have completed their migration startup.

## Notes for synthesis

- The startup-order dependency (API migrate → db-seed SQL) is a key operational constraint not visible from any single repo; it should be captured in a flow or entity page for the registry deployment lifecycle.
- The constraint that platform git pins must be identical across all three backend spec files is a release hygiene rule; it is not enforced by tooling described here and could be a source of subtle bugs.
- The restriction that only top-level `.j2` files are copied into db-seed (nested subfolders excluded) is easy to miss and should be flagged in any entity page describing the extension structure.
