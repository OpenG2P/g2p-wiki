---
title: Agents Registry — Deployment Overview
type: source
slug: source-gitbook-products-registry-agents-registry-deployment-readme
sources:
  - gitbook/products/registry/agents-registry/deployment/README.md
related: []
tags:
  - agents-registry
  - deployment
  - registry
  - kubernetes
  - helm
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 870fb5604f47dfb2d29ee7650b6190f3e0abc0476c9d9db1b70e114c74a25ce7
source_urls:
  - 'https://docs.openg2p.org/latest/products/registry/agents-registry/deployment'
---
## Origin

GitBook page at `products/registry/agents-registry/deployment/README.md` in the OpenG2P documentation repo.

## Summary

This page describes the install order and what Kubernetes Jobs execute when the Agents Registry is deployed. Installation follows a strict dependency chain: infrastructure and environment setup first, then commons-base and commons-services, then the Agents Registry itself. The Agents Registry is explicitly noted as not requiring any other registry and having no involvement with the Exchange or partners. The primary install-time job is `db-seed`, which loads configuration data (registers, screens, search, intake forms, activity types, indicators, and reporting views) and optionally loads country-specific sample data. A second job, `activity-samples`, runs only when sample training data is requested. Both the seed and the APIs are idempotent across upgrades. A key operational warning is that `db-seed` blocks on AWE availability — if AWE in commons-services is down, the entire install times out.

## Key claims

- Install order is: infrastructure setup → environment creation → commons-base → commons-services → Agents Registry.
- The Agents Registry shares nothing with partners and does not involve the Exchange.
- `db-seed` loads registers, Agent screens, search and intake form configuration, training activity types and indicators, and reporting views.
- With the "Load Sample Data" option, `db-seed` also loads the country pack's sample agents, sample Agent approval policies, and the demo staff users those policies name.
- `activity-samples` runs only when the "Load sample trainings" option is selected, and records sample trainings and certifications.
- The seed operation is idempotent: on upgrade, registers, screens, search, activity types, and indicators are updated in place; reporting views are recreated.
- On start, APIs automatically add any columns declared by a newer version to existing tables (non-destructive schema migration).
- `db-seed` waits for AWE (a commons-services component); if AWE is down, `db-seed` blocks, the install times out, and subsequent Jobs are never created.

## Terminology introduced

- **db-seed** — the Kubernetes Job that seeds configuration data into the Agents Registry database on install and upgrade.
- **activity-samples** — the Kubernetes Job that loads sample training and certification records; only runs when "Load sample trainings" is selected.
- **Load Sample Data** — an install-time option that triggers loading of country pack sample agents, approval policies, and demo staff users.
- **Load sample trainings** — an install-time option that triggers the `activity-samples` job.
- **AWE** — a component in commons-services that `db-seed` depends on; identity and role not elaborated in this page.
- **commons-base / commons-services** — Helm chart layers from the OpenG2P Commons Helm Chart that must be installed before the Agents Registry.
- **country pack** — a locale-specific data bundle providing sample agents and related seed data.

## Cross-references

- Agents Registry (parent module, packaging details)
- OpenG2P Commons Helm Chart (commons-base and commons-services)
- Registry deployment Kubernetes Jobs table (shared reference listing job columns including AR for Agents Registry)
- Rancher deployment guide (prerequisites, choices, post-install checks, uninstall)
- Agents Registry Customisation page

## Notes for synthesis

- AWE is mentioned as a critical dependency for `db-seed` but is not defined or expanded in this page — its role within commons-services is opaque from this source alone. The entity or concept page for AWE (if it exists) should clarify this.
- The phrase "the registers" in the db-seed description is ambiguous — it could mean lookup/reference registers (data dictionaries) rather than registries. Synthesis passes should check whether "registers" is a distinct concept in the Agents Registry domain.
- This page explicitly states the Agents Registry does not share anything with partners and does not involve the Exchange — this is an architectural boundary claim worth capturing in the entity page.
- The column **AR** referenced in the shared Kubernetes Jobs table is not shown here; the full jobs table is in `products/registry/registry/deployment/README.md`.
