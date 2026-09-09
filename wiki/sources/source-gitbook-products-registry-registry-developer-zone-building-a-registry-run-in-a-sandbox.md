---
title: Run a Registry in a Sandbox (Phase 2)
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
  - installation
  - demo-data
  - helm
  - kubernetes
  - developer-zone
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: 699147442bfdf970629cebb8f0b00e6406e4c054febb56f4ae94194582f543ed
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/developer-zone/building-a-registry/run-in-a-sandbox
---
## Origin

GitBook page at `gitbook/products/registry/registry/developer-zone/building-a-registry/run-in-a-sandbox.md`, part of the Registry developer zone "Building a registry" series (Phase 2 of 3).

## Summary

This page describes how to install a registry into a throwaway Kubernetes namespace with demo data, dashboards, and maps to validate the deployment before production. It prescribes a strict ordering: commons-services (especially AWE and MDS) must be healthy before installation, and a country pack must be loaded into Master Data Service before the registry is installed. Three independent categories of demo data are available — Sample (human-readable records), Bulk (volume for dashboards and maps), and Sanity (e2e test fixtures). Reporting views, not register tables, back dashboards and maps. A verification checklist lets the developer confirm end-to-end operation before proceeding to Phase 3.

## Key claims

- A sandbox is a throwaway namespace with demo data; it is explicitly the opposite of production.
- The registry brings none of the shared services itself — they must come from commons-services (PostgreSQL, Keycloak, MDS, AWE, Consent Manager, Partner Management, Audit Manager, MinIO, Superset).
- If AWE is down when the registry is installed, the `db-seed` Helm job blocks waiting for AWE to be healthy; Helm's timeout expires and the release is marked failed before the sanity job ever runs, leaving no test output for diagnosis.
- The country pack (administrative hierarchy + sample people) must be loaded into Master Data Service **before** installing the registry; without the hierarchy, bulk generation refuses to run and maps break.
- Without MDS samples, the sample loader falls back to a demography CSV baked into the container image that describes one fixed country, so generated people's addresses will not match the actual country pack.
- Three independent demo-data kinds exist for three distinct purposes: Sample (`registry.dbSeed.loadSampleData`, `registry.dbSeed.loadImages`) for human-readable portal records; Bulk (`analytics.bulkSample.enabled`) for dashboard/map volume; Sanity (`registry.sanity.runE2e`) for e2e fixtures — Sanity is off by default.
- Dashboards and maps never read register tables directly; they read **reporting views** — one per entity — that carry geography and workflow columns with personal data withheld.
- Most reporting views are generated at install time from the registry schema; only views that pair entities or derive bands are hand-written.
- The release name scopes Keycloak clients, MinIO buckets, and secrets, so multiple registries can share a namespace without collision.
- The sanity suite exercises the signed DCI path with consent enforcement and a change request through AWE approval to applied change, history row, and audit trail.
- `analytics.*` Helm keys belong to the domain chart, not the platform chart, and may not appear in the auto-generated Rancher form unless declared in `questions.own.yaml`.

## Terminology introduced

- **commons-services** — the set of shared platform services a registry depends on but does not bundle; must be present in the namespace before registry installation.
- **country pack** — a dataset of administrative hierarchy units and sample individuals loaded into Master Data Service that grounds geography-dependent features.
- **db-seed job** — a Kubernetes Job, part of the Helm release, that seeds the registry database; its completion gates the sanity job.
- **Sample data** — a small set of realistic, human-readable records drawn from the country pack's sample people, augmented with domain fields.
- **Bulk data** — tens to hundreds of thousands of synthetic records generated to give dashboards and maps statistical volume; not intended to be read individually.
- **Sanity data** — a handful of fixtures created by the e2e sanity suite to test the full chain; seeded into persistent storage, so off by default.
- **Reporting views** — database views, one per entity, that expose geography and workflow columns with personal data withheld; the exclusive data source for dashboards and maps.
- **AWE** — the change-request approval service; a commons-services dependency that db-seed waits for before seeding.
- **MDS / Master Data Service** — the service that holds administrative hierarchy (required for geography-bound features) and sample individual records.

## Cross-references

- Master Data Service (MDS)
- Country Data Architecture
- AWE (change-request approvals)
- Keycloak (staff and beneficiary authentication)
- MinIO (documents, photos, templates)
- Superset (dashboards)
- Consent Manager
- Partner Management
- Audit Manager
- Reporting views, dashboards, map drill-down (platform reporting and analytics services)
- Phase 3 — Go to production (next phase in the Building a Registry series)
- DCI sync-search protocol (exercised by the sanity suite)

## Notes for synthesis

- The ordering constraint — AWE must be healthy before db-seed, and db-seed blocks the sanity job — is a non-obvious failure mode worth surfacing in any entity page for the registry deployment or AWE. The symptom (no sanity output) masks the root cause (AWE health).
- The distinction between the three demo-data kinds (Sample / Bulk / Sanity) is a conceptual split worth capturing on any concept or entity page covering demo/seed data, as confusion between them is explicitly flagged as the most common misunderstanding.
- The `analytics.*` key scoping issue (domain chart vs. platform chart, Rancher form visibility) is an operator pain point that may recur across registry deployments and is worth a note on any entity page covering the Helm chart or Rancher-based deployment.
- The reporting views architecture (views, not tables, back analytics) is a cross-cutting design decision relevant to any concept page on reporting or analytics in OpenG2P.
