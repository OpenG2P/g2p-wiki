---
title: Configure External Database to Connect OpenG2P Environment
type: source
slug: >-
  source-gitbook-deployment-deployment-guide-configure-external-database-to-connect-openg2p-environment
sources:
  - >-
    gitbook/deployment/deployment-guide/configure-external-database-to-connect-openg2p-environment.md
related:
  - entity-openg2p-deployment
  - entity-pbms
tags:
  - deployment
  - postgresql
  - database
  - infrastructure
  - configuration
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 6408cbe6e0343438444453ba5e927bfec7544249f066eaaf182aca1e7c4340d6
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/deployment-guide/configure-external-database-to-connect-openg2p-environment
---
## Origin

GitBook page at `gitbook/deployment/deployment-guide/configure-external-database-to-connect-openg2p-environment.md`, part of the OpenG2P deployment guide series.

## Summary

This guide describes how to install and configure an external host-level PostgreSQL instance for OpenG2P production environments, and how to wire additional modules (SocialRegistry/PBMS, ODK) to that instance via Rancher UI. The document clarifies that external PostgreSQL is already the production default — the in-cluster Bitnami PostgreSQL is disabled (`postgresql.enabled=false`) and infrastructure automation provisions the host instance and per-environment databases for commons automatically. Operators only need this guide to stand up the host PostgreSQL manually or to add a new module's database. Key configuration steps cover postgresql.conf tuning (`listen_addresses`, `max_connections=500`, `wal_level=logical`), pg_hba.conf access rules, and Helm values for the `externalDatabase` block and ODK's `envVars`.

## Key claims

- In production, OpenG2P runs one external host PostgreSQL on the Storage node; the in-cluster Bitnami PostgreSQL chart is disabled with `postgresql.enabled=false`.
- Infrastructure and environment automation already provision the host PostgreSQL and create per-environment databases/users for `commons`; manual steps are only needed for additional modules (SocialRegistry/PBMS, ODK).
- PostgreSQL must be configured with `listen_addresses = '*'`, `max_connections = 500`, and `wal_level = logical` in `postgresql.conf`.
- `pg_hba.conf` must allow TCP/IP host connections from `0.0.0.0/0` using `scram-sha-256` authentication.
- The postgres superuser password must not contain the special characters `@`, `#`, or `-`.
- Wiring a module to the external database in Rancher UI requires setting `postgresql.enabled: false` and populating the `externalDatabase` block (host, port, database, user, password, `create: false`).
- ODK Central uses a different config structure: `odk-central.backend.envVars` for `DB_HOST`, `DB_NAME`, `DB_USER` and `envVarsFrom` for `DB_PASSWORD`.
- The reporting init job uses `envVars.DB_HOSTNAME`, `DB_NAME`, `DB_USER` and `envVarsFrom.DB_PASS`.
- Example databases provisioned are `socialregistrydb` (owner `socialregistryuser`) and `odkdb` (owner `odkuser`), both created with `TEMPLATE = template0` and `ENCODING = 'UTF8'`.

## Terminology introduced

- **Storage node** — the infrastructure node dedicated to hosting the external PostgreSQL instance in production.
- **externalDatabase** — Helm values block used to point an OpenG2P module at a host-level PostgreSQL instead of the bundled in-cluster Bitnami chart.
- **commons** — the set of core OpenG2P services/databases whose host PostgreSQL provisioning is handled automatically by infrastructure automation.

## Cross-references

- Access a Database from Outside the Cluster (deployment guide) — specifically the "Host PostgreSQL (production)" section.
- SocialRegistry module — one of the modules wired to the external database.
- PBMS (Payments and Benefits Management System) — the other primary module wired to the external database alongside SocialRegistry.
- ODK Central — a third-party data collection tool integrated into OpenG2P and connected via the external database.
- Rancher UI — the Kubernetes management interface used to configure Helm values for module deployments.

## Notes for synthesis

- The guide uses `socialregistrydb/pbmsdb` notation in YAML snippets (slash-separated alternatives), indicating SocialRegistry and PBMS share the same Helm chart but use different database names depending on which is being deployed; synthesis should not treat this as a single combined database name.
- The high-availability PostgreSQL cluster reference points to an external third-party article (`servermania.com`) with no internal documentation; the HA setup is out of scope for this guide.
- The document is explicitly scoped to manual setup and module wiring — it is not the authoritative source for the automated provisioning that handles `commons`; that automation's details are not documented here.
