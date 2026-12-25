---
title: PBMS Helm Chart 4.x
type: source
slug: source-gitbook-pbms-deployment-pbms-helm-chart-4-x
sources:
  - gitbook/pbms/deployment/pbms-helm-chart-4.x.md
related:
  - concept-openg2p-deployment
  - entity-openg2p-deployment
  - entity-pbms
  - entity-postgres-init
tags:
  - pbms
  - helm
  - deployment
  - kubernetes
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: f4b404aba8b334adc5c42511a62a0229909556dc5307441a074e58894cff16ed
source_urls:
  - https://docs.openg2p.org/products/pbms/deployment/pbms-helm-chart-4.x
external_refs:
  - kind: jira
    key: G2P-3614
    url: 'https://openg2p.atlassian.net/browse/G2P-3614'
  - kind: jira
    key: G2P-3424
    url: 'https://openg2p.atlassian.net/browse/G2P-3424'
---
## Origin

GitBook page at `gitbook/pbms/deployment/pbms-helm-chart-4.x.md`, documenting the PBMS Helm Chart for version 4.x and above.

## Summary

The PBMS Helm Chart 4.x aligns with the new OpenG2P deployment model where a shared "OpenG2P Commons" layer is installed per environment and reused by all modules. Key changes from 3.x include consolidation of previously separate dependent charts into a single PBMS chart, removal of hard-coded resource names in favour of templated globals, upgrade of the customised Odoo Helm Chart, and removal of utilities (MinIO, Keymanager) that are now provisioned via OpenG2P Commons. Separate databases and Kubernetes Secrets are created for the PBMS DB and the Background Task DB, providing operational isolation between synchronous and asynchronous workloads. All PBMS components (Odoo, API, Celery Beat Producers, Celery Workers) connect to PostgreSQL via templated credentials injected through their `envVars` sections.

## Key claims

- PBMS Helm Chart 4.x requires the OpenG2P Commons layer to be installed first in the shared environment.
- Dependent sub-charts were consolidated into a single PBMS chart because they were not useful independently (Jira G2P-3614).
- A postgres-init Helm chart initialises both the PBMS DB and the Background Task DB, mirroring the Registry pattern.
- Hard-coded resource names were removed; globals in [`values.yaml`](https://github.com/OpenG2P/pbms/blob/develop/deployment/charts/openg2p-pbms/values.yaml) are now used for templated name resolution.
- The Odoo Helm Chart was updated to a version customised by OpenG2P to support template overriding; [`_helpers.tpl`](https://github.com/OpenG2P/pbms/blob/develop/deployment/charts/openg2p-pbms/templates/_helper.tpl) was updated accordingly.
- MinIO and Keymanager are no longer installed as part of the PBMS chart — they are shared resources under OpenG2P Commons.
- Separate Kubernetes Secrets are created for PBMS DB credentials and Background Task DB credentials.
- Helm chart source is at `https://github.com/OpenG2P/pbms/tree/develop/deployment/charts/openg2p-pbms`.

## Terminology introduced

- **OpenG2P Commons** — a shared Helm chart layer installed once per environment, providing common infrastructure (MinIO, Keymanager, etc.) to all OpenG2P modules.
- **Background Task DB** — a separate PostgreSQL database used for asynchronous workloads (Celery Beat Producers and Celery Workers), distinct from the main PBMS DB.
- **postgres-init Helm chart** — a chart component that initialises database schemas and users for PBMS and Background Task databases.
- **globals** — a [`values.yaml`](https://github.com/OpenG2P/pbms/blob/develop/deployment/charts/openg2p-pbms/values.yaml) section used for templated resource name resolution across sub-charts, replacing hard-coded names.

## Cross-references

- OpenG2P Commons Helm chart (shared infrastructure layer)
- OpenG2P deployment model (architecture reference)
- Registry Helm Chart 3.x (reference implementation for the same pattern)
- PBMS deployment instructions (runtime deployment guide)
- Odoo Helm Chart (customised by OpenG2P)
- Jira G2P-3614 (chart consolidation work item)
- Jira G2P-3424 (general PBMS Helm Chart work items and known issues)

## Notes for synthesis

- The page explicitly cross-references the Registry Helm Chart 3.x as the canonical pattern reference, suggesting PBMS and Registry share the same deployment design. An entity page covering PBMS deployment should note this alignment rather than duplicating the Registry page's detail.
- The [`values.yaml`](https://github.com/OpenG2P/pbms/blob/develop/deployment/charts/openg2p-pbms/values.yaml) globals pattern and the postgres-init chart are described briefly here; the canonical detail lives in the chart source on GitHub. Synthesis should point at the source rather than enumerate variables.
- MinIO and Keymanager removal is a significant architectural boundary change between 3.x and 4.x; worth surfacing in any entity page covering PBMS dependencies.

## Links in the source

- [Helm Chart source code](https://github.com/OpenG2P/pbms/tree/develop/deployment/charts/openg2p-pbms)
