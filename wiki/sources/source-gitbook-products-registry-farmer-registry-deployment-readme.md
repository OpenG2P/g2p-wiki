---
title: Farmer Registry — Deployment README
type: source
slug: source-gitbook-products-registry-farmer-registry-deployment-readme
sources:
  - gitbook/products/registry/farmer-registry/deployment/README.md
related: []
tags:
  - farmer-registry
  - registry
  - deployment
  - helm
  - kubernetes
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: 0b92509158f034066acca1c4572de388bf0670427af6c69cd952dc1cf694f967
source_urls:
  - 'https://docs.openg2p.org/latest/products/registry/farmer-registry/deployment'
---
## Origin

GitBook page at `gitbook/products/registry/farmer-registry/deployment/README.md`, describing how the Farmer Registry is packaged as an extension of the Registry Platform and how to deploy it on Kubernetes.

## Summary

The Farmer Registry is not a standalone registry; it is a thin extension of the OpenG2P Registry Platform, which publishes the base Docker images and the `openg2p-registry` Helm chart. The repo adds only the farmer domain on top via a three-layer model: code (a `farmer-extension` module selected at runtime via `REGISTRY_EXTENSION_MODULE`), deployment (a wrapper Helm chart that pins the platform chart as a dependency plus a values overlay), and tests (farmer-specific field tests on top of the shared sanity harness). The platform version is pinned in exactly two places that must move together: `RP_VERSION` in each Dockerfile and the `openg2p-registry` dependency version in `Chart.yaml`. Deployment is supported via Rancher UI (recommended) or Helm CLI, with an ordered sequence of hook Jobs (`db-seed` → sanity seeds → `iam-register` → `sanity` → optional analytics jobs) that Helm executes after install. A critical prerequisite is that `commons-services` (Keycloak, master-data, Consent Manager, Partner Management, AWE, Audit Manager) must be healthy before install, because `db-seed` blocks on AWE availability and a failure there aborts the release before the sanity Job is ever created.

## Key claims

- The Farmer Registry is a thin extension of the Registry Platform, not built from scratch; the platform publishes all runnable artifacts.
- Three extension layers: code (`farmer-extension` module via `REGISTRY_EXTENSION_MODULE` env var), deployment (wrapper chart with pinned dependency + values overlay), tests (farmer-specific cases only).
- Platform version is pinned in two co-located places: `RP_VERSION` in each Dockerfile and the `openg2p-registry` dependency version in the wrapper chart's `Chart.yaml`.
- The wrapper chart is named `openg2p-farmer-registry`; it adds templates only for the analytics/reporting layer beyond the pinned platform chart.
- Commons-services must be healthy before installation; the chart bundles none of the shared services — Keycloak, master-data, Consent Manager, Partner Management, AWE, and Audit Manager all come from commons-services.
- `db-seed` waits for AWE to be healthy; if AWE is down, `db-seed` blocks, Helm's install timeout expires, and the release is marked failed before the sanity Job is created.
- Post-install hook Job order: `db-seed` → sanity seeds → `iam-register` → `sanity` → (when analytics is on) `bulk-sample` → `reporting-views` → `dashboards`.
- A job that never appears in `kubectl get jobs` indicates an **earlier** job in the sequence failed.
- Rancher installation inherits the full platform chart configuration form under the `registry` key; settings never drift because they come from the pinned dependency at packaging time.
- Production hardening: `global.partnerSignatureValidationEnabled` and `global.consentEnforcementEnabled` must remain on (chart fails closed); sample data loaders (`registry.dbSeed.loadSampleData`, `loadImages`, `loadGeoData`) must be turned off.
- Source repository is `github.com/OpenG2P/farmer-registry`; Helm chart is published to the `openg2p/charts` GitLab Helm registry.
- Docker images are named `openg2p/openg2p-farmer-registry-<name>`.
- Three-digit chart versions are frozen; `-develop` versions are moving (require `--devel` flag or "Show pre-release versions" in Rancher).

## Terminology introduced

- **farmer-extension** — the domain module this repo contributes; selected at runtime via the `REGISTRY_EXTENSION_MODULE` environment variable in the base platform images.
- **wrapper chart** — a Helm chart (`openg2p-farmer-registry`) that declares the platform chart (`openg2p-registry`) as a pinned dependency and adds only domain-specific values and analytics templates.
- **RP_VERSION** — the environment variable used in each Farmer Registry Dockerfile to pin the base platform image tag; must stay in sync with the chart dependency version.
- **commons-services** — the shared services layer (Keycloak, master-data, Consent Manager, Partner Management, AWE, Audit Manager) that the registry depends on but does not bundle.
- **db-seed Job** — a Helm hook Job that runs first in the post-install sequence and blocks on AWE availability before seeding the database.
- **sanity Job** — a post-install hook Job that runs field-specific tests; by default reports results but never fails the install.
- **bulk-sample / reporting-views / dashboards** — optional analytics-layer hook Jobs that run only when the analytics feature is enabled.

## Cross-references

- OpenG2P Registry Platform (the platform whose images and Helm chart the Farmer Registry extends)
- Registry Platform Deployment and Extension documentation
- Farmer Registry Helm chart (`openg2p-farmer-registry`)
- Approval Workflow Engine (AWE) — a commons-services component the db-seed Job depends on
- Consent Manager — commons-services component referenced for partner signature and consent enforcement
- Partner Management — commons-services component
- Keycloak — IAM component from commons-services
- Rancher — the recommended Kubernetes management UI for installation
- `openg2p/charts` GitLab Helm registry — artifact publication target
- Farmer Registry Versions / CHANGELOG page

## Notes for synthesis

- The tight coupling between `RP_VERSION` in Dockerfiles and the chart dependency version is a notable operational constraint: both must be updated together when the platform version bumps, and drift between them would produce inconsistent deployments. This is worth surfacing in any entity page for the Farmer Registry.
- The AWE dependency at db-seed time is an easy-to-miss failure mode; a deployment that never reaches the sanity Job is almost certainly caused by AWE being unhealthy, not by a Farmer Registry problem.
- The source explicitly delegates the "why" of the packaging model to the platform's Deployment and Extension documentation — that page is the authoritative explanation for the extension pattern itself.
- No source SHA or version is given; confidence is high because the content is operational/structural with no speculative claims.
