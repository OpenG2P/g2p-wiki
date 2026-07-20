---
title: 'Farmer Registry Helm Chart — Components, Dependencies, and Versioning'
type: source
slug: source-gitbook-products-registry-farmer-registry-deployment-helm-chart
sources:
  - gitbook/products/registry/farmer-registry/deployment/helm-chart.md
related:
  - entity-farmer-registry
  - entity-registry-platform
  - entity-partner-management
  - entity-openg2p-helm
  - entity-postgres-init
  - entity-keycloak-init
  - entity-id-generator
tags:
  - helm
  - deployment
  - farmer-registry
  - ci
  - versioning
  - consent-management
  - partner-management
  - dci
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: high
source_hash: 9f2bd8bb1af3868ef0ffa903d15245acecf3ac696cdf36d802737b84d33a3675
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/farmer-registry/deployment/helm-chart
---
## Origin

GitBook page at `gitbook/products/registry/farmer-registry/deployment/helm-chart.md`, describing the `openg2p-farmer-registry` Helm chart published to the OpenG2P Helm repo.

## Summary

The `openg2p-farmer-registry` Helm chart is self-sufficient — it installs the entire registry stack without a base wrapper chart, because the registry-platform repo ships no chart of its own. It deploys seven components (five built in-repo, two platform images), pulls five dependency charts from the OpenG2P Helm repo, and wires into shared commons-services (Keycloak, Consent Manager, Partner Management, AWE, master-data) via `global.*` URL parameters rather than bundling them. Six ordered `post-install,post-upgrade` hook jobs handle seeding and sanity testing, with the sanity suite running last (weight 25) because its change-request tests require IAM roles to be registered first. Both Consent Manager enforcement and Partner Management signature validation default to enabled — the chart "fails closed" — and disabling either allows unclamped PII egress while logging a bypass signal in the DCI response header. Chart and image versions are derived purely from git (branch/tag plus commit count), images pin all platform dependencies to commit SHAs at build time via OCI labels, and release tags carry no `v` prefix.

## Key claims

- The chart is self-sufficient; registry-platform ships no Helm chart of its own, so there is no base registry chart to install first.
- Seven components are deployed: Staff Portal API, Partner API (DCI), Celery worker + beat producer, DB seed, Sanity, Staff Portal UI (platform image, not built in-repo), Beneficiary Portal API (platform image, not built in-repo).
- Backend images do not vendor the registry-platform code; they install `registry-platform` packages plus `farmer-extension` from pinned git refs at Docker build time.
- Five dependency charts are pulled from the OpenG2P Helm repo: `common`, `postgres-init`, `redis`, `openg2p-id-generator` (alias `idgenerator`), `keycloak-init`; all except `common` sit behind an `enabled` flag.
- Keycloak, master-data, Consent Manager, Partner Management, and AWE are not bundled; they are supplied via `global.*` URL parameters from commons-services.
- Six post-install/post-upgrade hook jobs run in weight order 10–25: `db-seed`, `sanity-pm-seed`, `sanity-cm-seed`, `sanity-data-seed`, `iam-register` (weights 19–20), then `sanity` (weight 25).
- The three `sanity-*-seed` jobs only render when `sanity.runE2e: true`, which is **off by default**; a normal install creates no test fixtures.
- The `sanity` job runs last (weight 25) because its change-request tests 403 if run before `iam-register` pushes the registry's roles into the IAM permissions catalog.
- Finished hook pods are retained via `hook-delete-policy: before-hook-creation` so their logs remain readable.
- By default `sanity.failOnError` is false, so the sanity job exits 0 even on test failure and never blocks an install.
- `global.partnerSignatureValidationEnabled` and `global.consentEnforcementEnabled` both default to `true` — the chart fails closed for PII protection.
- With consent enforcement disabled, the Consent Manager is never called and records are returned unclamped — every field the DCI template emits, to any caller.
- With signature validation disabled, the `signature` field is required but never inspected (any string passes).
- Either bypass is logged and stamped into the DCI response header meta under `signature_validation` / `consent_enforcement`.
- Multiple registries (e.g., Farmer Registry and National Social Registry) can coexist in one namespace because Keycloak clients, MinIO buckets, keymanager app-ids, and AWE callback-secret ids are all scoped to `{{ .Release.Name }}`.
- Chart and image version is derived purely from git: branch/tag plus `git rev-list --count HEAD`; no version file in the working tree is consulted.
- Release tags are bare versions (`1.0.0`, no `v` prefix); a release-line branch (`1.0`) publishes RC builds until a commit is tagged.
- Each image build pins `REGISTRY_PLATFORM_REF`, `FASTAPI_COMMON_REF`, `IAM_CORE_REF`, and `OPENG2P_DATA_BRANCH` to commit SHAs before building, and records each pin as an `org.openg2p.pin.<arg>` OCI label on the image.

## Terminology introduced

- **`openg2p-farmer-registry`** — the Helm chart name for the Farmer Registry stack.
- **`farmer-extension`** — the repo-specific Python package installed on top of registry-platform packages inside backend images.
- **commons-services** — the shared deployment unit providing Keycloak, master-data, Consent Manager, Partner Management, and AWE; supplied externally, not bundled in this chart.
- **`sanity.runE2e`** — Helm values flag that controls whether e2e seed jobs and test fixtures are rendered (default: false).
- **`sanity.failOnError`** — Helm values flag to gate a deployment on the sanity suite result (default: false).
- **`global.partnerSignatureValidationEnabled`** — switch for DCI envelope signature verification against the partner's PM public key (default: true).
- **`global.consentEnforcementEnabled`** — switch for calling the Consent Manager PDP and clamping returned fields (default: true).
- **`global.registryCryptoBackend`** — selects partner-key backend: `partner-mgmt` | `keymanager` | `local`.
- **`hook-delete-policy: before-hook-creation`** — Helm hook retention policy keeping finished pods alive for log inspection.
- **`org.openg2p.pin.<arg>` OCI label** — records the exact commit SHA of each pinned platform dependency baked into an image.
- **`REGISTRY_PLATFORM_REF` / `FASTAPI_COMMON_REF` / `IAM_CORE_REF`** — Docker build ARGs resolved to commit SHAs before the image build.
- **fails closed** — security posture in which both CM enforcement and PM signature validation default to enabled, requiring explicit opt-out to bypass.
- **release-line branch** — a branch named after the minor version (e.g., `1.0`) that publishes RC builds until a commit is tagged as final.

## Cross-references

- Farmer Registry (the product and its GitHub repo)
- Registry Platform (`registry-platform` — the shared Python library; ships no chart)
- Staff Portal UI (platform image, separate repo)
- Beneficiary Portal API (platform image, separate repo)
- Partner Management (commons-services component; supplies partner public keys)
- Consent Manager (commons-services component; acts as PDP for DCI field clamping)
- Approval Workflow Engine (AWE) (commons-services component; seeded by db-seed job)
- IAM service (receives role–permission registrations from the `iam-register` hook)
- Keycloak / keycloak-init (bundled dependency chart, also a commons-services shared service)
- postgres-init (bundled dependency chart)
- redis (bundled dependency chart; Celery broker and result backend)
- openg2p-id-generator (bundled dependency chart; alias `idgenerator`)
- National Social Registry (cited as a co-deployment example in one namespace)
- OpenG2P central build/versioning/publish pipeline (`openg2p-packaging`)
- OpenG2P Helm repo (chart and dependency publication target)

## Notes for synthesis

- The fact that registry-platform ships no chart is load-bearing for the entity-registry-platform page: the platform is a pure Python library dependency, not a deployable unit.
- The "fails closed" posture and the specific egress risk when either switch is off (unclamped PII to any caller) should be surfaced in both entity-farmer-registry and any entity page for the Partner API.
- The hook weight ordering encoding a runtime dependency (iam-register → sanity) is a non-obvious operational constraint not visible from any single code file; the entity-farmer-registry page should carry it.
- The git-derived versioning strategy (bare tags, one version per commit, OCI pin labels) appears to be shared across all registry-family repos via the central `openg2p-packaging` pipeline — worth verifying in a cross-repo synthesis pass.
- The `global.registryCryptoBackend` selector (`partner-mgmt` | `keymanager` | `local`) implies at least two alternate key-management integration paths; the source does not elaborate on `keymanager` or `local` — gap for synthesis.
- The `pmSeedClientId` and `consentManagerAuthClientId` parameters exist only for the sanity e2e path; they are not needed for normal operation — synthesis should not treat them as required runtime config.
