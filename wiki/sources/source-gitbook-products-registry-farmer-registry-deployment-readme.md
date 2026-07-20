---
title: Farmer Registry Deployment README
type: source
slug: source-gitbook-products-registry-farmer-registry-deployment-readme
sources:
  - gitbook/products/registry/farmer-registry/deployment/README.md
related: []
tags:
  - farmer-registry
  - deployment
  - helm
  - kubernetes
  - rancher
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: high
source_hash: 0ceef93aa27b0bbcbc34c9e8a5e28835872df9a97f2bf8fa4cdcc9372c5691e9
source_urls:
  - 'https://docs.openg2p.org/latest/products/registry/farmer-registry/deployment'
---
## Origin

GitBook page at `gitbook/products/registry/farmer-registry/deployment/README.md` — the deployment overview for the Farmer Registry, covering prerequisites, installation via Rancher or Helm CLI, post-install checks, and production readiness guidance.

## Summary

The Farmer Registry is deployed on Kubernetes using a self-sufficient Helm chart (`openg2p-farmer-registry`) that requires no base registry chart as a prerequisite. Deployment depends on shared commons-services (Keycloak, master-data, Consent Manager, Partner Management, Approval Workflow Engine) being available in the environment; the chart points at these rather than bundling them. Installation is recommended via the Rancher UI but a Helm CLI path is also documented. Post-install, ordered hook Jobs run db-seed and a sanity suite automatically. Before going to production, two security flags (`partnerSignatureValidationEnabled`, `consentEnforcementEnabled`) must remain enabled and sample-data seeding flags must be disabled.

## Key claims

- The Helm chart `openg2p-farmer-registry` is self-sufficient — no base registry chart needs to be installed first.
- Commons-services (Keycloak, master-data, Consent Manager, Partner Management, Approval Workflow Engine) must already be deployed; the Farmer Registry does not bundle them.
- Three-digit chart versions are frozen; versions with a `-develop` suffix are moving (pre-release).
- Rancher hides pre-release versions by default — the "Show pre-release versions" toggle must be enabled to see `0.0.0-develop.N` builds.
- The installation name is free-form and scopes resources, allowing more than one registry instance to share a namespace.
- Only the ID Generator values typically need customisation; Consent Manager and Partner Management switches are on by default.
- Post-install hook Jobs run in order: `db-seed`, sanity seeds, then the `sanity` suite.
- The sanity suite reports results but is configured to never fail the install by default.
- `global.partnerSignatureValidationEnabled` and `global.consentEnforcementEnabled` must remain on in production — they govern PII egress and the chart fails closed.
- Sample-data seeding flags (`dbSeed.loadSampleData`, `loadImages`, `loadGeoData`) must be disabled before going to production.

## Terminology introduced

- **commons-services** — the set of shared services (Keycloak, master-data, Consent Manager, Partner Management, Approval Workflow Engine) that the Farmer Registry depends on but does not bundle.
- **self-sufficient Helm chart** — a chart that includes all Farmer Registry components and does not require a separate base chart installation.
- **db-seed** — a hook Job that seeds the database during install; controlled by flags including `dbSeed.loadSampleData`, `loadImages`, and `loadGeoData`.
- **sanity suite** — an in-cluster post-install test Job that verifies the deployment; never fails the install by default.
- **frozen version** — a three-digit chart version that does not change after release, as opposed to a moving `-develop` suffixed version.

## Cross-references

- Farmer Registry Helm chart details (components, dependencies, parameters, CM/PM integration)
- Farmer Registry data seeding (seed sources, db-seed image, seeding flags)
- Farmer Registry sanity testing (fixtures, test coverage, how to run)
- OpenG2P deployment architecture / deployment model
- Infrastructure setup and environment creation (operations/deployment)
- Consent Manager and Partner Management (commons-services)
- Keycloak and keycloak-init (identity provisioning)
- ID Generator (ID type configuration)

## Notes for synthesis

- The source explicitly states the chart "fails closed" on the two PII-egress flags — this is a meaningful security invariant worth surfacing in the entity page.
- The note that the install name is free-form and allows multiple registry instances to share a namespace hints at a multi-tenancy or multi-domain deployment pattern that may be worth investigating.
- No version number or chart version range is specified in this README; the sibling Helm chart page (`helm-chart.md`) likely carries that detail.
