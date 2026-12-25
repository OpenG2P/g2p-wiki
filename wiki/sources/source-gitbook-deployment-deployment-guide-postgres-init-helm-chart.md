---
title: Postgres Init Helm Chart
type: source
slug: source-gitbook-deployment-deployment-guide-postgres-init-helm-chart
sources:
  - gitbook/deployment/deployment-guide/postgres-init-helm-chart.md
related:
  - concept-openg2p-deployment
  - entity-openg2p-deployment
  - entity-pbms
  - entity-postgres-init
tags:
  - deployment
  - postgresql
  - helm
  - kubernetes
  - infrastructure
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 78ea5bdb4a677b7a6df76716122709cc21335cb6f7b295c3c22d683859c0d6bb
source_urls:
  - https://docs.openg2p.org/operations/deployment/deployment-guide/postgres-init-helm-chart
external_refs:
  - kind: jira
    key: G2P-5186
    url: 'https://openg2p.atlassian.net/browse/G2P-5186'
---
## Origin

GitBook documentation page at `gitbook/deployment/deployment-guide/postgres-init-helm-chart.md`, describing the `postgres-init` Helm chart from the `github.com/openg2p/postgres-init` repository.

## Summary

The `postgres-init` Helm chart was created to provision databases on an existing PostgreSQL server as part of the new OpenG2P deployment model, where a single shared PostgreSQL instance serves an entire sandbox or namespace. It replaces the previous pattern where modules like Registry and PBMS each ran their own PostgreSQL pod. The chart creates one or more databases, a DB user, a Kubernetes secret containing the user password, and optionally installs PostgreSQL extensions. The init script is idempotent — re-running it against already-provisioned databases is safe and exits cleanly. The Kubernetes secret is set to `keep` mode so it survives Helm uninstalls, matching the persistence of the database itself. In production, the PostgreSQL host is an external storage-node instance, not an in-cluster service.

## Key claims

- OpenG2P's current deployment model uses **one shared PostgreSQL server per sandbox/namespace**, replacing per-module PostgreSQL pods.
- The chart creates databases, a single DB user, and a Kubernetes secret; it also installs optional extensions such as `pg_trgm`.
- The init script is **idempotent**: existing databases and users are left untouched on re-runs.
- The generated Kubernetes secret uses `keep` mode so it is not deleted when the Helm chart is uninstalled.
- In production, `postgresql.host` must point to the external storage-node address, not the in-cluster `commons-postgresql` service.
- Superuser credentials are read from the `commons-postgresql` Kubernetes secret (created by the environment-provisioning stage).
- The chart is typically **embedded inside module deployment charts** and does not need to be run from the command line directly.
- Tear-down requires manual deletion of the database, DB user, and Kubernetes secret; Helm uninstall alone is insufficient.
- Version 1.2.0 (stable, Jun 2026) adds job-name truncation to meet the 63-character Kubernetes label limit, re-syncs the DB user password on every run for idempotency, and converts the Job from a Helm hook to a regular resource to avoid deadlocks when PostgreSQL is in the same release.

## Terminology introduced

- **postgres-init** — the OpenG2P Helm chart responsible for pre-creating databases and users on a shared PostgreSQL server before module installation.
- **commons-postgresql** — the Kubernetes secret (and in-cluster service name) holding PostgreSQL superuser credentials, created by the environment-provisioning stage.
- **keep mode** — a Helm secret policy that prevents the secret from being deleted on `helm uninstall`.

## Cross-references

- OpenG2P Registry (previously used its own PostgreSQL pod, now relies on the shared server provisioned by this chart)
- PBMS (same history as Registry)
- Kubernetes / Helm deployment infrastructure
- Rancher (mentioned as one interface for manually deleting secrets during tear-down)

## Notes for synthesis

- The version table lists 1.2.0 with a "Last modified" date of 23-Jun-2026, which is after the current date of 2026-07-07 only by a few weeks — plausible for a recently released version; no contradiction flagged.
- The chart's idempotency claim is reinforced by the 1.2.0 changelog ("re-syncs the DB user password on every run → idempotent"), suggesting earlier versions may not have been fully idempotent for the password sync case — worth noting if entity pages discuss upgrade behaviour.
- The hint block distinguishing in-cluster vs production host configuration is an important operational nuance that synthesis passes covering deployment topology should surface.

## Links in the source

- [postgres-init](https://github.com/openg2p/postgres-init)
- [values.yaml](https://github.com/OpenG2P/postgres-init/blob/develop/chart/values.yaml)
- [secret](https://github.com/OpenG2P/postgres-init/blob/develop/chart/templates/secret.yaml)
- [OpenG2P/postgres-init/tree/v1.2.0](https://github.com/OpenG2P/postgres-init/tree/v1.2.0)
- [OpenG2P/postgres-init/tree/v1.1.0](https://github.com/OpenG2P/postgres-init/tree/v1.1.0)
- [OpenG2P/postgres-init/tree/v1.0.0](https://github.com/OpenG2P/postgres-init/tree/v1.0.0)
