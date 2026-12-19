---
title: 'Farmer Registry: Deployment'
type: source
slug: source-gitbook-products-registry-farmer-registry-deployment-readme
sources:
  - gitbook/products/registry/farmer-registry/deployment/README.md
related: []
tags:
  - farmer-registry
  - deployment
  - helm
  - rancher
  - kubernetes
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 768c7cb8fb4c75e1d9259afac6eee22f1885a9a4a73172b1124cecb41fa4d95d
source_urls:
  - 'https://docs.openg2p.org/latest/products/registry/farmer-registry/deployment'
---
## Origin

GitBook page at `gitbook/products/registry/farmer-registry/deployment/README.md` — the official deployment guide for the Farmer Registry, covering prerequisites, installation order, Rancher form choices, post-install checks, and uninstall.

## Summary

The Farmer Registry deploys on top of commons-base and commons-services; it bundles no shared services of its own. Installation follows a fixed four-step order: infrastructure setup, environment creation, commons stack, then the registry chart itself. The Rancher form exposes choices for domain, sample data, verifiable credentials, and AWE approver password; a small set of additional settings (Superset requirement, consent data controller ID, consent subject ID type mapping) are only configurable via YAML. A successful install requires both the app status showing **Deployed** and every Kubernetes Job reaching **1/1** completion. The guide calls out several production-readiness requirements: keep partner signature verification and consent enforcement on, never promote a demo namespace, and always install fresh for production.

## Key claims

- commons-base and commons-services must be installed and healthy before the Farmer Registry chart is applied.
- commons-services must have the `agriculture` dataset theme enabled and AWE installed; the db-seed Job waits for AWE and will block indefinitely if AWE is down.
- Three commons-services components are required for partner/consent functionality: Partner Management, Consent Manager, and (for farmer credentials) eSignet, Inji Certify, and Inji Verify.
- The Rancher install timeout must be manually set to 1200 seconds; the default 600 seconds is often too short for a first install.
- **Deployed** status in Rancher is not sufficient to confirm success — all Jobs of the release must also show **1/1**.
- The release name becomes part of hostnames and the database name, allowing multiple registries to share a namespace.
- Three-digit chart versions are frozen; `0.0.0-develop.N` versions are moving and require **Show pre-release versions** to be visible.
- `global.consentDataController` defaults to `farmer-registry`; changing it affects every consent scope ID across all partner policies.
- `global.consentSubjectIdTypes` maps the identifier type used in DCI searches to the type expected by the Consent Manager (default `{UIN: FAYDA_FAN}`).
- `helm uninstall` does not clean up the database, PVCs, IAM rows, or Superset dashboards; a dedicated uninstall script with `--dry-run` support is provided.
- The shipped AWE approval policies (`awe_meta_data/`) reference demo staff (`alex.carter`, `nina.patel`) and are only loaded with sample data; production must replace them.

## Terminology introduced

- **commons-base** / **commons-services** — the two OpenG2P shared Helm charts that must precede any domain registry install.
- **db-seed Job** — a Kubernetes Job that seeds the registry database; it waits on AWE availability before proceeding.
- **AWE (Approval Workflow Engine)** — the commons-services component handling change-request approval flows.
- **Load Sample Data** / **Load Sample Images** — install-time flags that seed demo farmer records; must be off for production.
- **Verifiable Credentials (Agent Portal)** — an optional feature in the chart that issues farmer credentials via eSignet and Inji Certify; enabled by default.
- **AWE Approver User Password** — the initial password for demo staff users (change-request approvers); only relevant when sample data is loaded.
- `global.consentDataController` — Helm value that sets the data controller ID used to namespace consent scope policies.
- `global.consentSubjectIdTypes` — Helm value mapping DCI search identifier types to Consent Manager identifier types.
- **sanity Job** — a post-install Kubernetes Job whose log confirms the registry is functioning correctly.

## Cross-references

- Farmer Registry overview (parent README)
- OpenG2P Commons Helm Chart (commons-base and commons-services)
- Registry deployment guide (domain registry packaging and Kubernetes Jobs reference)
- AWE (Approval Workflow Engine)
- Partner Management module
- Consent Manager module
- eSignet identity provider
- Inji Certify / Inji Verify (verifiable credentials stack)
- Superset (analytics dashboards)
- Agent Portal feature
- Consent-aware data sharing feature
- Data seeding guide

## Notes for synthesis

- The guide cross-links heavily to the base Registry deployment page for shared concepts (Kubernetes Jobs list, successful install definition, packaging). Entity pages for Farmer Registry and Registry should capture this inheritance relationship.
- The `global.consentSubjectIdTypes` default (`{UIN: FAYDA_FAN}`) implies a FAYDA (Ethiopian national ID) context as the reference deployment; this is worth flagging as a country-specific default in any entity or concept page about consent integration.
- The warning about never promoting a demo namespace to production is a strong operational constraint worth surfacing in any playbook covering Farmer Registry deployment.
