---
title: "Registry Helm Chart 3.x Design Guide"
type: source
slug: source-gitbook-registry-helm-chart-3-x-x
sources:
  - gitbook/products/registry/registry/social-registry/deployment/registry-helm-chart-3.x.x.md
related: []
tags:
  - registry
  - helm
  - deployment
  - infrastructure
  - odoo
  - postgresql
created: 2026-05-01
updated: 2026-05-01
confidence: high
---

## Origin

GitBook page at `gitbook/products/registry/registry/social-registry/deployment/registry-helm-chart-3.x.x.md`, documenting the design rationale for the OpenG2P Social Registry Helm Chart version 3.x.

## Summary

The Registry Helm Chart 3.x consolidates all dependencies for a "single-click" installation of the Social Registry module. Compared to 2.x, modules not specific to Registry have been extracted into a separate "OpenG2P Commons" Helm chart. The chart uses an external PostgreSQL instance (shared per environment) rather than a bundled one, and introduces a standalone `postgres-init` chart for idempotent database and user creation. The Bitnami Odoo Helm chart was forked at version 26.2.9 and maintained by OpenG2P as 26.3.0, with modifications to separate Postgres admin and database-user secrets. Background tasks require Redis, which is installed once per module inside this chart.

## Key claims

- Modules from the 2.x Registry chart not specific to Registry have been moved to the OpenG2P Commons Helm chart; the 3.x chart retains only Registry-specific components.
- The packaging hierarchy is: Module Package Helm Chart → dependent sub-charts → Docker image → Git repositories; one Docker per Helm chart is the simplifying assumption.
- The internal PostgreSQL sub-chart is disabled (`postgresql.enabled: false`); an external database is used with `externalDatabase.create: true`, though the `create: true` flag does not actually create the DB — it is a known Odoo Docker quirk requiring the DB, user, and secret to exist beforehand.
- For production, when PostgreSQL runs natively on the VM, the Helm chart specifies `host.docker.internal` as the Postgres host because `localhost` is not resolvable from inside the Odoo container.
- The OpenG2P fork of the Bitnami Odoo chart (26.3.0) separates the Postgres admin secret (`existingPostgresSecret`) from the database-user secret to support multi-module environments without co-mingling credentials.
- The `tpl` function is used in `deployment.yaml` of the Odoo sub-chart to allow `Release.Name` and similar values to be resolved in templates; overridden helpers are defined in `_helpers.tpl`.
- Bootstrap Odoo modules are hard-coded in the chart: `base`, `g2p_app_filter`, `g2p_auth_oidc`, `g2p_auth_oidc_keycloak`, `g2p_registry`.
- Odoo Docker is built via the `openg2p-packaging` repo; startup includes a `wait-for-psql.py` script controlled by `WAIT_FOR_PROGRESS` (set to `-1` to skip); cold start can take 8–10 minutes.
- `postgres-init` is a general-purpose, idempotent chart that creates a database, a DB user, and a Kubernetes secret; it supports initialising multiple databases from a list in `values.yaml`; the created secret is set to `keep` mode so it persists across Helm uninstalls.
- The `postgres-init` Docker must not be built on macOS due to architecture mismatch issues; Linux is required.
- The ID Generator requires a `mosip_kernel` database, currently provisioned under the Registry chart; moving it to `openg2p-commons` is marked as TBD.
- Background tasks connect to a Redis instance installed within this chart (one Redis per module); connection retry on startup is expected behaviour.

## Terminology introduced

- **Module Package Helm Chart** — the top-level Helm chart that bundles all dependencies for a single-click module installation.
- **OpenG2P Commons** — a shared Helm chart housing dependencies common across multiple OpenG2P modules (moved out of individual module charts in 3.x).
- **postgres-init** — a general-purpose, idempotent Helm chart and Docker image responsible for creating databases, users, and Kubernetes secrets in an external PostgreSQL server.
- **WAIT_FOR_PROGRESS** — a `values.yaml` parameter passed to the Odoo Docker entrypoint that controls whether startup waits for PostgreSQL to be ready (`-1` disables the wait).
- **existingPostgresSecret** — a new Helm value introduced in the OpenG2P Odoo fork that references the Kubernetes secret holding the Postgres admin password, kept separate from the database-user secret.
- **host.docker.internal** — the Docker-internal hostname used as a proxy for `localhost` on the host VM, used when PostgreSQL runs natively on the same VM as the Kubernetes node.

## Cross-references

- OpenG2P Social Registry deployment repository (`openg2p-social-registry-deployment`, branch `3.0`)
- OpenG2P Commons Helm chart
- Bitnami Odoo Helm chart (base version 26.2.9, forked to 26.3.0 by OpenG2P)
- `openg2p-packaging` repository (Odoo Docker build scripts)
- `postgres-init` repository and Docker Hub image (`openg2p/postgres-init`)
- `openg2p-deployment` repository (OpenG2P-maintained Odoo chart source)
- ID Generator module
- MOSIP Kernel (`mosip_kernel` database dependency)
- Keycloak (referenced via `g2p_auth_oidc_keycloak` bootstrap module)
- Redis (background tasks dependency)
- Rancher (referenced as the UI for running and managing the chart)

## Notes for synthesis

- The placement of the `mosip_kernel` database initialisation under the Registry chart is explicitly flagged in the source as a pending decision (TBD) — the intended future state is to move it to `openg2p-commons`. Any entity page for the Registry deployment or ID Generator should note this as unresolved.
- The `externalDatabase.create: true` flag behaving contrary to its name is described as "perhaps a known issue in Odoo Docker" — this is an acknowledged inconsistency in the source and should not be cited as authoritative intended behaviour.
- Globals usage is described as a pragmatic convenience to avoid repeated values across sub-charts, but the source explicitly notes they should be avoided where possible — this tension is worth surfacing in any entity page covering the chart's design.
- The warning about macOS architecture issues for `postgres-init` Docker builds is operational guidance that may belong in a playbook or deployment entity rather than a concept page.
