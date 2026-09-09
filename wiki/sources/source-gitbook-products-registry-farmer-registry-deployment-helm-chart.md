---
title: Farmer Registry Helm Chart
type: source
slug: source-gitbook-products-registry-farmer-registry-deployment-helm-chart
sources:
  - gitbook/products/registry/farmer-registry/deployment/helm-chart.md
related: []
tags:
  - farmer-registry
  - helm
  - deployment
  - kubernetes
  - openg2p-registry
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: 86a92567d78bdaa5b18278d0de8afc648b60e696b23f7af01dc03f1cd0940a27
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/farmer-registry/deployment/helm-chart
---
## Origin

GitBook documentation page at `gitbook/products/registry/farmer-registry/deployment/helm-chart.md`, covering the `openg2p-farmer-registry` Helm chart.

## Summary

The Farmer Registry is deployed via `openg2p-farmer-registry`, a thin wrapper chart over the `openg2p-registry` platform chart with a pinned dependency and a values overlay. The wrapper owns no service templates — all API, worker, job, and ingress templates come from the subchart — but it does carry its own templates for an analytics and reporting layer (bulk sample generation, reporting-view refresh CronJobs, dashboard and map-content ConfigMaps, Superset service-account secret) which the platform chart has no concept of. Values split into `global.*` (shared settings propagated into subcharts automatically) and `registry.*` (subchart-specific settings nested under the alias). Five farmer-specific images extend matching platform base images via a two-line Dockerfile pattern; two platform images (Staff Portal UI, Beneficiary Portal API) are used as-is. The chart's Rancher `questions.yaml` is generated at packaging time from the pinned platform dependency, ensuring the form cannot drift from the pinned version.

## Key claims

- Chart repo: `github.com/OpenG2P/farmer-registry`, published to the `openg2p/charts` GitLab Helm registry.
- Chart is a wrapper with a pinned `openg2p-registry` dependency (alias `registry`); the pinned version is intentionally hardcoded and moved deliberately.
- All service templates, IAM/Keycloak wiring, and db-seed mechanisms come from the `openg2p-registry` subchart; the wrapper adds only analytics/reporting templates.
- Values that were `dbSeed.loadSampleData` on a direct platform install become `registry.dbSeed.loadSampleData` in the Farmer Registry chart because of the `registry` alias.
- Five farmer images (`staff-api`, `partner-api`, `celery`, `db-seed`, `sanity-tests`) are built in the `farmer-registry` repo; two images (`openg2p-registry-staff-ui`, `openg2p-registry-bene-api`) come from the platform and are used unchanged.
- Each farmer image is `FROM <platform-image>`, adds `pip install farmer-extension`, and sets `REGISTRY_EXTENSION_MODULE=openg2p_registry_farmer_extension` — the platform code is never vendored.
- The analytics templates own: `analytics-jobs.yaml`, `reporting-views-refresh.yaml`, `dashboard-bundle-configmap.yaml`, `maps-content-configmap.yaml`, `_maps-content.tpl`, `superset-service-account-secret.yaml`.
- `questions.yaml` is generated at packaging time: every non-`global.` platform variable is prefixed with `registry.`, and `questions.own.yaml` carries the analytics/maps questions that cannot be inherited.
- The partner-api enforces DCI requests via Partner Management (signature verification) and Consent Manager (`/validate` call clamping fields to consented scopes).
- Both `global.partnerSignatureValidationEnabled` and `global.consentEnforcementEnabled` default to `true` — the chart fails closed; disabling either is stamped into the DCI response header meta.
- Release-scoped naming (Keycloak client, MinIO buckets, keymanager app-id, AWE callback-secret) allows a Farmer Registry and another registry (e.g., National Social Registry) to coexist in the same namespace.
- Two version lines move independently: the Farmer Registry chart+images version (stamped per commit by CI) and the platform version (`RP_VERSION` in Dockerfiles + `openg2p-registry` dependency in `Chart.yaml`), which are hardcoded and updated together using `./scripts/bump-rp-version.sh`.
- A CI check fails the build if the two version lines drift.

## Terminology introduced

- **`openg2p-farmer-registry`** — the Helm chart that deploys the Farmer Registry; a wrapper over the platform chart.
- **`registry` alias** — the subchart alias under which all platform-chart values nest in the Farmer Registry's values hierarchy.
- **`questions.own.yaml`** — the file holding analytics/maps questions that cannot be inherited from the platform dependency; CI appends it to the generated `questions.yaml`.
- **`RP_VERSION`** — the environment variable in Dockerfiles that pins the platform base-image version; must stay in sync with the `openg2p-registry` dependency version in `Chart.yaml`.
- **`bump-rp-version.sh`** — the script that updates both `RP_VERSION` and the Chart.yaml dependency together.
- **`fr_rpt_*` views** — the reporting views specific to the Farmer Registry, refreshed by the `reporting-views-refresh.yaml` CronJob.
- **`openg2p-packaging@v1`** — the reusable CI action used by the central pipeline to build and publish the chart and images.

## Cross-references

- Platform registry chart (`openg2p-registry`) — the subchart this chart wraps; described in the Packaging & reference registry documentation.
- Partner Management (commons-services) — provides partner public keys for DCI signature verification.
- Consent Manager (commons-services) — the `/validate` decision point called by the partner-api.
- National Social Registry — can coexist in the same namespace due to release-scoped naming.
- Reporting views, Dashboards, Map drill-down — platform services that the analytics templates in this chart drive.
- Data seeding page (`data-seeding.md`) — covers the `db-seed` image behaviour.
- Sanity testing page (`sanity-testing.md`) — covers the `sanity-tests` image behaviour.
- Versions page (`versions/README.md`) — released versions and changelogs.
- OpenG2P Helm & Docker Versioning Strategy and CI documentation — authoritative rules for the CI version stamping.

## Notes for synthesis

- The two-version-line pattern (farmer version vs. platform version moving independently but always in sync via script + CI check) is a non-obvious operational constraint worth surfacing in any entity page for the Farmer Registry.
- The `global.*` vs `registry.*` split is a common source of misconfiguration; the entity or deployment guide page should call this out explicitly.
- The security-default note (both enforcement switches default `true`, fail-closed) is load-bearing for any security or compliance synthesis pass.
- The wrapper-not-values-file rationale (Rancher catalogue entry, branding, version line) is the kind of design decision that belongs in a Rationale section of an entity page.
