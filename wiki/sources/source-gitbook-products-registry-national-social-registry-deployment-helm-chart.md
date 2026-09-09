---
title: NSR Helm Chart — openg2p-nsr wrapper and overlay
type: source
slug: >-
  source-gitbook-products-registry-national-social-registry-deployment-helm-chart
sources:
  - gitbook/products/registry/national-social-registry/deployment/helm-chart.md
related: []
tags:
  - helm
  - national-social-registry
  - deployment
  - registry
  - nsr
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: 8106ae07810d9c2db2f16adb6664f620a85eed69b99905837524d6c32c51daf2
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/national-social-registry/deployment/helm-chart
---
## Origin

GitBook page at `gitbook/products/registry/national-social-registry/deployment/helm-chart.md`, documenting the `openg2p-nsr` Helm chart structure, values, and versioning strategy.

## Summary

The `openg2p-nsr` Helm chart is a thin wrapper around the platform `openg2p-registry` chart, supplying NSR-specific images, a values overlay, and a small set of analytics/reporting templates that the platform chart has no concept of. It owns no service templates of its own — every API, worker, job, and ingress comes from the pinned `openg2p-registry` subchart dependency (alias `registry`). Seven components are deployed: five use NSR-built images (Staff Portal API, Partner API, Celery worker, DB seed, sanity tests) and two use platform images directly (Staff Portal UI, Beneficiary Portal API). Each NSR backend image is minimal — it `FROM`s the matching platform base image, installs `nsr-extension` via pip, and sets `REGISTRY_EXTENSION_MODULE`. The Rancher `questions.yaml` is generated at packaging time from the pinned subchart, with NSR-specific analytics and map questions appended from `questions.own.yaml`.

## Key claims

- `openg2p-nsr` declares `openg2p-registry` as a pinned subchart dependency with the alias `registry`; the chart version is hardcoded and changed deliberately, never by CI automation alone.
- The wrapper owns no service templates; all service, IAM, db-seed, and sanity-suite templates come from the subchart.
- NSR adds its own templates only for the analytics/reporting layer: `analytics-jobs.yaml`, `reporting-views-refresh.yaml`, `dashboard-bundle-configmap.yaml`, `maps-content-configmap.yaml`, and `superset-service-account-secret.yaml`.
- NSR backend images (`openg2p-nsr-staff-api`, `openg2p-nsr-partner-api`, `openg2p-nsr-celery`, `openg2p-nsr-db-seed`, `openg2p-nsr-sanity-tests`) each extend the corresponding platform base image with only `pip install nsr-extension` and one env var; platform code is never vendored.
- Values are split by scope: `global.*` propagates into subcharts automatically and holds shared settings (hostnames, DB, Keycloak, CM/PM/AWE/Audit URLs, enforcement switches); `registry.*` holds component-specific settings (images, toggles, dbSeed, sanity, idgenerator) and nests under the subchart alias.
- `global.partnerSignatureValidationEnabled` and `global.consentEnforcementEnabled` both default to `true` — the chart fails closed; bypassing either opens PII egress and is logged in the DCI response header.
- Release-scoped naming (Keycloak client, MinIO buckets, keymanager app-id, AWE callback-secret id all derive from `{{ .Release.Name }}`) allows an NSR and a Farmer Registry to coexist in the same namespace.
- Two version lines move independently: the NSR version (chart + five NSR images, stamped per commit by CI) and the platform version (RP_VERSION in Dockerfiles + the `openg2p-registry` dependency version in Chart.yaml); they must stay in sync and `bump-rp-version.sh` is the authoritative tool to move them together.
- The Rancher `questions.yaml` is generated at packaging time from the pinned subchart; NSR-specific questions for `analytics.*` and `mapsContent.*` live in `questions.own.yaml` and CI appends them, preventing form drift from the pinned version.
- Functional-ID pools are set in the overlay: `individual` (12 digits) and `household` (10 digits).

## Terminology introduced

- `openg2p-nsr` — the Helm chart wrapping the platform registry chart for the National Social Registry variant; published to `openg2p/charts` GitLab Helm registry.
- `openg2p-registry` — the platform Helm chart that `openg2p-nsr` depends on; owns all service, IAM, worker, and ingress templates.
- `registry.*` alias — the Helm values namespace under which all subchart-owned settings nest in the NSR chart.
- `global.*` — shared Helm values that Helm propagates into subcharts automatically; used for cross-cutting settings like hostnames and enforcement switches.
- `global.registryVariant: nsr` — the flag that marks a deployment as the NSR variant within the platform chart.
- `nsr-extension` — the Python package installed on top of platform base images to make them NSR-specific.
- `REGISTRY_EXTENSION_MODULE` — environment variable telling the platform runtime which extension module to load (`openg2p_registry_nsr_extension`).
- `questions.own.yaml` — NSR-specific Rancher configuration questions (for analytics and map settings) that CI appends to the generated `questions.yaml` at packaging time.
- `bump-rp-version.sh` — the script that updates `RP_VERSION` in Dockerfiles and the `openg2p-registry` dependency version in `Chart.yaml` together, keeping the two in sync.
- `nsr_rpt_*` views — the NSR reporting views refreshed by the `reporting-views-refresh.yaml` CronJob.

## Cross-references

- National Social Registry (openg2p-nsr) — the product this chart deploys.
- Registry platform chart (openg2p-registry) — the subchart this wraps.
- Farmer Registry — mentioned as a coexistence partner in the same namespace.
- Partner Management (PM) service — source of partner public keys for DCI envelope signature verification.
- Consent Manager (CM) service — decision point called by the partner-api to clamp fields to consented scopes.
- Commons Services — the upstream that hosts PM and CM.
- Keycloak / IAM — wired via platform chart mechanisms; client name is release-scoped.
- MinIO — object storage whose bucket names are release-scoped.
- Keymanager — app-id is release-scoped.
- Superset — receives dashboard bundles from `dashboard-bundle-configmap.yaml`.
- AWE (Async Worker Engine) — callback-secret id is release-scoped.
- DCI (Data Exchange/Digital Convergence Initiative) protocol — the partner-api is the DCI policy-enforcement point.
- OpenG2P central pipeline — CI system that builds and versions chart and images.
- Reporting views, Dashboards, Map drill-down — platform analytics features whose NSR deployment hooks are owned by this chart.

## Notes for synthesis

- The GitBook hint says "New home: GitLab" but all URLs in the page point to `github.com/OpenG2P/national-social-registry`. This is likely a documentation error in the hint text; treat GitHub as the authoritative location.
- The source makes the analytics/reporting templates (Superset dashboards, `nsr_rpt_*` views, map drill-down) a key differentiator of this chart versus a bare platform chart. Entity synthesis for NSR should note these as NSR-owned capabilities absent from the platform chart.
- The platform version pinning model (two independent version lines, one per-commit and one deliberate) is architecturally significant: it means an NSR deployment can lag behind the latest platform release and must be explicitly bumped. Synthesis should surface this as a versioning risk/decision point for operators.
- The source confirms that the `questions.yaml` generation approach prevents subchart settings from being exposed under wrong key names in Rancher UI — a usability design decision worth capturing in any entity page covering NSR deployment.
