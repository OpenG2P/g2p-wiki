---
title: PBMS Helm Chart 4.x
type: source
slug: source-gitbook-pbms-deployment-pbms-helm-chart-4-x
sources:
  - gitbook/pbms/deployment/pbms-helm-chart-4.x.md
related: []
tags:
  - pbms
  - helm
  - deployment
  - kubernetes
  - openg2p-commons
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: high
source_hash: bc86772bf1ddd74b30500388aad0e2a8a24f72c0c5a8ebcc1de0c92c4c0a7c87
source_urls:
  - 'https://docs.openg2p.org/products/pbms/deployment/pbms-helm-chart-4.x'
external_refs:
  - kind: jira
    key: G2P-3614
    url: 'https://openg2p.atlassian.net/browse/G2P-3614'
  - kind: jira
    key: G2P-3424
    url: 'https://openg2p.atlassian.net/browse/G2P-3424'
---
## Origin

GitBook documentation page at `gitbook/pbms/deployment/pbms-helm-chart-4.x.md`, part of the OpenG2P PBMS deployment section.

## Summary

This page documents the PBMS Helm Chart version 4.x, which aligns with a new OpenG2P deployment model where a shared "OpenG2P Commons" layer is installed per environment. The 4.x chart consolidates previously separate dependent charts into a single PBMS chart, removes hard-coded resource names in favour of templated values, and relocates shared utilities (MinIO, Keymanager) to the OpenG2P Commons layer. All PBMS components (Odoo, API, Celery Beat Producers, Celery Workers) connect to PostgreSQL via templated credentials injected through Kubernetes Secrets, with separate databases for synchronous and asynchronous workloads.

## Key claims

- PBMS Helm Chart 4.x requires the "OpenG2P Commons" shared layer to be installed in the same environment; utilities like MinIO and Keymanager are no longer part of the PBMS chart itself.
- Dependent charts were consolidated into a single `openg2p-pbms` chart because individual charts for each dependency were considered maintenance overhead (Jira G2P-3614).
- A `postgres-init` Helm sub-chart is included to initialise both the PBMS database and the Background Task database.
- Hard-coded resource names were replaced with Helm templating; the relevant variables are found under `globals` in [`values.yaml`](https://github.com/OpenG2P/pbms/blob/develop/deployment/charts/openg2p-pbms-platform/values.yaml).
- The Odoo Helm chart was updated to a version customised by OpenG2P to support template overriding, with [`_helpers.tpl`](https://github.com/OpenG2P/pbms/blob/develop/deployment/charts/openg2p-pbms-platform/templates/_helper.tpl) updated accordingly.
- External PostgreSQL databases are initialised within the Odoo sub-chart configuration.
- Separate PostgreSQL users and Kubernetes Secrets are created for the PBMS DB and the Background Task DB, providing operational isolation between synchronous and asynchronous workloads.
- The two installable charts are: `openg2p-pbms` (the top-level chart at `OpenG2P/pbms-connectors`) and `openg2p-pbms-platform` (the template chart at `OpenG2P/pbms`).
- Deployment instructions are referenced from a separate archived document (`pbms-deployment-instructions.md`).
- Work items are tracked under Jira G2P-3424.

## Terminology introduced

- **OpenG2P Commons** — a shared Helm chart layer installed once per environment and shared by all OpenG2P modules within that environment; provides utilities such as MinIO and Keymanager.
- **openg2p-pbms** — the top-level installable Helm chart for PBMS (located in `pbms-connectors` repo).
- **openg2p-pbms-platform** — the inner chart containing the actual Kubernetes templates, consumed by `openg2p-pbms`.
- **Background Task DB** — a separate PostgreSQL database used for asynchronous workloads (Celery), distinct from the main PBMS DB.
- **postgres-init** — a Helm sub-chart pattern used to initialise databases before the main application starts.

## Cross-references

- OpenG2P Commons Helm chart (shared deployment layer)
- Registry Helm Chart 3.x (referenced as the analogous chart with similar changes; serves as a template for PBMS 4.x changes)
- OpenG2P deployment model documentation
- PBMS deployment instructions (archived)
- Odoo Helm chart (customised by OpenG2P)
- Jira G2P-3614 (dependent chart consolidation work item)
- Jira G2P-3424 (PBMS Helm chart work items)

## Notes for synthesis

- The page explicitly cross-references the Registry Helm Chart 3.x as the canonical description of several shared patterns (postgres-init, Odoo customisation, external DB initialisation); synthesis passes for entity pages covering PBMS deployment should read that document alongside this one to avoid duplication.
- The source code lives across two repositories (`pbms-connectors` for the top-level chart, `pbms` for the platform chart), which is a non-obvious split worth capturing in an entity page.
- Deployment instructions are in an `_archive` path (`previous-generation/deployment/pbms-deployment-instructions.md`), suggesting they may be outdated or superseded; flag for review when synthesising a PBMS entity page.
- The relationship between `openg2p-pbms` (in `pbms-connectors`) and `openg2p-pbms-platform` (in `pbms`) is not explained — it is unclear whether the split is intentional for multi-module reuse or a historical artefact.

## Links in the source

- [openg2p-pbms](https://github.com/OpenG2P/pbms-connectors/tree/develop/helm/openg2p-pbms)
- [openg2p-pbms-platform](https://github.com/OpenG2P/pbms/tree/develop/deployment/charts/openg2p-pbms-platform)
