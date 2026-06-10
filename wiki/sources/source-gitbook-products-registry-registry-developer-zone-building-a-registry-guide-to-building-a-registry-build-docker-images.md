---
title: Build Docker Images — Registry Developer Guide
type: source
slug: >-
  source-gitbook-products-registry-registry-developer-zone-building-a-registry-guide-to-building-a-registry-build-docker-images
sources:
  - >-
    gitbook/products/registry/registry/developer-zone/building-a-registry/guide-to-building-a-registry/build-docker-images.md
related: []
tags:
  - registry
  - docker
  - build
  - deployment
  - db-seed
  - celery
  - extension
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 8ac529e1220dd4872d241de80e2600783e1417850cd2d3ef2a3c4441f7d12a51
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/developer-zone/building-a-registry/guide-to-building-a-registry/build-docker-images
---
## Origin

GitBook page at `products/registry/registry/developer-zone/building-a-registry/guide-to-building-a-registry/build-docker-images.md` in the OpenG2P documentation repository.

## Summary

A domain registry variant produces five Docker images: three backend images that install the extension wheel (`{variant}-staff-portal-api`, `{variant}-partner-api`, `{variant}-celery`), one UI image built from the platform staff-portal-ui repo without an extension wheel, and one `{variant}-db-seed` image carrying only SQL and Jinja templates. Each backend image is declared via a service spec file under `docker/{service}/develop.txt`, which pins platform git tags and stages the local extension into the build context; `parse_service.py` processes these specs and `build.sh` drives local and CI builds. API images run database migrations on startup before the db-seed Job executes, ensuring tables exist. Jinja templates are deliberately kept out of API/Celery images and travel exclusively through the db-seed image into MinIO at install time.

## Key claims

- Five images per registry variant: `staff-portal-api`, `partner-api`, `celery`, `staff-portal-ui`, `db-seed`; only the first three install the extension wheel.
- API images (`staff-portal-api`, `partner-api`) run `migrate → serve` on startup, creating core and extension tables before the db-seed Job runs.
- The `celery` image uses the same image for both beat and worker roles; the role is selected via `CELERY_APP` and `CELERY_OPTS` env vars set by the base chart.
- The Celery worker loads the extension wheel but does **not** run the full extension `Initializer` or run migrations; domain code loads lazily at task time.
- Service spec files (`docker/{service}/develop.txt`) have a defined line format: output image tag on line 1 (`#!image:tag`), local extension path (`./{variant}-extension`), and `git://{tag}//{url}#subdirectory=…` entries for platform packages at pinned refs.
- `parse_service.py` resolves spec files, writes `local_deps/` and `adapters.requirements.txt` under `docker/`, and produces shell-var output for CI; `build.sh` invokes Docker from that prepared context.
- Platform git pins must be **identical** across `staff-api`, `partner-api`, and `celery` specs on every release.
- The db-seed Dockerfile copies `meta_data/`, `sample_data/`, and top-level `.j2` templates from the extension source tree; nested template subfolders are not copied.
- At runtime `entrypoint.sh` runs SQL in sorted path order, loads sample data when `LOAD_SAMPLE_DATA=true`, and uploads templates to MinIO when `LOAD_TEMPLATES=true`.
- The `staff-portal-ui` image clones the platform staff-portal-ui repo at build time; what the UI renders is driven by metadata SQL, not code in the image.

## Terminology introduced

- **service spec file** — a `develop.txt` file under `docker/{service}/` that declares the output image name and lists pip-installable dependencies (local extension and pinned platform git refs).
- **db-seed image** — lightweight Postgres-client + Python image that ships SQL seed files and Jinja templates; runs as a Kubernetes Job during install to seed metadata tables and upload templates to MinIO.
- **`parse_service.py`** — script that reads a service spec file and prepares the Docker build context (`local_deps/`, `adapters.requirements.txt`).
- **`build.sh`** — wrapper script that calls `parse_service.py` and runs `docker build`; handles one or all default services.
- **platform git pins** — `git://{tag}//{url}#subdirectory=…` lines in spec files that install versioned platform packages; must be kept in sync across all backend specs.
- **`{variant}-extension`** — the extension Python package (wheel) specific to a domain registry; installed into API and Celery images but not into UI or db-seed images.

## Cross-references

- openg2p-registry-gen2-core (`openg2p-registry-core` subdirectory) — platform package pinned in staff-portal-api and partner-api spec files.
- openg2p-registry-gen2-apis (`openg2p-registry-staff-portal-api` and `openg2p-registry-partner-api` subdirectories) — platform API packages pinned per service spec.
- openg2p-fastapi-common — common FastAPI platform package pinned in backend specs.
- openg2p-iam-service (`iam-core` subdirectory) — IAM platform package pinned in backend specs.
- openg2p-registry-gen2-celery (`openg2p-registry-celery-beat-producers`, `openg2p-registry-celery-workers`) — celery platform packages added to the celery spec.
- MinIO — object storage target for Jinja templates uploaded by the db-seed entrypoint.
- staff-portal-ui (platform repo) — cloned at UI image build time; carries no extension code.

## Notes for synthesis

- The source is a developer how-to guide; it describes the build toolchain convention but does not specify which concrete registry variants (e.g., farmer-registry, national-social-registry) currently use it — synthesis should cross-reference with entity pages for those variants.
- The ordering guarantee (API migrations run before db-seed Job) is stated as a design assumption; it relies on Kubernetes Job sequencing configured in the helm chart, which is not described here. Entity or deployment pages should capture whether this ordering is enforced by chart hooks or a documented manual constraint.
- The note that the Celery worker does not run the full `Initializer` is architecturally significant for extension authors but no further detail is given about what the `Initializer` does or what "lazily" means at task time — worth flagging for the entity synthesis of openg2p-registry-gen2-celery.
