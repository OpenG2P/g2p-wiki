---
title: Livestock Registry Deployment README
type: source
slug: source-gitbook-products-registry-livestock-registry-deployment-readme
sources:
  - gitbook/products/registry/livestock-registry/deployment/README.md
related: []
tags:
  - livestock-registry
  - deployment
  - kubernetes
  - helm
  - registry
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 5fa1ca109aedcb1ff9e768307eb4b870b00f33a0d3195fc6d33d687b3c3c3d2d
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/livestock-registry/deployment
---
## Origin

GitBook page at `products/registry/livestock-registry/deployment/README.md` in the OpenG2P documentation repository.

## Summary

This page documents the install order and Job behaviour for the Livestock Registry. It requires commons-base and commons-services (from the Commons Helm Chart) to be installed first, then the Livestock Registry itself via Rancher. No dependency on another registry exists because the owner's Farmer ID is validated by format only. On install, the platform runs Kubernetes Jobs (`db-seed`, `activity-samples`, `dashboards`) that seed all configuration, screens, forms, event types, templates, and optionally sample data. The seed is idempotent so upgrades update existing records in place rather than re-inserting them.

## Key claims

- Install order is: infrastructure setup → environment creation → commons-base → commons-services → Livestock Registry.
- No other registry is needed as a prerequisite; the Farmer ID link is format-validated only.
- To expose animals through the Exchange, the registry is added to a use case after install via the "Adding a Registry" flow.
- `db-seed` loads registers, Animal and Veterinarian screens, search and intake forms, event types and indicators, DCI output templates, theme, and reporting views; optionally loads sample vets, animals, approval policies, and demo staff users when "Load Sample Data" is enabled.
- `activity-samples` runs only when "Load sample events" is enabled and records sample births, vaccinations, treatments, sale, and death events.
- `dashboards` imports dashboards into the namespace's Superset instance, named after the release; disabled via `registry.dashboards.enabled: false`.
- The seed is idempotent: registers, screens, search, event types, and indicators are updated in place on upgrade; reporting views are recreated.
- On start, APIs add new columns declared by a newer version to existing tables and publish the data scope catalogue.
- `db-seed` has a hard dependency on AWE (from commons-services); if AWE is down, `db-seed` blocks, the install times out, and subsequent Jobs are never created.

## Terminology introduced

- **db-seed** — Kubernetes Job that loads all registry configuration, screens, forms, and seed data on install and updates them idempotently on upgrade.
- **activity-samples** — Kubernetes Job that records sample lifecycle events (births, vaccinations, treatments, sale, death); runs only when sample event loading is selected.
- **dashboards** — Kubernetes Job that imports pre-built dashboards into the namespace's Superset instance.
- **AWE** — a commons-services component that `db-seed` waits for before proceeding; its identity is not elaborated in this page.
- **data scope catalogue** — a catalogue published by the APIs at startup; exact purpose not defined here.
- **Load Sample Data** — an install-time option that triggers loading of sample vets, animals, approval policies, and demo staff users.
- **Load sample events** — a separate install-time option that triggers `activity-samples`.

## Cross-references

- Commons Helm Chart (commons-base and commons-services)
- Kubernetes Jobs documentation for the Registry (shared Jobs table with LSR column)
- Rancher deployment page for Livestock Registry (prerequisites, choices, post-install checks, uninstall)
- Open Agri Stack "Adding a Registry" guide (for Exchange integration)
- Livestock Registry customisation guide

## Notes for synthesis

- AWE is mentioned as a critical dependency of `db-seed` but is not defined in this page; synthesis of a commons-services entity page should clarify what AWE is and why `db-seed` depends on it.
- The "data scope catalogue" published at startup is mentioned without explanation; this may be relevant to DCI integration or the Exchange and warrants a cross-reference.
- The idempotency guarantee covers registers, screens, search, event types, and indicators, but the page does not state whether sample data or dashboards are also idempotent on re-run; this is a potential ambiguity for operators running upgrades with sample data already loaded.
