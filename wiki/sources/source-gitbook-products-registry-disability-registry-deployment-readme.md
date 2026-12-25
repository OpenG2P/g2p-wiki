---
title: Disability Registry – Deployment Overview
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
  - openg2p-registry
  - packaging
created: 2026-12-25T00:00:00.000Z
updated: 2026-12-25T00:00:00.000Z
confidence: high
source_hash: fe641b17818b99a8f80e93524d9784f798db66239fca25c0488faf8a43138579
source_urls:
  - 'https://docs.openg2p.org/products/registry/disability-registry/deployment'
---
## Origin

GitBook documentation page at `gitbook/products/registry/disability-registry/deployment/README.md`, part of the OpenG2P Registry product documentation for the Disability Registry module.

## Summary

The Disability Registry is not a standalone registry but a thin extension of the OpenG2P Registry Platform. It follows an extension model where the platform publishes runnable Docker images and the `openg2p-registry` Helm chart, while this domain adds only disability-specific logic on top. Five custom Docker images are built from minimal `FROM` layers over the matching platform images; two additional platform images (`staff-ui`, `bene-api`) are consumed unchanged. A wrapper Helm chart (`openg2p-disability-registry`) pins the platform chart as a dependency and owns only the analytics layer (reporting views, dashboards, maps). A single CI pipeline (GitHub Actions via `openg2p-packaging@v1`) derives one version for all images and the chart from each git commit. Version pinning is enforced lockstep across Dockerfile `RP_VERSION` and `Chart.yaml` by a test that fails the build on any drift.

## Key claims

- The Disability Registry extends the OpenG2P Registry Platform; it does not build a registry from scratch.
- Source code lives at [`github.com/OpenG2P/disability-registry`](https://github.com/OpenG2P/disability-registry); images are published to Docker Hub as `openg2p/openg2p-disability-registry-<name>`; the chart is `openg2p-disability-registry` on the shared `openg2p-helm` Helm repository.
- Five images are built: `staff-api` (runs DB migration on start), `partner-api` (DCI search, outbound template, consent scoping), `celery` (worker and beat; role chosen by `CELERY_APP` env var), `db-seed` (seed SQL, DCI templates, sample-data, reporting views), `sanity-tests` (platform harness + disability-specific e2e tests).
- `db-seed` ships its own sample-data loader and image uploader because the platform's loaders are written against the reference registry's tables and would crash-loop on the disability schema.
- The `openg2p-disability-registry` Helm chart owns no service templates; all deployments, services, ingress, IAM/Keycloak wiring, and db-seed machinery come from the `openg2p-registry` subchart dependency.
- The chart owns the analytics layer exclusively: `analytics-jobs.yaml`, `reporting-views-refresh.yaml` (hourly materialized view refresh CronJob), `dashboard-bundle-configmap.yaml`, `maps-content-configmap.yaml`, and `superset-service-account-secret.yaml`.
- Platform version is pinned in two places (`RP_VERSION` in each Dockerfile and `openg2p-registry` dependency in `Chart.yaml`); [`test/test_rp_pin_lockstep.py`](https://github.com/OpenG2P/disability-registry/blob/develop/test/test_rp_pin_lockstep.py) fails the build if these drift apart.
- Install job weights: `db-seed` at weight 10, `reporting-views` at 45, `dashboards` at 50; analytics chain runs before the sanity suite deliberately.
- If AWE (Automated Workflow Engine) is unhealthy, `db-seed` blocks, Helm install timeout expires, and the release is marked failed before the sanity Job is created.
- The `bump-rp-version.sh` script moves both pin locations together.

## Terminology introduced

- **Extension model** — packaging pattern where the Registry Platform publishes artifacts and a domain registry (here, Disability Registry) adds only domain-specific code on top via thin `FROM` layers.
- **RP_VERSION** — the environment variable in Dockerfiles pinning the base platform image version; must stay in lockstep with the Helm chart's `openg2p-registry` dependency version.
- **CELERY_APP** — environment variable that determines at deploy time whether the `celery` container runs as a worker or as beat.
- **db-seed** — a Kubernetes install/upgrade Job image that loads seed SQL, registers, screens, code lists, DCI templates, sample data, approval policies, and reporting views.
- **openg2p-packaging** — shared GitHub Actions workflow (`openg2p-packaging@v1`) used by all OpenG2P registries for versioning, building, and publishing images and charts.
- **analytics layer** — the set of Helm templates owned by `openg2p-disability-registry` that handle reporting views, dashboards, and maps — absent from the platform chart because they are schema-specific.

## Cross-references

- OpenG2P Registry Platform (the platform being extended)
- `openg2p-registry` Helm chart (platform chart, pinned as subchart dependency)
- `openg2p-helm` Helm repository (shared chart repository)
- `openg2p-packaging` GitHub Actions workflow
- AWE (Automated Workflow Engine) — a dependency `db-seed` waits on before running
- DCI (Digital Convergence Initiative) — search protocol implemented by `partner-api`
- Superset — BI tool used for dashboards (referenced via service account secret and dashboard bundle)
- G2P Insights — map integration (referenced via `maps-content-configmap.yaml`)
- Kubernetes Jobs — install orchestration mechanism with weighted execution order

## Notes for synthesis

- The document repeatedly defers to the platform extension docs (`../../registry/extension/README.md`) and the Kubernetes Jobs section of the platform deployment docs for the canonical explanation of packaging and install ordering; the Disability Registry docs cover only disability-specific deltas.
- The relationship between AWE and `db-seed` is a notable operational dependency not obvious from the chart structure — worth surfacing in any entity or deployment flow page for the Disability Registry.
- The lockstep pinning test ([`test_rp_pin_lockstep.py`](https://github.com/OpenG2P/disability-registry/blob/develop/test/test_rp_pin_lockstep.py)) is a non-obvious safety mechanism that entity synthesis should capture under rationale/state.
- Two platform images (`staff-ui`, `bene-api`) carry no domain code and are consumed as-is; this asymmetry (5 built + 2 inherited) should be noted in any entity page describing the image inventory.

## Links in the source

- [openg2p-packaging](https://github.com/OpenG2P/openg2p-packaging)
