---
title: National Social Registry — Deployment README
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
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: 89133c7cc30a628f28b6f95c0f7dc4fb30a2889c6148b2eed6948cb951f29b73
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/national-social-registry/deployment
---
## Origin

GitBook page at `products/registry/national-social-registry/deployment/README.md`, part of the OpenG2P documentation for the National Social Registry product.

## Summary

The National Social Registry (NSR) is a thin domain extension of the OpenG2P Registry Platform rather than a standalone registry. It follows a three-layer packaging model — code, deployment, and tests — where the platform supplies the reusable base and the NSR repository contributes only domain-specific additions (Individual and Household registers, schemas, seed metadata, a wrapper Helm chart, and field-specific sanity tests). The platform version is pinned in exactly two places — `RP_VERSION` in the Dockerfiles and the `openg2p-registry` dependency version in `Chart.yaml` — so they move together without duplication. Deployment is via a wrapper chart (`openg2p-nsr`) installable through Rancher or Helm CLI; prerequisites include commons-services being healthy, especially the Approval Workflow Engine (AWE), since the `db-seed` hook Job blocks on AWE before the install can proceed. Post-install verification involves checking ordered hook Jobs and reviewing sanity Job logs.

## Key claims

- The NSR is explicitly **not** built from scratch; it extends `openg2p-registry` via a wrapper chart and a thin `FROM`-image module (`nsr-extension`) selected at runtime via the `REGISTRY_EXTENSION_MODULE` env var.
- Platform version is pinned in two places that must move together: `RP_VERSION` in each Dockerfile and the `openg2p-registry` dependency version in the wrapper chart's `Chart.yaml`.
- The `openg2p-nsr` Helm chart is a wrapper: a pinned dependency plus a values overlay, with templates only for the analytics/reporting layer.
- Commons-services (Keycloak, master-data, Consent Manager, Partner Management, AWE, Audit Manager) are not bundled; they are prerequisites reached through `global.*` URLs.
- The `db-seed` hook Job waits for AWE to be healthy; if AWE is down, `db-seed` blocks, Helm's install timeout expires, and the release is marked failed before the sanity Job is ever created.
- Hook Jobs run in a defined order: `db-seed` → sanity seeds → `iam-register` → `sanity` → (optional) `bulk-sample` → `reporting-views` → `dashboards`. Helm stops at the first failure.
- The configuration form in Rancher inherits platform-level settings from the pinned dependency — they appear under the `registry` key and never drift because they are not duplicated.
- For production: `global.partnerSignatureValidationEnabled` and `global.consentEnforcementEnabled` must remain on (default); sample-data loaders must be turned off.
- Teardown requires a dedicated script (`scripts/uninstall-registry.sh`) because `helm uninstall` alone leaves behind hook Jobs, PVCs, and secrets marked `resource-policy: keep`.
- Source repository is at `github.com/OpenG2P/national-social-registry`; Helm chart published to the `openg2p/charts` GitLab Helm registry.

## Terminology introduced

- **nsr-extension** — the NSR domain module loaded into the platform's runtime images via `REGISTRY_EXTENSION_MODULE`; contributes Individual and Household registers, sub-registers, schemas, services, and seed metadata.
- **openg2p-nsr** — the NSR wrapper Helm chart; a pinned `openg2p-registry` dependency plus a values overlay plus analytics/reporting templates.
- **RP_VERSION** — the environment variable in the NSR Dockerfiles that pins the platform base-image tag.
- **commons-services** — the shared service layer (Keycloak, master-data, Consent Manager, Partner Management, AWE, Audit Manager) that the NSR depends on but does not bundle.
- **db-seed Job** — the first hook Job in the install sequence; waits for AWE before running and seeds the registry database.

## Cross-references

- OpenG2P Registry Platform (the base being extended)
- Registry Platform Deployment and Extension documentation
- Approval Workflow Engine (AWE) — a commons-service that db-seed blocks on
- Consent Manager — commons-service governing PII egress
- Partner Management — commons-service
- Keycloak — IAM, part of commons-services
- Sanity testing page for NSR
- Helm chart detail page for NSR
- Data seeding detail page for NSR

## Notes for synthesis

- The two-place version pinning rule (Dockerfile + Chart.yaml) is a key operational constraint for maintainers; worth surfacing in the entity page for NSR.
- The AWE health dependency causing install failure is a non-obvious failure mode — not obvious from reading either the NSR or AWE documentation in isolation.
- The source explicitly defers detail on Helm chart configuration, data seeding, and sanity testing to sibling pages; the entity page should link to those source pages once ingested.
- Production safety flags (`partnerSignatureValidationEnabled`, `consentEnforcementEnabled`) failing closed is a security-relevant default; worth preserving in any entity or playbook page.
