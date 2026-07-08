---
title: Construct Helm Charts — Registry Guide
type: source
slug: >-
  source-gitbook-products-registry-registry-developer-zone-building-a-registry-guide-to-building-a-registry-construct-helm-charts
sources:
  - >-
    gitbook/products/registry/registry/developer-zone/building-a-registry/guide-to-building-a-registry/construct-helm-charts.md
related:
  - entity-id-generator
  - entity-openg2p-deployment
  - entity-openg2p-helm
  - entity-openg2p-staff-portal-ui
tags:
  - registry
  - helm
  - deployment
  - kubernetes
  - infrastructure
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 7c7d6ea1f21351ee51fc66de31becad0811ac25f62081a64a07a70c76492dbb9
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/developer-zone/building-a-registry/guide-to-building-a-registry/construct-helm-charts
---
## Origin

GitBook page at `products/registry/registry/developer-zone/building-a-registry/guide-to-building-a-registry/construct-helm-charts.md` — part of the developer guide for building a custom registry variant on OpenG2P.

## Summary

This page describes how to construct a Helm wrapper chart for a custom registry variant. The pattern is override-not-replace: a thin wrapper chart nests under the canonical `openg2p-registry` base chart and overrides only domain-specific knobs (Docker image references, ID type configuration, db-seed flags, and a variant label), while infrastructure components (Postgres, Keycloak, Redis, RabbitMQ, MinIO, ingress, Celery, resource limits) inherit from base defaults. All wrapper overrides must be namespaced under `openg2p-registry:` to reach the subchart. A post-install `db-seed` Job with two init containers (wait-for-db, wait-for-apps) ensures migrations complete before seed SQL and MinIO template uploads run.

## Key claims

- The base `openg2p-registry` chart is the canonical source of truth for defaults; `values.yaml` and `questions.yaml` in the base chart are authoritative, not prose summaries.
- Wrapper chart overrides exactly five categories: five Docker image repo+tag pairs, `idgenerator.idGenerator.appConfig.idTypes`, `dbSeed.loadSampleData`, `dbSeed.loadTemplates`, and `global.registryVariant`.
- All overrides in the wrapper `values.yaml` must be nested under the `openg2p-registry:` key; top-level keys do not reach the subchart.
- The `Chart.yaml` dependency pins the base chart by version; `helm dependency update` must be run before install or publish.
- The `db-seed` Job runs as a post-install/post-upgrade hook with two init containers that gate execution: `wait-for-db` (Postgres reachable) and `wait-for-apps` (staff/partner/bene APIs respond on `/ping`).
- `dbSeed.loadSampleData: false` is the recommended production setting; `dbSeed.loadTemplates: false` only when MinIO objects are managed out-of-band.
- `idTypes` keys under `idgenerator.idGenerator.appConfig.idTypes` must match the lowercase strings expected by `G2PIdGeneratorService.generate_prefix_suffix()`; inherited base keys cannot be removed via override but are harmless if unused.
- Default hostname pattern is `{{ .Release.Name }}.{{ .Release.Namespace }}.openg2p.org`; staff portal UI, staff portal API (`staff-` prefix), partner API (`partner-` prefix), and ID generator follow named sub-patterns.
- Rancher `questions.yaml` variables must be prefixed with `openg2p-registry.` to mirror base chart groups.
- The `openg2p.org/add-to-rancher: ""` annotation in `Chart.yaml` is optional and triggers a Rancher index update on publish.

## Terminology introduced

- **wrapper chart** — a thin Helm chart that declares `openg2p-registry` as a dependency and overrides only variant-specific values.
- **base chart** (`openg2p-registry`) — the canonical chart deploying all infrastructure and application pods for a registry instance.
- **`global.registryVariant`** — an informational Helm label identifying which registry variant is deployed.
- **`db-seed` Job** — a post-install/post-upgrade Kubernetes Job that seeds the database with SQL and optionally uploads Jinja2 templates to MinIO.
- **`loadSampleData`** / **`loadTemplates`** — Helm values (mapped to env vars `LOAD_SAMPLE_DATA` / `LOAD_TEMPLATES`) controlling db-seed behaviour.
- **`idTypes`** — the Helm map configuring functional ID lengths per type, keyed to match service-layer expectations.

## Cross-references

- Base `openg2p-registry` Helm chart (hosted at `https://openg2p.github.io/openg2p-helm`)
- Staff Portal API, Partner API, Staff Portal UI, Celery (beat producer and worker), db-seed — all deployed as pods by the base chart
- ID generator service (`G2PIdGeneratorService`)
- Keycloak, Postgres, Redis, RabbitMQ, MinIO — infrastructure components provisioned by the base chart
- Rancher UI integration via `questions.yaml` and `catalog.cattle.io` annotations

## Notes for synthesis

- The page uses `{variant}`, `{release}`, `{namespace}`, and `{id_type_key}` as template placeholders, not literal values — synthesis should treat these as slots to be filled by the implementer.
- The base chart's `values.yaml` and `questions.yaml` are declared authoritative but are not linked; the entity page for the deployment component should point at those files directly.
- The Helm map-merge caveat (inherited keys cannot be removed) is a non-obvious constraint worth surfacing in the deployment entity page.
- No contradiction with other known sources detected; this page is entirely prescriptive/procedural.
