---
title: Postgres Init Helm Chart
type: source
slug: source-gitbook-deployment-deployment-guide-postgres-init-helm-chart
sources:
  - gitbook/deployment/deployment-guide/postgres-init-helm-chart.md
related:
  - concept-openg2p-deployment
tags:
  - deployment
  - postgresql
  - helm
  - kubernetes
  - database
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: 60200db885b1b20eed952ffd2f091388488501f21b756565dbcb1dd55fe54f90
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/deployment-guide/postgres-init-helm-chart
---
## Origin

GitBook page at `gitbook/deployment/deployment-guide/postgres-init-helm-chart.md`, documenting the `postgres-init` Helm chart from the OpenG2P project.

## Summary

The `postgres-init` Helm chart provides a standardised, idempotent mechanism for creating databases on an existing PostgreSQL server within an OpenG2P deployment. It was created in response to the new OpenG2P deployment model, which uses a single shared PostgreSQL instance per sandbox/namespace rather than per-module Postgres pods. The chart supports creating one or more databases, a DB user, a Kubernetes secret for the user's credentials, and optional Postgres extensions such as `pg_trgm`. Secrets are set to `keep` mode so they persist even after the Helm chart is uninstalled. The chart is typically embedded in module-level deployment Helm charts rather than run directly from the command line. The stable version 1.1.0 was published on 23 January 2026.

## Key claims

- The chart assumes PostgreSQL server is already running; it does not install PostgreSQL itself.
- The new OpenG2P deployment model uses one shared PostgreSQL instance per sandbox/deployment/namespace, replacing the earlier approach where Odoo charts each launched their own Postgres pod.
- The chart is idempotent: re-running it when the database and user already exist causes no changes.
- Kubernetes secrets for DB users are created with `keep` mode, meaning they survive Helm uninstall.
- Tear-down requires manual deletion of the database, DB user (via psql), and the Kubernetes secret (via kubectl or Rancher) after running `helm uninstall`.
- Version 1.1.0 (released 23-Jan-2026) adds optional Postgres extension installation (e.g. `pg_trgm`) and fixes a secrets.yaml upgrade bug.
- Version 1.0.0 (released 09-Jan-2026) is the initial stable release covering DB creation, user creation, and secret creation.

## Terminology introduced

- **postgres-init** — the OpenG2P Helm chart for pre-creating databases on a shared Postgres server before module installation.
- **commons-postgresql** — the name used in the chart's default values for the shared PostgreSQL host and its existing superuser secret.
- **keep mode** (Helm secret) — a Helm resource policy that prevents a Kubernetes secret from being deleted on `helm uninstall`.

## Cross-references

- OpenG2P deployment model (single shared PostgreSQL instance per namespace)
- Registry module (previously used its own Odoo-managed Postgres pod)
- PBMS module (same prior behaviour as Registry)
- Odoo Helm chart (previously embedded its own PostgreSQL pod)
- Rancher (referenced as a UI option for deleting Kubernetes secrets during tear-down)

## Notes for synthesis

- The source notes that running `postgres-init` from the command line is generally not needed because it is already embedded in each module's deployment Helm chart — entity pages for individual modules should reflect this dependency implicitly.
- The chart source code lives at `https://github.com/openg2p/postgres-init`; no raw repo mirror path is mentioned in this document.
- The transition from per-module Postgres pods to a shared instance is a significant architectural shift worth capturing in a deployment-model concept or entity page.
