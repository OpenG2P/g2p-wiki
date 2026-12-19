---
title: 'National Social Registry: Helm Chart'
type: source
slug: >-
  source-gitbook-products-registry-national-social-registry-deployment-helm-chart
sources:
  - gitbook/products/registry/national-social-registry/deployment/helm-chart.md
related: []
tags:
  - nsr
  - helm
  - deployment
  - registry
  - consent-management
  - partner-management
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 915cd5899c629d3d15788d71ae1c5e3e503763ff6e6bca31ab01c6dc060857b2
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/national-social-registry/deployment/helm-chart
---
## Origin

GitBook page at `products/registry/national-social-registry/deployment/helm-chart.md`, documenting the `openg2p-nsr` Helm chart located at `helm/openg2p-nsr` in the `national-social-registry` repository on GitHub.

## Summary

The `openg2p-nsr` chart is a thin wrapper over the `openg2p-registry` platform chart — it owns no service templates, with every API, worker, job, and ingress originating from the pinned subchart dependency. The wrapper contributes a small values overlay (NSR images, the `nsr` registry-variant flag, ID-generator pools, ingress hostname, DB-seed loaders) plus a handful of templates for analytics and reporting capabilities the platform chart has no concept of. The `questions.yaml` Rancher form is generated at packaging time from the pinned platform dependency rather than hand-authored, with NSR-specific analytics questions appended from `questions.own.yaml`. DCI enforcement defaults to fail-closed: both consent-enforcement and partner-signature-validation global switches default to `true`, and any bypass is recorded in the DCI response header. The chart and all five NSR-built images share one version line bumped by the OpenG2P central CI pipeline per commit; the platform dependency version is a separate, hardcoded line moved deliberately in pairs.

## Key claims

- The chart declares `openg2p-registry` as a pinned subchart dependency; all service templates, IAM/Keycloak wiring, DB-seed mechanism, and sanity suite come from that subchart.
- The overlay is deliberately minimal: NSR images, `global.registryVariant: nsr`, the ingress hostname, `registry.dbSeed.load*` loaders, the IAM application description, ID-generator functional-ID pools (`individual` 12 digits, `household` 10 digits), and sanity image/search text.
- Values split into `global.*` (Helm propagates into subcharts automatically) and `registry.*` (nest under the subchart alias); for example, the platform's `dbSeed.loadSampleData` becomes `registry.dbSeed.loadSampleData` when installing via the wrapper.
- The five NSR-built images each have a minimal Dockerfile: `FROM` the platform base image, `pip install nsr-extension`, `REGISTRY_EXTENSION_MODULE=openg2p_registry_nsr_extension`. Platform code is never vendored.
- The wrapper carries five analytics/reporting templates (`analytics-jobs.yaml`, `reporting-views-refresh.yaml`, `dashboard-bundle-configmap.yaml`, `maps-content-configmap.yaml`, `superset-service-account-secret.yaml`) driven by `analytics.*` and `mapsContent.*` values that the platform chart does not expose.
- `questions.yaml` is generated at packaging time from the pinned platform dependency (each non-`global.*` key prefixed with `registry.`), so the Rancher form cannot drift from the installed subchart version; NSR-specific questions live in `questions.own.yaml` and are appended by CI.
- Both `global.consentEnforcementEnabled` and `global.partnerSignatureValidationEnabled` default to `true` (fail-closed); disabling either is recorded in the DCI response header fields `consent_enforcement` / `signature_validation`.
- The partner-api calls `global.consentManagerUrl` (`/validate`) and `global.partnerManagementApiUrl` for DCI requests; `global.consentDataController` (defaults to `global.registryVariant`) must match the `data_controller` on partners' scope policies in Partner Management.
- `global.consentSubjectIdTypes` maps DCI ID types to consent subject-ID types for consent lookups that arrive without a consent reference; unmapped types are sent as-is.
- Two independent version lines: NSR chart + five images (locked together, bumped by CI per commit) and the platform dependency version (`RP_VERSION` in Dockerfiles + `openg2p-registry` in `Chart.yaml`, hardcoded, changed in pairs via `./scripts/bump-rp-version.sh`; CI fails the build if they drift).
- Multiple registry variants (NSR and Farmer Registry) can coexist in one namespace because the Keycloak client, S3 buckets, keymanager app-id, and AWE callback-secret ID are all scoped to `{{ .Release.Name }}`.

## Terminology introduced

- **openg2p-nsr** — the NSR-specific Helm chart wrapper published to the `openg2p/charts` GitLab Helm registry.
- **registry alias** — the subchart alias under which platform-chart values are nested (`registry.*` in this wrapper).
- **questions.own.yaml** — file carrying NSR-specific Helm questions (analytics, mapsContent) that CI appends to the auto-generated `questions.yaml`.
- **RP_VERSION** — env var in NSR Dockerfiles pinning the platform base image; must always match the `openg2p-registry` dependency version in `Chart.yaml`.
- **global.registryVariant** — Helm global flag identifying the registry variant (`nsr`); also used as the default `data_controller` ID sent to Consent Manager.
- **global.consentDataController** — the data-controller ID sent on every Consent Manager `/validate` call; must match the `data_controller` configured on partners' scope policies in Partner Management.
- **global.consentSubjectIdTypes** — a DCI-ID-type → consent-subject-ID-type mapping for consent lookups that lack a consent reference.

## Cross-references

- National Social Registry (the product this chart deploys)
- OpenG2P Registry platform chart (`openg2p-registry`)
- Consent Manager (called via `/validate` for per-request DCI consent enforcement)
- Partner Management (source of partner public keys and access policies used by the partner-api)
- DB seeding subsystem (data-seeding.md in the same deployment section)
- Sanity testing subsystem (sanity-testing.md in the same deployment section)
- Reporting views, Dashboards, Map drill-down (platform analytics layer referenced from analytics templates)
- Farmer Registry (sibling registry variant that can coexist in the same namespace)
- OpenG2P central CI pipeline and Helm & Docker Versioning Strategy

## Notes for synthesis

- The analytics/reporting templates (Superset dashboards, reporting-view CronJobs, map content) are NSR-specific and not covered by any platform-chart scope; a future entity or concept page for the analytics layer should reference this source.
- The "fails closed" security posture for DCI (both enforcement switches default `true`, bypass recorded in response headers) is an explicit design decision worth surfacing in entity pages for the Partner API or Consent Manager integration.
- The platform-version pinning mechanism (paired `RP_VERSION` + `Chart.yaml` bump via `bump-rp-version.sh`, CI drift check) is a notable operational constraint for anyone upgrading the platform dependency.
- The `questions.yaml` generation approach (auto-generated from pinned dependency at packaging time, NSR-specific questions appended from `questions.own.yaml`) is non-obvious and worth documenting in any deployment or packaging entity page.
- The source mentions the repo was previously at GitLab and previously used a self-sufficient chart with ~40 templates and its own `questions.yaml`; these were consolidated into the platform chart. That historical context may be relevant if old deployment guides are encountered.
