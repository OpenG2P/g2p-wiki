---
title: Phase 2 — Run a Registry in a Sandbox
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
  - developer-guide
  - helm
  - demo-data
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: high
source_hash: 04b6f1071a8836469f86c6d12c2d2573ff5a867252100b9fa24c4051ec740978
source_urls:
  - >-
    https://docs.openg2p.org/products/registry/registry/developer-zone/building-a-registry/run-in-a-sandbox
---
## Origin

GitBook page at `gitbook/products/registry/registry/developer-zone/building-a-registry/run-in-a-sandbox.md` — part of the OpenG2P Registry developer zone, documenting Phase 2 of the "Building a Registry" sequence.

## Summary

This page describes how to install a registry into a throwaway Kubernetes namespace with demo data, dashboards, and maps for testing and demonstration purposes before production. It covers prerequisite checks for commons-services, loading a country pack into Master Data Service (MDS) prior to install, installing the registry via Rancher or Helm CLI, enabling sample and bulk demo data, enabling reporting views and dashboards, running sanity checks, and a final verification checklist. The sandbox is explicitly contrasted with production (Phase 3), and the document emphasises a strict ordering: commons must be healthy, MDS must be loaded, and only then should the registry be installed.

## Key claims

- A sandbox is defined as a throwaway namespace with demo data, used for demonstration and catching mistakes before production — the opposite of what Phase 3 (production) configures.
- The registry brings none of the shared services; they must come from `commons-services` before the registry is installed.
- If AWE (the change-request approval service) is unhealthy at install time, the `db-seed` job blocks, Helm's timeout expires, and the release is marked failed before the sanity job is created — leaving no test output to diagnose from.
- The country pack must be loaded into Master Data **before** installing the registry; without an administrative hierarchy, bulk generation refuses to run and maps break.
- Without datasets (codelists) in MDS, every coded dropdown is empty; domain-specific lists (e.g. `agriculture` for a Farmer Registry) must be named explicitly under `domains:`.
- MDS defaults to the fictitious `XKM` pack, which has geography and datasets but no sample people; `ETH` (real Ethiopian geography under CC BY-IGO) has both and must be attributed when boundaries are shown.
- Without samples in MDS, the registry's own sample loader stops `db-seed` with an error — there is no fallback.
- Two distinct kinds of demo data exist: **sample** (a few dozen realistic human-readable records, loaded from the country pack's sample people augmented with domain fields) and **bulk** (tens–hundreds of thousands of synthetic records for dashboard volume — only available in registries that ship their own generator, e.g. the National Social Registry, not the Farmer Registry).
- Dashboards and maps never read register tables directly; they read **reporting views** — one per entity — that carry geography and workflow columns with personal data withheld.
- The sanity suite runs on every install and upgrade, performs smoke checks (APIs up, DCI search served), and creates no data.
- The release name scopes Keycloak clients, S3 buckets, and secrets, allowing several registries to share a namespace.
- The published Helm chart must be used (not the local folder) because CI sets image versions only at publish time.

## Terminology introduced

- **Sandbox** — a throwaway Kubernetes namespace with demo data, used for demonstration and testing prior to production.
- **Country pack** — a directory under `openg2p-data/packs` containing administrative hierarchy, codelists (datasets for dropdowns), and optionally sample people for a geographic area.
- **commons-services** — the shared platform services bundle (PostgreSQL, Keycloak, MDS, AWE, etc.) that the registry depends on; must be pre-installed.
- **Sample data** — a few dozen realistic records loaded from the country pack's sample people, intended to be human-readable in the staff portal; controlled by `registry.dbSeed.loadSampleData`.
- **Bulk data** — tens or hundreds of thousands of synthetically generated records for populating dashboards and maps with volume; controlled by `analytics.bulkSample.enabled`; only available in registries shipping their own bulk generator.
- **Reporting views** — database views (one per entity) that carry geography and workflow columns with personal data withheld, used as the data source for dashboards and maps.
- **db-seed job** — a Kubernetes Job run during install that seeds the registry database with sample data and waits for dependencies such as AWE to be healthy.
- **Sanity suite** — a Kubernetes Job (`<release>-sanity`) that runs on every install/upgrade to smoke-check that APIs are up and DCI search is served; creates no data.
- **AWE** — the change-request approvals service, part of commons-services.
- **MDS (Master Data Service)** — the platform service providing geography hierarchy and codelists for dropdowns; required before registry installation.
- **`domains:`** — a Helm values list that specifies domain-specific dataset lists within a country pack to load (e.g. `[agriculture]` for a Farmer Registry).

## Cross-references

- Master Data Service (MDS) — central dependency for geography hierarchy, codelists, and sample people.
- Country Packs — data packages loaded into MDS before registry installation; `ETH` and `XKM` are named examples.
- AWE — change-request approval service; must be healthy before db-seed can proceed.
- Keycloak — provides staff and beneficiary sign-in; clients are scoped by release name.
- PostgreSQL — backing database for registry, Master Data, and AWE.
- S3 object store — used for documents, photos, templates; also scoped by release name.
- Superset — optional dashboard service within commons-services.
- Consent Manager, Partner Management, Audit Manager — referenced as optional commons-services components.
- Rancher — recommended install path via its chart-driven form.
- Phase 3 (Go to production) — next phase in the building sequence, explicitly contrasted as the opposite of sandbox configuration.
- DCI search — mentioned as a sanity-check target endpoint.
- Reporting views, Dashboards, Map drill-down — platform analytics services enabled in step 5.
- National Social Registry — cited as an example registry that ships a bulk data generator.
- Farmer Registry — cited as an example registry that does **not** ship a bulk data generator.

## Notes for synthesis

- The strict ordering (commons healthy → MDS loaded → registry installed) is a key operational constraint that entity pages for the Registry and Master Data Service should surface.
- The distinction between sample data and bulk data (and which registries ship a bulk generator) is a cross-registry comparison point worth capturing on a comparison or concept page.
- The `analytics.*` Helm key is described as chart-specific (not platform-level), meaning it may vary across registry flavours — synthesis of a registry entity page should flag this as a per-implementation detail.
- The `ETH` country pack carries a CC BY-IGO attribution requirement, which should be surfaced wherever country packs are described.
- The document links to `country-data-and-seeding.md` and `testing-and-sanity-suite.md` for deeper configuration detail; those pages are candidates for ingestion if not already present.
- The `questions.own.yaml` mechanism for controlling Rancher form fields is mentioned but not explained; it may warrant a concept page or note in a registry developer-zone entity page.
