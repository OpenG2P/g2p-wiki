---
title: 'Disability Registry: Deploying on Rancher'
type: source
slug: source-gitbook-products-registry-disability-registry-deployment-rancher
sources:
  - gitbook/products/registry/disability-registry/deployment/rancher.md
related: []
tags:
  - disability-registry
  - deployment
  - rancher
  - helm
  - kubernetes
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: afdf8c04d324037adb48972a0bbb011a88cbec4e15aa2bb3f99161f3573c3664
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/disability-registry/deployment/rancher
---
## Origin

GitBook page at `gitbook/products/registry/disability-registry/deployment/rancher.md`, part of the OpenG2P Disability Registry deployment documentation.

## Summary

This page describes how to install the Disability Registry from the OpenG2P Helm catalogue via the Rancher UI. It covers prerequisites (a healthy commons-services stack is mandatory before install), the step-by-step Rancher install flow, the minimum and production-safe Helm values to set, how to verify a successful install via Kubernetes Job statuses, and how to cleanly uninstall using the provided teardown script. The Disability Registry bundles no shared services — Keycloak, Master Data, Consent Manager, Partner Management, AWE, Audit Manager, and Superset all come from commons-services and are reached via `global.*` URLs.

## Key claims

- commons-services must be healthy before installing the registry; the `db-seed` Job blocks waiting for AWE, and if AWE is down the install times out before the sanity Job is created.
- The chart inherits its configuration form from the pinned `openg2p-registry` dependency at packaging time; platform settings appear under the `registry` key; four analytics-specific questions (`reporting views`, `refresh schedule`, `dashboards`, `maps`) are the Disability Registry chart's own.
- Minimum required value for any environment is `global.registryHostname`.
- Two db-seed flags are non-optional in production: `dbSeed.enabled: true` and `loadTemplates: true` — without DCI templates, every partner search returns an empty 200.
- The registry mints functional IDs under a single pool named `personwithdisability` (12-digit length); extra pools visible after install are inherited from parent/subchart defaults and are harmless empty tables.
- A healthy install results in five Jobs/CronJobs: `db-seed` (Complete), `iam-register` (Complete), `sanity` (Complete, 12 passed), `dr-reporting-views` (Complete), `dr-dashboards` (Complete, 7 dashboards). The `dr-reporting-views-refresh` resource is a CronJob (not a Job) and shows no runs immediately after install.
- `helm uninstall` leaves PVCs, the database, MinIO buckets, and Keycloak clients; the `./scripts/uninstall-registry.sh` teardown script performs a clean removal.
- Sandbox namespaces must never be promoted to production — demo records cannot be cleanly separated afterwards.
- Three-part version strings (`1.2.0`) are frozen releases; `-develop` versions are rolling and require enabling pre-release visibility.

## Terminology introduced

- **commons-services** — the shared-services Helm release that provides Keycloak, Master Data, Consent Manager, Partner Management, AWE, Audit Manager, and Superset; a prerequisite for any registry install.
- **country pack** — a geography and national code-list dataset loaded into the Master Data Service via the `openg2p-master-data` chart's `geoSeed.countryPack` value; not seeded by the registry chart itself.
- **AWE (Approval Workflow Engine)** — a commons-services component that the `db-seed` Job waits on during install.
- **db-seed Job** — a Kubernetes Job run at install time that seeds registry metadata, DCI templates, and optional demo data; required (`enabled: true`) even in production.
- **sanity Job** — a post-install verification Job; expected to report `12 passed`.
- **dr-reporting-views** — an install-time Job that creates Superset reporting views for the Disability Registry.
- **dr-reporting-views-refresh** — a CronJob (hourly) that refreshes those views; distinct from the install-time Job.
- **personwithdisability** — the ID pool name used by the Disability Registry's functional-ID generator.

## Cross-references

- OpenG2P Registry platform chart (`openg2p-registry`) — parent dependency whose configuration questions are inherited.
- OpenG2P Master Data Service — provides geography and national code lists via the country pack.
- Keycloak — IAM provider reached through commons-services; registered via the `iam-register` Job.
- Consent Manager — commons-services component; enforcement toggled via `global.consentEnforcementEnabled`.
- Partner Management — commons-services component; partner signature validation toggled via `global.partnerSignatureValidationEnabled`.
- Superset — analytics platform reached through commons-services; dashboards and views set up by the two analytics Jobs.
- Disability Registry teardown script (`scripts/uninstall-registry.sh`) — referenced for clean removal.

## Notes for synthesis

- The assertion that `loadTemplates: true` is required and its absence causes empty-200 search results is a non-obvious production gotcha worth surfacing in any Disability Registry entity page.
- The commons-services dependency and AWE boot-order constraint is an install-time failure mode that would not be obvious from the chart values alone; worth noting in any deployment or operations entity page.
- The sandbox-to-production promotion prohibition is a strong operational rule that should be captured in playbook or operations guidance.
- No source URL for the Rancher catalogue repository is given; the exact chart version cadence (`0.0.0-develop.N`) implies a CI-driven versioning scheme but no further detail is provided.
