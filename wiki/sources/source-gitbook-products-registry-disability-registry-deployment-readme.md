---
title: Disability Registry Deployment README
type: source
slug: source-gitbook-products-registry-disability-registry-deployment-readme
sources:
  - gitbook/products/registry/disability-registry/deployment/README.md
related: []
tags:
  - disability-registry
  - deployment
  - docker
  - helm
  - packaging
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 76ceb13e25ba14b0c16b3a9059e8db09d82f60d19d848d947c3c574fd3f04616
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/disability-registry/deployment
---
## Origin

GitBook page at `gitbook/products/registry/disability-registry/deployment/README.md`, part of the OpenG2P documentation for the Disability Registry product.

## Summary

The Disability Registry is not a standalone registry but a thin extension of the OpenG2P Registry Platform, which owns the runnable Docker images and the `openg2p-registry` Helm chart. The disability-specific source lives at `github.com/OpenG2P/disability-registry` and publishes five Docker images (each a ~10-line `FROM` of the matching platform image plus the domain package) and an `openg2p-disability-registry` Helm chart that wraps the platform chart as a pinned dependency. A single CI pipeline (GitHub Actions via `openg2p-packaging@v1`) derives one version from git, builds every image, rewrites chart image tags, and publishes; images and chart always ship at the same version. The chart's only original templates are the analytics layer (reporting views, Superset dashboards, map content) because those are written against the disability schema and the platform has no concept of them.

## Key claims

- The Disability Registry is an **extension** of the OpenG2P Registry Platform, not a fresh registry implementation.
- Five images are built: `staff-api`, `partner-api`, `celery`, `db-seed`, and `sanity-tests`; two more (`staff-ui`, `bene-api`) are consumed as-is from the platform with no domain code added.
- `staff-api` runs the database migration on startup.
- `partner-api` renders records through an outbound template and clamps them to consented scopes for DCI searches.
- The `celery` image runs both worker and beat; which role it plays is chosen at deploy time via the `CELERY_APP` environment variable.
- `db-seed` ships its own sample-data loader and image uploader because the platform's equivalents are written against the reference registry's tables and would crash-loop on the disability schema.
- The platform version is pinned in two coordinated places: `RP_VERSION` in each Dockerfile and the `openg2p-registry` dependency version in `Chart.yaml`; `test/test_rp_pin_lockstep.py` fails the build if they drift.
- The `openg2p-disability-registry` Helm chart owns no service templates; all deployments, services, ingress, IAM/Keycloak wiring, and db-seed machinery come from the platform subchart.
- The analytics layer (reporting views, dashboards, maps) is owned exclusively by the disability chart because it is written against the disability schema.
- Install job order: `db-seed` (weight 10) → `reporting-views` (weight 45) → `dashboards` (weight 50) → sanity suite; analytics jobs run before sanity deliberately so the suite asserts against stable views.
- If AWE is down when `db-seed` runs, Helm's install timeout will expire and the release is marked failed before the sanity Job is ever created.
- Images and Helm chart always ship at the same version because one CI pipeline produces a single version for the whole commit.

## Terminology introduced

- **Extension** — the pattern where a domain registry (e.g., Disability Registry) adds its domain model on top of the OpenG2P Registry Platform without forking it; the platform publishes the base images and chart, and the extension layers on top.
- **RP_VERSION** — the environment variable in each Dockerfile that pins the platform (Registry Platform) base image tag.
- **`CELERY_APP`** — the deploy-time environment variable that selects whether the `celery` image runs as a worker or as beat.
- **`openg2p-packaging`** — the shared CI action (`@v1`) that centralises all versioning, build, and publish logic for OpenG2P registries.
- **`openg2p-helm`** — the shared Helm repository at `openg2p.github.io/openg2p-helm` where all OpenG2P charts are published.
- **db-seed** — the install/upgrade Kubernetes Job image that loads registers, screens, code lists, approval policies, DCI templates, sample data, and reporting views for the domain.
- **sanity-tests** — the post-install Kubernetes Job image that runs the platform's generic test harness overlaid with domain-specific e2e tests.

## Cross-references

- OpenG2P Registry Platform (the base platform that publishes `openg2p-registry` chart and platform images)
- `openg2p-registry` Helm chart (the platform chart used as a pinned subchart dependency)
- `openg2p-helm` Helm repository
- `openg2p-packaging` GitHub Actions library
- AWE (a commons service that `db-seed` waits for before running)
- DCI (the search protocol that `partner-api` serves)
- Superset (the analytics/dashboarding tool whose bundle is shipped via `dr-dashboards.zip`)
- G2P Insights (the maps/analytics product that consumes map queries from the chart)
- Disability Registry source repository (`github.com/OpenG2P/disability-registry`)

## Notes for synthesis

- The document deliberately defers most deployment detail to the platform docs (`registry/extension/README.md` and `registry/deployment/README.md`), so this source is intentionally sparse on shared mechanics — the disability-specific content is complete, but cross-references to platform pages should be followed for full deployment context.
- The install-order table with job weights (10, 45, 50) is referenced but its full form lives in `registry/deployment/README.md` (column DR) rather than here.
- The AWE health-check dependency on `db-seed` is an operational gotcha worth surfacing in entity or playbook pages for the Disability Registry.
