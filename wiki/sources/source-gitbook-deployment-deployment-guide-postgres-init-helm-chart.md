---
title: Postgres Init Helm Chart
type: source
slug: source-gitbook-deployment-deployment-guide-postgres-init-helm-chart
sources:
  - gitbook/deployment/deployment-guide/postgres-init-helm-chart.md
related: []
tags:
  - deployment
  - postgresql
  - helm
  - infrastructure
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: e04a5c13bb3a73ce71d64bc864bad077128e3c45cede1a71a16a71a752a48803
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/deployment-guide/postgres-init-helm-chart
---
## Origin

GitBook page at `gitbook/deployment/deployment-guide/postgres-init-helm-chart.md`, documenting the `postgres-init` Helm chart from the OpenG2P GitHub repository.

## Summary

The `postgres-init` Helm chart was created to provision databases on an existing PostgreSQL server as a prerequisite step before installing OpenG2P modules. It was motivated by a shift in the OpenG2P deployment model where a single shared PostgreSQL instance serves an entire namespace/sandbox, replacing the older pattern of each module (Registry, PBMS via Odoo) spinning up its own PostgreSQL pod. The chart handles database creation, user creation, Kubernetes secret creation, and optional extension installation, and is designed to be idempotent. It is embedded within individual module deployment Helm charts so operators typically do not invoke it standalone. The most recent stable version is 1.1.0 (Jan 2026), with a development version as of May 2026 adding GitHub Actions CI.

## Key claims

- The chart assumes a PostgreSQL server is already running; it does not install PostgreSQL.
- A single PostgreSQL server instance is now the standard for a given OpenG2P sandbox/namespace/deployment.
- The chart can create one or more databases, one DB user, a Kubernetes secret for the user password, and install extensions (e.g., `pg_trgm`).
- The DB user secret is set to `keep` mode on Helm uninstall, so it persists even after the chart is removed — because the database itself persists.
- The init script is idempotent: re-running it when the database and user already exist is a no-op.
- Tearing down completely requires manual deletion of the database, DB user, and Kubernetes secret after `helm uninstall`.
- The chart is embedded in the module-level deployment Helm charts; direct CLI invocation is not normally needed.
- Version 1.0.0 (Jan 2026) introduced the base feature set; 1.1.0 (Jan 2026) added extension support and fixed an upgrade bug in `secrets.yaml`; `0.0.0-develop` (May 2026) added GitHub Actions CI and fixed an overly long Job name.

## Terminology introduced

- **postgres-init** — the OpenG2P Helm chart responsible for pre-provisioning databases on a shared PostgreSQL server before module installation.
- **`keep` mode** (Helm secret) — a Helm resource policy that prevents a resource from being deleted on `helm uninstall`.
- **idempotent init** — the property that re-running the chart when resources already exist produces no change and exits cleanly.

## Cross-references

- OpenG2P Registry (uses this chart as a sub-chart for database provisioning)
- PBMS (Odoo-based module, previously had its own PostgreSQL pod; now uses shared PostgreSQL via this chart)
- OpenG2P deployment model (namespace-scoped shared PostgreSQL)

## Notes for synthesis

- The shift from per-module PostgreSQL pods to a shared instance is a significant deployment architecture decision worth capturing in an entity or concept page on OpenG2P deployment topology.
- The source does not specify which modules embed this chart or the exact version of the shared PostgreSQL used; entity pages for Registry and PBMS should confirm this.
- The `0.0.0-develop` version date of 31-May-2026 appears to be in the future relative to today (2026-06-09), which is plausible given active development — flag if the date is suspect.
