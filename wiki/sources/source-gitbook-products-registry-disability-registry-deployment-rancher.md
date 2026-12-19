---
title: Deploying Disability Registry on Rancher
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
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: b304f5cf78c8bc6e089fb75ccfe04eec44895561460e1d493a0e9a15322bb7da
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/disability-registry/deployment/rancher
---
## Origin

GitBook page at `products/registry/disability-registry/deployment/rancher.md` — instructions for installing the OpenG2P Disability Registry via the Rancher UI using the OpenG2P Helm catalogue.

## Summary

The page describes how to install the Disability Registry on a Kubernetes cluster through the Rancher console. The registry carries no shared services of its own; it depends entirely on a pre-deployed `commons-services` stack (Keycloak, Master Data, Consent Manager, Partner Management, AWE, Audit Manager, Superset) reachable through `global.*` URLs. Installation follows the standard Rancher Apps flow: add the OpenG2P catalogue repository, select the chart, name the release, and customise Helm values before install. Configuration values are inherited from the pinned `openg2p-registry` platform chart dependency rather than duplicated, so they cannot drift from the platform. After install, five Jobs and one CronJob indicate success; uninstalling with `helm uninstall` alone leaves PVCs, the database, S3 buckets, and Keycloak clients behind, requiring a dedicated teardown script for a clean removal.

## Key claims

- `commons-services` must be deployed and healthy before installing the Disability Registry; if AWE is down, the `db-seed` Job blocks and the release fails before the sanity Job runs.
- The Disability Registry configuration form inherits its values from the pinned `openg2p-registry` subchart dependency — platform settings appear under the `registry` key; `global.*` settings are unchanged.
- Chart versions with the `-develop` suffix are moving targets; three-part semver versions (`1.2.0`) are frozen. Pre-release versions require "Show pre-release versions" to be ticked in Rancher.
- The release name scopes all resources, so multiple registry instances can share a namespace.
- For production, `dbSeed.enabled` must remain `true` because the metadata it uploads (including DCI templates) is what makes the registry functional; `loadSampleData` and `loadImages` should be `false`.
- `runE2e: true` should never be used in production.
- The registry mints functional IDs for a single register (`personwithdisability`), configured under `registry.idgenerator`. Helm map merging causes additional pools from parent and subchart defaults to appear; unused pools are harmless empty tables.
- A healthy install ends with `db-seed`, `iam-register`, `sanity`, `dr-reporting-views`, and `dr-dashboards` Jobs all in `Complete` state; `dr-reporting-views-refresh` is a CronJob that runs hourly and shows no pods immediately after install — this is expected.
- `helm uninstall` does not remove PVCs, the database, S3 buckets, or Keycloak clients; the repository's `scripts/uninstall-registry.sh` teardown script must be used for a clean removal.
- A sandbox namespace must never be promoted to production — demo records cannot be cleanly separated afterwards.

## Terminology introduced

- **commons-services** — the shared platform services stack (Keycloak, Master Data, Consent Manager, Partner Management, AWE, Audit Manager, Superset) that the Disability Registry depends on.
- **country pack** — geography and national code lists loaded into the Master Data Service via the `openg2p-master-data` chart's `geoSeed.countryPack` value; not seeded by the registry chart itself.
- **db-seed Job** — a Kubernetes Job that uploads registry metadata and DCI templates; `dbSeed.enabled: true` is required even in production.
- **sanity Job** — a post-install verification Job; `12 passed` in its log indicates a healthy install.
- **dr-reporting-views** / **dr-dashboards** — analytics Jobs that build Superset views and enable embedding on dashboards at install time.
- **dr-reporting-views-refresh** — a CronJob (not a Job) that refreshes reporting views hourly; shows no pods immediately after install.
- **personwithdisability** — the ID type name for the Disability Registry's functional-ID pool.
- **AWE** — Approval Workflow Engine, a commons-services component whose availability is a gate for the db-seed Job.

## Cross-references

- Disability Registry (OpenG2P product)
- OpenG2P Registry platform chart (`openg2p-registry`)
- commons-services deployment
- Master Data Service and country pack seeding
- Approval Workflow Engine (AWE)
- Consent Manager
- Partner Management
- Keycloak (IAM)
- Superset (analytics)
- DCI (Digital Convergence Initiative) templates

## Notes for synthesis

- The source is entirely operational (Rancher install steps); it carries no architectural rationale.
- The claim that `syncGeoWidgets: true` is "removed in the current registry platform — drop on upgrade" suggests the docs may trail the chart version; entity pages for the Disability Registry should flag this as potentially stale.
- The functional-ID pool section notes that Helm map merging causes undeclared pools to appear from parent/subchart defaults — this is a non-obvious Helm behaviour worth capturing in entity or deployment pages.
- No URL or chart version number is pinned in the source, so it cannot be used to verify which chart release this doc covers.
