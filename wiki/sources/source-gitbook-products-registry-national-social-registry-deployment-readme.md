---
title: National Social Registry Deployment README
type: source
slug: source-gitbook-products-registry-national-social-registry-deployment-readme
sources:
  - gitbook/products/registry/national-social-registry/deployment/README.md
related: []
tags:
  - registry
  - nsr
  - deployment
  - kubernetes
  - helm
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: d6de50ac8276386d9f6e668e62e0f4c9387af2e95f667ceca456142b1c15a489
source_urls:
  - https://docs.openg2p.org/products/registry/national-social-registry/deployment
---
## Origin

GitBook page at `gitbook/products/registry/national-social-registry/deployment/README.md`, the top-level deployment guide for the National Social Registry (NSR).

## Summary

The National Social Registry is not a standalone registry; it is a thin extension of the OpenG2P Registry Platform, which publishes the Docker images and the `openg2p-registry` Helm chart. The NSR repository contributes only domain-specific additions — the `nsr-extension` module for Individual and Household registers, a wrapper Helm chart (`openg2p-nsr`) that pins the platform chart as a dependency and overlays NSR values, and field-specific sanity tests. The platform version is pinned in two coordinated locations: `RP_VERSION` in the Dockerfiles and the dependency version in `Chart.yaml`. Deployment is via Rancher UI (recommended) or Helm CLI, with commons-services (Keycloak, Consent Manager, Partner Management, AWE, Audit Manager) as a hard prerequisite since the registry bundles none of the shared services. A db-seed Job depends on AWE being healthy; if AWE is down, the Helm install will time out and fail before the sanity Job runs.

## Key claims

- The NSR is a wrapper/extension of the Registry Platform, not an independent registry; source code lives at [`github.com/OpenG2P/national-social-registry`](https://github.com/OpenG2P/national-social-registry).
- Three packaging layers exist: Code (thin `FROM`-image Dockerfiles loading `nsr-extension`), Deployment (wrapper `openg2p-nsr` chart with pinned dependency), and Tests (only NSR field-specific tests added).
- The platform version is pinned in exactly two places that must move together: `RP_VERSION` in each Dockerfile and the `openg2p-registry` dependency version in `Chart.yaml`.
- The `openg2p-nsr` Helm chart is published to the `openg2p/charts` GitLab Helm registry; Docker images are named `openg2p/openg2p-nsr-<name>`.
- commons-services must be fully healthy before NSR installation; the AWE dependency is a hard blocking prerequisite for the db-seed Job.
- The Rancher installation inherits platform-chart configuration values via the pinned dependency — they are not duplicated, so they cannot drift.
- Three-digit chart versions are frozen; `-develop` versions are moving and require `--show-pre-release` / `--devel` flags.
- For production, `global.partnerSignatureValidationEnabled` and `global.consentEnforcementEnabled` must remain on (the chart fails closed by default); sample-data loaders must be turned off.
- `helm uninstall` does not clean up hook Jobs, PVCs, or secrets; the repo ships [`scripts/uninstall-registry.sh`](https://github.com/OpenG2P/national-social-registry/blob/develop/scripts/uninstall-registry.sh) to handle full teardown including registry databases.

## Terminology introduced

- **NSR extension** (`nsr-extension`) — the Python module added by the NSR repo; loaded at runtime via the `REGISTRY_EXTENSION_MODULE` environment variable.
- **openg2p-nsr** — the NSR's wrapper Helm chart; a pinned dependency on `openg2p-registry` plus an overlay and analytics/reporting templates.
- **RP_VERSION** — the Dockerfile environment variable that pins the base Registry Platform image tag for NSR builds.
- **commons-services** — the shared services bundle (Keycloak, master-data, Consent Manager, Partner Management, AWE, Audit Manager) that all registries depend on; deployed separately and referenced via `global.*` URLs.
- **db-seed Job** — a Kubernetes Job that seeds the database; depends on AWE health before running.
- **sanity Job** — a Kubernetes Job that runs post-install sanity tests; never created if an earlier Job in the fixed-order sequence fails.

## Cross-references

- OpenG2P Registry Platform — the base platform the NSR extends
- Registry Platform Extension documentation — described as the canonical place for the packaging model rationale
- OpenG2P National Social Registry repository ([`github.com/OpenG2P/national-social-registry`](https://github.com/OpenG2P/national-social-registry))
- Helm chart sub-page (`helm-chart.md`)
- Data seeding sub-page (`data-seeding.md`)
- Sanity testing sub-page (`sanity-testing.md`)
- Versions / CHANGELOG sub-page
- commons-services (Keycloak, Consent Manager, Partner Management, Approval Workflow Engine, Audit Manager)
- Rancher UI (deployment tooling)
- Kubernetes Jobs (referenced via platform deployment docs)

## Notes for synthesis

- The source deliberately defers the rationale for the extension/wrapper packaging model to the platform's Extension docs rather than repeating it here; synthesis of an NSR entity page should follow that pointer rather than re-deriving the rationale from this page alone.
- The fixed order of Kubernetes Jobs is referenced but not enumerated here — the source points to `registry/deployment/README.md#kubernetes-jobs` for the full list with NSR-specific column annotations.
- The production-safety flags (`partnerSignatureValidationEnabled`, `consentEnforcementEnabled`) are described as governing "real PII egress" and "failing closed" — this is a meaningful security design claim worth surfacing in an NSR entity page under rationale or state/lifecycle.
- No version numbers are given for the platform or chart; synthesis should not assert a specific version.

## Links in the source

- [helm/openg2p-nsr](https://github.com/OpenG2P/national-social-registry/tree/develop/helm/openg2p-nsr)
