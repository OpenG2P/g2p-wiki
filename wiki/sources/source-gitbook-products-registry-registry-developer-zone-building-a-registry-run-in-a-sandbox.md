---
title: Phase 2 — Run it in a sandbox (Registry developer zone)
type: source
slug: >-
  source-gitbook-products-registry-registry-developer-zone-building-a-registry-run-in-a-sandbox
sources:
  - >-
    gitbook/products/registry/registry/developer-zone/building-a-registry/run-in-a-sandbox.md
related: []
tags:
  - registry
  - sandbox
  - deployment
  - developer-zone
  - helm
  - demo-data
  - country-pack
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 691839feba6308164e94d7cf178714dd4dc122a4964dc1f2dafb30753b67fc1d
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/developer-zone/building-a-registry/run-in-a-sandbox
---
## Origin

GitBook page at `gitbook/products/registry/registry/developer-zone/building-a-registry/run-in-a-sandbox.md`, part of the Registry developer zone's "Building a registry" sequence (Phase 2 of 3).

## Summary

This page describes how to install a registry into a throwaway Kubernetes namespace with demo data, dashboards, and maps — explicitly the opposite of a production setup. It walks through seven ordered steps: verifying that commons-services dependencies are running, loading a country pack into Master Data Service (MDS) before install, installing via Rancher UI or Helm CLI, enabling sample and bulk demo data, enabling reporting views and dashboards, reading the sanity-check job logs, and working through a verification checklist. A key operational constraint is that the db-seed job waits for AWE to be healthy, so a failed AWE pod blocks all seed jobs and produces no diagnostic output from the sanity suite.

## Key claims

- A sandbox is defined as a throwaway namespace with demo data — the deliberate opposite of production settings.
- The registry installs no shared services itself; PostgreSQL, Keycloak, MDS, AWE, Consent Manager, Partner Management, Audit Manager, S3, and optionally Superset all come from commons-services and must be present before install.
- The db-seed job depends on AWE being healthy; if AWE is down, db-seed blocks until Helm's timeout expires and marks the release failed before the sanity job is ever created.
- A country pack must be loaded into MDS **before** installing the registry; it provides the administrative hierarchy, datasets (dropdown codelists), and optionally sample individuals.
- Without an MDS administrative hierarchy, bulk record generation refuses to run and maps break.
- Without MDS datasets, all coded dropdowns are empty; domain-specific lists (e.g. `agriculture`) are only loaded when the domain is named in the chart's `domains` list.
- The default fictitious country pack `XKM` has geography and datasets but no sample people; `ETH` has both and uses real geography under CC BY-IGO attribution.
- Two distinct demo data modes exist: **sample** (a few dozen readable records with approval policies and demo staff users) and **bulk** (tens or hundreds of thousands of synthetic records for dashboard and map volume).
- Dashboards and maps read **reporting views**, not the registry tables directly; most views are generated at install from the schema, but views that join entities or derive bands must be hand-written.
- The sanity suite runs on every install and upgrade as smoke checks (APIs up, DCI search served); it creates no data.
- Multiple registries can share a namespace because the Helm release name scopes Keycloak clients, S3 buckets, and secrets.

## Terminology introduced

- **Sandbox** — a throwaway Kubernetes namespace with demo data, used for showing, exercising, and testing a registry before production.
- **Country pack** — a directory under `openg2p-data/packs` loaded into Master Data Service, supplying administrative hierarchy, coded datasets, and optionally sample people.
- **Sample data** — a small set of realistic records (from the country pack's sample people augmented with domain fields) plus demo staff users and approval policies; loaded via `registry.dbSeed.loadSampleData`.
- **Bulk data** — a large set of synthetic records (tens to hundreds of thousands) generated to give dashboards and maps meaningful volume; controlled by `analytics.bulkSample.enabled`.
- **Reporting views** — per-entity database views carrying geography and workflow columns with personal data withheld, used exclusively by dashboards and maps.
- **Sanity suite** — a Kubernetes job (`<release>-sanity`) that runs smoke checks on every install and upgrade; does not create data.
- **commons-services** — the shared platform services chart from which a registry derives all its infrastructure dependencies.
- **db-seed job** — a Helm post-install/post-upgrade job that seeds the registry database; blocked by AWE unavailability.

## Cross-references

- Master Data Service (MDS) — provides geography, datasets, and sample people to the registry.
- AWE (Approval Workflow Engine) — required healthy before db-seed can proceed; also provides the change-request approval capability used by demo staff users.
- Consent Manager — referenced as an optional commons-service for consent-aware data sharing.
- Partner Management — referenced as an optional commons-service.
- Audit Manager — referenced as an optional commons-service providing the audit trail.
- Superset — referenced as the optional reporting/dashboard platform.
- Keycloak — provides staff and beneficiary sign-in; clients are scoped by Helm release name.
- OpenG2P country packs (`openg2p-data/packs`) — the data repository from which MDS loads geography, codelists, and sample people.
- Phase 3 (Go to production) — the next phase in the building-a-registry sequence, explicitly contrasted with sandbox setup.
- Rancher — the recommended install UI; the form is generated from the chart's `questions.yaml`.

## Notes for synthesis

- The dependency ordering (MDS before registry install, AWE before db-seed) is a non-obvious operational constraint not derivable from the Helm chart alone — worth capturing in the entity page for the registry deployment.
- The `analytics.*` chart key is noted as belonging to the registry chart, not the platform chart, and may not appear in Rancher's generated form unless declared in `questions.own.yaml`; this is an easy misconfiguration trap.
- The ETH country pack uses real geography under CC BY-IGO and requires attribution wherever its boundaries are displayed — a legal note synthesis passes should surface in any country-pack concept or entity page.
- The distinction between sample and bulk demo data (purpose, audience, and trigger) is clearly articulated and worth carrying into any entity or concept page covering the registry's data seeding model.
