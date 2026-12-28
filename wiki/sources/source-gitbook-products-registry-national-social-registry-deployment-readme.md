---
title: National Social Registry — Deployment (GitBook)
type: source
slug: source-gitbook-products-registry-national-social-registry-deployment-readme
sources:
  - gitbook/products/registry/national-social-registry/deployment/README.md
related: []
tags:
  - national-social-registry
  - registry
  - deployment
  - helm
  - kubernetes
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: high
source_hash: 461dfae4cac358a23c79ca70afbb9da033006cf38d60db3c7e5715cb56e3bf25
source_urls:
  - >-
    https://docs.openg2p.org/products/registry/national-social-registry/deployment
---
## Origin

GitBook page at `gitbook/products/registry/national-social-registry/deployment/README.md`; source code referenced at [`github.com/OpenG2P/national-social-registry`](https://github.com/OpenG2P/national-social-registry).

## Summary

The National Social Registry (NSR) is not a standalone registry but a thin extension of the OpenG2P Registry Platform. It is packaged across three inherited layers — Code (a `nsr-extension` module selected at runtime via `REGISTRY_EXTENSION_MODULE`), Deployment (the `openg2p-nsr` wrapper Helm chart that pins and overlays `openg2p-registry`), and Tests (only NSR field-specific cases). The platform version is pinned in exactly two places that must move together: `RP_VERSION` in each Dockerfile and the `openg2p-registry` dependency version in `Chart.yaml`. Deployment requires a healthy `commons-services` stack (including AWE, Keycloak, Consent Manager, Partner Management, and Audit Manager) before install, because the `db-seed` Job blocks on AWE readiness. Installation is supported via Rancher UI or Helm CLI; teardown requires a dedicated uninstall script to remove hook Jobs, PVCs, and secrets marked `resource-policy: keep`.

## Key claims

- The NSR is a **thin extension** of the Registry Platform; the platform publishes the runnable Docker images and the `openg2p-registry` Helm chart; the NSR repository adds only the NSR domain layer.
- Three packaging layers: **Code** (`nsr-extension` module with Individual/Household registers, schemas, services, and seed metadata; selectable via `REGISTRY_EXTENSION_MODULE`), **Deployment** (`openg2p-nsr` wrapper chart — pinned dependency plus values overlay plus analytics/reporting templates), **Tests** (NSR field-specific tests only).
- Platform version is pinned in **two places that must move together**: `RP_VERSION` in each Dockerfile (base image tag) and the `openg2p-registry` dependency version in the wrapper chart's `Chart.yaml`. Nothing from the platform is vendored or copied.
- `commons-services` must be fully deployed before the NSR is installed; Keycloak, master-data, Consent Manager, Partner Management, AWE, and Audit Manager all come from `commons-services` and are accessed via `global.*` URLs.
- The `db-seed` Job **blocks on AWE health**; if AWE is down, `db-seed` stalls, Helm's install timeout expires, and the release is marked failed before the sanity Job is ever created.
- Installation via Rancher exposes the same configuration questions as the platform chart because they are inherited from the pinned `openg2p-registry` dependency at packaging time rather than duplicated.
- Helm CLI install requires `helm dependency update` before `helm install`; use `--devel` to resolve a moving `0.0.0-develop.N` version.
- Kubernetes Jobs run in a fixed order; a Job that never appears means an earlier one failed — the post-install check procedure starts with `kubectl get jobs`.
- `helm uninstall` leaves hook Jobs, PVCs, and secrets marked `resource-policy: keep`; a dedicated script ([`scripts/uninstall-registry.sh`](https://github.com/OpenG2P/national-social-registry/blob/develop/scripts/uninstall-registry.sh)) removes all remnants including registry databases.
- Production security flags `global.partnerSignatureValidationEnabled` and `global.consentEnforcementEnabled` are **on by default** and the chart "fails closed" — they govern PII egress.
- Sample-data loaders (`registry.dbSeed.loadSampleData`, `loadImages`) must be turned **off** before going to production.
- Helm chart is published to the OpenG2P Helm repository at [`helm/openg2p-nsr`](https://github.com/OpenG2P/national-social-registry/tree/develop/helm/openg2p-nsr); Docker images are tagged `openg2p/openg2p-nsr-<name>`.

## Terminology introduced

- **`nsr-extension`** — the NSR domain code module added on top of the Registry Platform runtime.
- **`REGISTRY_EXTENSION_MODULE`** — environment variable that selects which extension module the platform runtime loads at startup.
- **`RP_VERSION`** — Dockerfile variable holding the base platform image tag; must stay in sync with the chart dependency version.
- **`openg2p-nsr`** — the NSR wrapper Helm chart; a pinned dependency on `openg2p-registry` plus values overlay and analytics/reporting templates.
- **`openg2p-registry`** — the Registry Platform's Helm chart, owned and published by the platform.
- **`commons-services`** — the shared-services deployment layer that provides Keycloak, Consent Manager, Partner Management, AWE, Audit Manager, and master-data to any registry deployment.
- **AWE (Approval Workflow Engine)** — shared service from `commons-services` whose health is a prerequisite for the `db-seed` Job.
- **`db-seed` Job** — Kubernetes Job that seeds the registry database; blocks on AWE readiness.
- **`keycloak-init`** — Kubernetes Job that provisions the initial Keycloak credentials for the release.
- **`resource-policy: keep`** — Helm annotation that prevents `helm uninstall` from removing annotated resources (PVCs, secrets).

## Cross-references

- OpenG2P Registry Platform (Extension model)
- National Social Registry
- Keycloak
- Consent Manager
- Partner Management
- Approval Workflow Engine (AWE)
- Audit Manager
- Rancher UI
- OpenG2P Helm repository (`openg2p.github.io/openg2p-helm`)

## Notes for synthesis

- The extension/wrapper model (platform publishes artifacts; domain registries wrap them without vendoring) is a first-class architectural pattern; the entity page for National Social Registry and any Registry Platform entity page should both describe it.
- The two-point version pinning constraint (`RP_VERSION` in Dockerfiles + chart dependency version in `Chart.yaml`) is a known drift risk if the two are updated independently; the entity page should flag this.
- The AWE-dependency during `db-seed` is a non-obvious deployment constraint that surfaces only during installation; worth flagging in any playbook or deployment guide covering the NSR.
- Production security defaults (`partnerSignatureValidationEnabled`, `consentEnforcementEnabled` on; chart fails closed) are significant for anyone configuring a live deployment — the entity page should surface these.
- The source deliberately delegates detail to three sub-pages (Helm chart, Data seeding, Sanity testing); a full entity page should draw from all four.
