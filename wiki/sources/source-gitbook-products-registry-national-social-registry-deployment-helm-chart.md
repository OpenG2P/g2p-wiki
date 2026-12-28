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
  - packaging
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: high
source_hash: 7e1ae9ad42afd10173eb0f112b8faaa783082b4775edfbb221ad1d9672c76a9b
source_urls:
  - >-
    https://docs.openg2p.org/products/registry/national-social-registry/deployment/helm-chart
---
## Origin

GitBook documentation page at `gitbook/products/registry/national-social-registry/deployment/helm-chart.md`, derived from source code at [github.com/OpenG2P/national-social-registry](https://github.com/OpenG2P/national-social-registry), chart path [`helm/openg2p-nsr`](https://github.com/OpenG2P/national-social-registry/tree/develop/helm/openg2p-nsr).

## Summary

The `openg2p-nsr` Helm chart deploys the National Social Registry as a thin wrapper over the `openg2p-registry` platform chart. It owns no service templates — all APIs, workers, jobs, and ingresses come from the platform subchart — but carries a deliberately small values overlay (images, variant flag, ID generator pools, sanity settings) and its own analytics/reporting templates for capabilities the platform has no concept of. Both DCI signature validation and consent enforcement default to `true` (fail-closed). Two version lines move independently but must stay coupled via CI: the NSR version (chart + five NSR images) and the platform version (`RP_VERSION` in Dockerfiles + the pinned `openg2p-registry` dependency in `Chart.yaml`).

## Key claims

- The chart is published to the OpenG2P Helm repository at `https://openg2p.github.io/openg2p-helm` and declares `openg2p-registry` as a pinned dependency aliased as `registry`; subchart values therefore nest under `.Values.registry.*`.
- NSR backend images are intentionally thin: each is a `FROM <platform-image>` plus `pip install nsr-extension` plus the environment variable `REGISTRY_EXTENSION_MODULE=openg2p_registry_nsr_extension`; platform code is never vendored.
- The five NSR-built images are: `openg2p-nsr-staff-api`, `openg2p-nsr-partner-api`, `openg2p-nsr-celery` (one image, role selected by `CELERY_APP`), `openg2p-nsr-db-seed`, and `openg2p-nsr-sanity-tests`. Staff Portal UI and Beneficiary Portal API use unmodified platform images.
- The chart carries its own templates only for the analytics/reporting layer: `analytics-jobs.yaml`, `reporting-views-refresh.yaml`, `dashboard-bundle-configmap.yaml`, `maps-content-configmap.yaml`, and `superset-service-account-secret.yaml`; these are driven by `analytics.*` and `mapsContent.*` values not present in the platform chart.
- The chart ships no `questions.yaml` directly; the Rancher configuration form is generated at packaging time from the pinned platform dependency — every non-`global.*` variable is prefixed with `registry.` — so the form cannot drift from the pinned version. NSR-only questions live in `questions.own.yaml` and are appended by CI.
- `global.partnerSignatureValidationEnabled` and `global.consentEnforcementEnabled` both default to `true`; disabling either is a deliberate PII-egress risk and is stamped into every DCI response header.
- `global.consentDataController` must match the `data_controller` identifier used in Partner Management scope policies for this registry; defaults to `global.registryVariant` (`nsr`).
- Two version lines must move as a pair: `RP_VERSION` in the Dockerfiles and the `openg2p-registry` dependency version in `Chart.yaml`; CI fails if they drift. The helper script is [`./scripts/bump-rp-version.sh`](https://github.com/OpenG2P/national-social-registry/blob/develop/scripts/bump-rp-version.sh).
- Multiple registry variants can coexist in one namespace because release-name scoping is applied to the Keycloak staff client, S3 buckets, keymanager app-id, and AWE callback-secret id.
- Functional-ID pools configured by default: `individual` (12 digits) and `household` (10 digits) under `registry.idgenerator...idTypes`.

## Terminology introduced

- **`openg2p-nsr`** — the NSR-specific Helm chart; a thin wrapper over the platform chart.
- **`openg2p-registry`** — the platform Helm chart declared as a subchart dependency.
- **`registry` alias** — the Helm dependency alias; NSR's platform overrides nest under `.Values.registry.*`.
- **`RP_VERSION`** — the platform image version pinned in NSR Dockerfiles; must stay in sync with the `openg2p-registry` chart version.
- **[`bump-rp-version.sh`](https://github.com/OpenG2P/national-social-registry/blob/develop/scripts/bump-rp-version.sh)** — the script used to update the platform version across Dockerfiles and `Chart.yaml` together.
- **`questions.own.yaml`** — NSR-specific Rancher questions for capabilities the platform chart does not own (analytics, map content); appended by CI to the generated `questions.yaml`.
- **`nsr_rpt_*` views** — NSR-specific reporting views refreshed by the `reporting-views-refresh.yaml` CronJob.
- **`global.registryVariant`** — Helm global flag identifying which registry variant is deployed; set to `nsr` by this chart.
- **`global.consentDataController`** — the data-controller ID sent to the Consent Manager on every `/validate` call; must match the partner scope policies in Partner Management.
- **`REGISTRY_EXTENSION_MODULE`** — environment variable read by the platform image to load the NSR extension at startup.

## Cross-references

- National Social Registry (the product being deployed)
- Platform registry chart (`openg2p-registry`) — the subchart this chart wraps
- Partner Management — commons-services component supplying partner public keys and access policies; called by the partner-api
- Consent Manager — commons-services component providing the `/validate` endpoint; called by the partner-api to clamp DCI responses
- Farmer Registry — sibling registry that can coexist in the same namespace
- DCI (Data and Credential Infrastructure) — the protocol the partner-api implements
- Keycloak / IAM — wired via subchart; this chart sets `registry.iamRegister.applicationDescription`
- Superset — analytics/dashboard platform; credentials and import driven by the analytics templates this chart owns
- Staff Portal API, Partner API, Celery worker, DB seed, Staff Portal UI, Beneficiary Portal UI — the deployed components
- OpenG2P central CI pipeline and `openg2p-packaging@v1` — the versioning and build system

## Notes for synthesis

- The fail-closed default for both `consentEnforcementEnabled` and `partnerSignatureValidationEnabled` is a notable security design decision worth surfacing in any entity page for the NSR or the partner-api.
- The thin-wrapper / extension-module pattern (platform image + `pip install <extension>`) is the canonical way NSR customises the platform; this pattern likely applies to other registry variants (Farmer Registry, etc.) and is worth capturing in a concept or comparison page.
- The version-coupling enforcement (CI fails if `RP_VERSION` and the chart dependency drift) is an operational constraint that should appear in any deployment or CI documentation for NSR.
- The generated `questions.yaml` pattern (derived from the pinned subchart at packaging time, not shipped statically) is architecturally unusual and worth noting in any entity page covering the packaging/release process.
- The source references `packaging-and-reference-registry.md` and several reporting pages (`reporting-views.md`, `dashboards.md`, `map-drill-down.md`) as deeper reading; those documents may contain additional details about the platform chart's contents and analytics layer.

## Links in the source

- [.github/workflows/build-publish.yml](https://github.com/OpenG2P/national-social-registry/blob/develop/.github/workflows/build-publish.yml)
