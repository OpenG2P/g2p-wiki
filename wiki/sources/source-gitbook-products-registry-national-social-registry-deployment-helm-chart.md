---
title: Helm chart — National Social Registry deployment
type: source
slug: >-
  source-gitbook-products-registry-national-social-registry-deployment-helm-chart
sources:
  - gitbook/products/registry/national-social-registry/deployment/helm-chart.md
related: []
tags:
  - helm
  - deployment
  - national-social-registry
  - registry
  - nsr
  - kubernetes
  - charts
  - consent-manager
  - partner-management
created: 2026-12-25T00:00:00.000Z
updated: 2026-12-25T00:00:00.000Z
confidence: high
source_hash: d412adbf348b7b1754d8a31ad65ef1da318ee8ebb1a60c84a7451657df0626cc
source_urls:
  - >-
    https://docs.openg2p.org/products/registry/national-social-registry/deployment/helm-chart
---
## Origin

GitBook page at `gitbook/products/registry/national-social-registry/deployment/helm-chart.md`, documenting the `openg2p-nsr` Helm chart found at [`helm/openg2p-nsr`](https://github.com/OpenG2P/national-social-registry/tree/develop/helm/openg2p-nsr) in the [`github.com/OpenG2P/national-social-registry`](https://github.com/OpenG2P/national-social-registry) repository.

## Summary

The `openg2p-nsr` Helm chart is a deliberate thin-wrapper design: it pins the `openg2p-registry` platform chart as a subchart dependency and contributes only a values overlay plus a small set of templates for capabilities the platform has no concept of (analytics and reporting). Every API, worker, job and ingress is sourced from the subchart; NSR backend images are themselves thin extensions (`FROM <platform-image>; pip install nsr-extension`). The chart ships a deliberately small overlay covering images, the `nsr` registry variant flag, ingress hostname, DB seed loaders, IAM app title, ID generator pools, and sanity suite configuration. Two independent version lines coexist — the NSR line (chart + five NSR images, stamped together by CI) and the platform line (`RP_VERSION` in Dockerfiles and the subchart pin in `Chart.yaml`), which are hardcoded and changed deliberately as a pair. Both Consent Manager and Partner Management are integrated for DCI policy enforcement, with both switches defaulting to `true` (fail-closed).

## Key claims

- The NSR Helm chart (`openg2p-nsr`) is a thin wrapper; it owns **no** service, worker, job, or ingress templates — all come from the pinned `openg2p-registry` subchart.
- The chart pin (`version: 0.0.0-develop.383`) is hardcoded and changed deliberately, never auto-updated; a CI check fails the build if the Dockerfile `RP_VERSION` and the `Chart.yaml` dependency pin ever drift.
- Values split into two namespaces: `global.*` (shared, Helm auto-propagated into subcharts) and `registry.*` (subchart settings nested under the `registry` alias).
- NSR backend images are built as `FROM <platform-image>; pip install nsr-extension; ENV REGISTRY_EXTENSION_MODULE=openg2p_registry_nsr_extension` — the platform code is never vendored.
- The chart owns five analytics/reporting templates (`analytics-jobs.yaml`, `reporting-views-refresh.yaml`, `dashboard-bundle-configmap.yaml`, `maps-content-configmap.yaml`, `superset-service-account-secret.yaml`) because these depend on NSR-specific schema and dashboards.
- `questions.yaml` for Rancher is **generated at packaging time** from the pinned subchart dependency (all non-`global.*` keys prefixed with `registry.`); it cannot drift from the pinned version. NSR-specific questions live in `questions.own.yaml` and are appended by CI.
- Multiple registries (e.g., NSR and Farmer Registry) can coexist in a namespace because Keycloak clients, S3 buckets, keymanager app-ids, and AWE callback-secret IDs are all scoped to `{{ .Release.Name }}`.
- Both `global.partnerSignatureValidationEnabled` and `global.consentEnforcementEnabled` default to `true` — the chart **fails closed**; bypassing either is recorded in the DCI response header meta (`signature_validation` / `consent_enforcement`).
- CI builds chart and all five NSR images at **one version per commit** via `openg2p-packaging@v1`.
- Platform chart (`openg2p-registry`) and the five NSR images are version-bumped together using [`./scripts/bump-rp-version.sh`](https://github.com/OpenG2P/national-social-registry/blob/develop/scripts/bump-rp-version.sh).

## Terminology introduced

- **`openg2p-nsr`** — the NSR deployment Helm chart; a thin wrapper over the platform chart.
- **`openg2p-registry`** — the platform Helm chart used as a pinned subchart dependency.
- **`registry.*`** — the values namespace for subchart settings when installing via `openg2p-nsr`; a subchart key `dbSeed.loadSampleData` becomes `registry.dbSeed.loadSampleData` here.
- **`global.*`** — the values namespace for shared settings automatically propagated by Helm into subcharts.
- **`RP_VERSION`** — the platform version pinned in NSR Dockerfiles; must stay in sync with the `Chart.yaml` dependency pin.
- **`questions.own.yaml`** — a file holding NSR-specific Rancher questions that cannot be inherited from the platform subchart; CI appends these to the generated `questions.yaml`.
- **`nsr_rpt_*` views** — NSR reporting database views, refreshed by the `reporting-views-refresh.yaml` CronJob.
- **`global.consentDataController`** — the data-controller ID sent on every Consent Manager `/validate` call; must match the `data_controller` of partners' scope policies in Partner Management.
- **`global.consentSubjectIdTypes`** — mapping from DCI ID type to consent subject ID type, used when searching by identifier without an explicit consent token.
- **`global.registryVariant`** — flag set to `nsr` to identify this deployment variant; used as the `consentDataController` default.

## Cross-references

- National Social Registry repository: [`github.com/OpenG2P/national-social-registry`](https://github.com/OpenG2P/national-social-registry)
- Platform chart: `openg2p-registry` (described in "Packaging & the reference registry" page)
- Data seeding — referenced for the DB seed image and `registry.dbSeed.load*` values
- Sanity testing — referenced for the NSR sanity image and `registry.sanity` values
- Farmer Registry — cited as an example coexisting registry in the same namespace
- Reporting views, Dashboards, Map drill-down — platform services whose analytics layer NSR owns templates for
- Partner Management (commons-services) — provides partner public keys and access policies for DCI enforcement
- Consent Manager (commons-services) — the `/validate` decision point for DCI requests
- Helm & Docker Versioning Strategy and CI (`docs.openg2p.org`) — authoritative CI versioning rules

## Notes for synthesis

- The thin-wrapper pattern is a deliberate architectural shift from an earlier self-sufficient chart with ~40 templates; entity or comparison pages for the NSR and registry platform should capture this evolution.
- The analytics/reporting templates being chart-owned (not platform-owned) because of schema dependency is a meaningful design boundary worth surfacing in any entity page for NSR or the registry platform.
- The fail-closed consent/signature defaults are a security design decision; the only outward signal of a bypass is the DCI response header — this is a potential gap worth noting for operator documentation.
- The hardcoded platform pin pattern (changed deliberately, never auto-updated) is a release-engineering choice with tradeoffs; entity or playbook pages covering NSR deployment should explain the two-version-line model clearly.

## Links in the source

- [.github/workflows/build-publish.yml](https://github.com/OpenG2P/national-social-registry/blob/develop/.github/workflows/build-publish.yml)
