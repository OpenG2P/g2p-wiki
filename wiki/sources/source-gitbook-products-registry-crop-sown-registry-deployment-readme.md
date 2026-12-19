---
title: 'Crop Sown Registry Deployment: Install Order and Jobs'
type: source
slug: source-gitbook-products-registry-crop-sown-registry-deployment-readme
sources:
  - gitbook/products/registry/crop-sown-registry/deployment/README.md
related: []
tags:
  - crop-sown-registry
  - deployment
  - kubernetes
  - helm
  - registry
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: c2909d07c2463ad1a3af31ecf009c5c9b9b73c86148edd9717bf9ea94b767c94
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/crop-sown-registry/deployment
---
## Origin

GitBook page at `gitbook/products/registry/crop-sown-registry/deployment/README.md`, part of the Crop Sown Registry product documentation.

## Summary

This page documents the deployment order and Kubernetes Job behaviour for the Crop Sown Registry. Installation follows a three-step sequence: infrastructure setup, OpenG2P commons (base then services), then the Crop Sown Registry itself. On install, four Kubernetes Jobs run — `db-seed`, `activity-samples`, `dashboards`, and a sanity check — loading reference data, sample seasons, and dashboards into the target namespace. The `db-seed` job is idempotent and handles upgrades by updating activity types and indicators in place, while Cluster screens require explicit upgrade scripts. A critical dependency exists: `db-seed` blocks on AWE (from commons-services), so a downed AWE will time out the entire install.

## Key claims

- Install order is: (1) infrastructure setup and environment creation, (2) `commons-base` then `commons-services` in the namespace, (3) Crop Sown Registry itself.
- The Farmer Registry is explicitly not a prerequisite for the Crop Sown Registry.
- `db-seed` loads registers, activity types, indicators, ODK mapping, Cluster screens, reporting views, and DCI templates; with "Load Sample Data" enabled, also two sample clusters, sample Cluster approval policies, and demo staff users.
- `activity-samples` runs only when "Load sample crop seasons" is enabled and records sample crop seasons.
- `dashboards` imports dashboards into the namespace's Superset, named after the release; disabled via `registry.dashboards.enabled: false`.
- The seed is idempotent: activity types, indicators, and ODK mapping are updated in place on upgrade.
- Cluster screens are inserted once and require an upgrade script for subsequent changes.
- Scripts in `meta_data/zz-upgrades/` run on every upgrade and change only what remains out of date.
- `db-seed` has a hard dependency on AWE from commons-services; if AWE is down, `db-seed` blocks, the install times out, and later Jobs are never created.
- Pre-1.0.0 installs are upgraded by `meta_data/zz-upgrades/`: adds a Programme Cluster Code field, enables ID generation, and updates Cluster screens and search; existing clusters keep their typed codes as Cluster IDs.

## Terminology introduced

- **db-seed** — Kubernetes Job that loads reference and seed data into the Crop Sown Registry on install and upgrade.
- **activity-samples** — Kubernetes Job that records sample crop seasons, conditional on "Load sample crop seasons" flag.
- **dashboards** — Kubernetes Job that imports dashboards into the namespace's Superset instance.
- **AWE** — a commons-services component that `db-seed` depends on; exact expansion not given in this source.
- **Programme Cluster Code** — a field added by the pre-1.0.0 upgrade path; distinct from Cluster ID but seeded from the same typed code.
- **Cluster screens** — UI/data screens for clusters, inserted once at install; changes require an explicit upgrade script.
- **Load Sample Data** — install-time flag enabling sample clusters, sample approval policies, and demo staff users.
- **Load sample crop seasons** — install-time flag enabling the `activity-samples` Job.

## Cross-references

- OpenG2P Commons Helm Chart (commons-base, commons-services)
- Crop Sown Registry overview and packaging (parent README)
- Crop Sown Registry Rancher deployment guide (rancher.md)
- Registry Kubernetes Jobs reference (shared with Farmer Registry / Registry module)
- Customisation guide for Cluster screens
- Infrastructure setup and environment creation documentation
- Superset (dashboard platform integrated into namespace)

## Notes for synthesis

- The AWE dependency and its blocking behaviour is a notable operational risk worth surfacing in any entity page for the Crop Sown Registry or OpenG2P Commons. The source does not expand the AWE acronym.
- The idempotency guarantee for `db-seed` and the one-time insertion behaviour for Cluster screens are a subtle distinction that operators need to understand for safe upgrades.
- The pre-1.0.0 migration path (Cluster ID generation, Programme Cluster Code) may be obsolete for most deployments now but is worth noting as a known upgrade invariant.
