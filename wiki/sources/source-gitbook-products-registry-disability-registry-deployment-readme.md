---
title: 'Disability Registry: Deployment Overview'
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
  - registry-platform
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: 0d268e17cb6a7eba6f3ab93728ce4af939ffcc63c468f584b39e72cf2d6646c6
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/disability-registry/deployment
---
## Origin

GitBook page at `gitbook/products/registry/disability-registry/deployment/README.md`, documenting the packaging and deployment model of the OpenG2P Disability Registry.

## Summary

The Disability Registry is not a standalone registry but a thin domain extension layered on top of the OpenG2P Registry Platform. The platform publishes all runnable Docker images and the `openg2p-registry` Helm chart; the disability extension adds only disability-domain artefacts on top. A single CI pipeline (GitHub Actions calling `openg2p-packaging@v1`) derives one version from git per commit, builds all five domain images, rewrites chart image tags, and publishes everything atomically — images and chart always ship at the same version. The Helm chart is a wrapper with a pinned `openg2p-registry` subchart dependency, owning only the analytics layer (reporting views, dashboards, maps) that is specific to the disability schema. Install order is enforced via Helm hook weights sequencing db-seed, IAM registration, sanity tests, and analytics jobs.

## Key claims

- The Disability Registry is an extension of the OpenG2P Registry Platform, not a registry built from scratch; the platform publishes the Docker images and Helm chart.
- Source code lives at `github.com/OpenG2P/disability-registry`; Docker images are published as `openg2p/openg2p-disability-registry-<name>` on Docker Hub; the Helm chart is `openg2p-disability-registry` in the shared `openg2p-helm` repository.
- Five images are built: `staff-api`, `partner-api`, `celery`, `db-seed`, and `sanity-tests`. Each is a ~10-line `FROM` of the matching platform image plus the domain package.
- Two platform images — `staff-ui` and `bene-api` — are consumed as-is because they carry no domain code.
- The `celery` image runs both worker and beat; the role is selected at deploy time via the `CELERY_APP` environment variable.
- The `db-seed` image ships its own sample-data loader and image uploader because the platform's versions are written against the reference registry's tables.
- The Helm chart owns no service templates; all deployments, services, ingress, IAM/Keycloak wiring, and db-seed machinery come from the `openg2p-registry` subchart. It does own the analytics layer (reporting views, dashboards, maps).
- Platform version is pinned in two places that must move together: `RP_VERSION` in each Dockerfile and the `openg2p-registry` dependency in `Chart.yaml`. A test (`test/test_rp_pin_lockstep.py`) fails the build if they drift.
- Helm hook weights enforce install order: db-seed (weight 10) → IAM register (19–20) → sanity (25) → reporting-views (45) → dashboards (49–50).
- The analytics chain runs after sanity deliberately, so rebuilding views does not change what the sanity suite is asserting against.
- If AWE is down, `db-seed` blocks indefinitely, causing Helm's install timeout to expire and the release to be marked failed before the sanity Job is created.

## Terminology introduced

- **Disability Registry** — domain-specific extension of the OpenG2P Registry Platform for disability beneficiary management.
- **openg2p-packaging** — centralised GitHub Actions reusable workflow that handles versioning, build, and publish for all OpenG2P registries.
- **RP_VERSION** — environment variable / Dockerfile ARG pinning the platform base image version in each disability-registry Dockerfile.
- **CELERY_APP** — deploy-time environment variable that selects whether the `celery` image runs as worker or beat.
- **AWE** — a commons service whose health `db-seed` waits on before running; source does not expand the acronym.
- **db-seed** — Helm install/upgrade Job that runs DDL seeds, DCI templates, sample data, and reporting views setup.
- **sanity-tests** — post-install Job running end-to-end tests, combining the platform's generic harness with disability-specific field tests.
- **openg2p-helm** — the shared Helm chart repository for all OpenG2P charts.

## Cross-references

- OpenG2P Registry Platform (the platform this extends), documented at `registry/deployment-and-extension/README.md`
- `openg2p-packaging` GitHub repository — centralised CI/CD tooling
- `openg2p-registry` Helm chart — the subchart that the disability wrapper depends on
- Superset — referenced as the analytics/dashboard platform receiving the `dr-dashboards.zip` bundle
- G2P Insights — referenced as the maps and insights product consuming map queries
- DCI (Digital Convergence Initiative) — referenced as the protocol for partner API search responses

## Notes for synthesis

- The source explicitly defers packaging model rationale to the platform's `deployment-and-extension` docs; any entity page for the Disability Registry should cross-reference that platform page for the why.
- AWE is referenced as a health dependency of `db-seed` but the acronym is never expanded; synthesis of an entity page for the Disability Registry should flag AWE as a gap requiring resolution from other sources.
- The analytics-sits-above-sanity ordering is a non-obvious design decision worth capturing in an entity or comparison page: the analytics materialized views are built before sanity runs so that view state is stable during test assertions.
