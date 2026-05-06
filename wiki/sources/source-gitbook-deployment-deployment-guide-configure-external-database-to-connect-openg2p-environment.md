---
title: Configure External Database to Connect OpenG2P Environment
type: source
slug: >-
  source-gitbook-deployment-deployment-guide-configure-external-database-to-connect-openg2p-environment
sources:
  - >-
    gitbook/deployment/deployment-guide/configure-external-database-to-connect-openg2p-environment.md
related: []
tags:
  - deployment
  - postgresql
  - external-database
  - configuration
  - social-registry
  - odk
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: d8d8a7debd902635fb2e9f55e0c676f518ef1c7017ab495abb2f420d647c6eed
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/deployment-guide/configure-external-database-to-connect-openg2p-environment
---
## Origin

GitBook deployment guide at `gitbook/deployment/deployment-guide/configure-external-database-to-connect-openg2p-environment.md`, covering PostgreSQL external database setup for OpenG2P environments.

## Summary

This guide describes how to install and configure an external PostgreSQL database for use with an OpenG2P environment. It covers installing PostgreSQL on a dedicated node, configuring it to accept remote connections, and creating the required databases and roles for Social Registry and ODK. It also documents how to wire these external databases into OpenG2P services during deployment via the Rancher UI by editing Helm chart YAML to disable the bundled PostgreSQL and point services at the external host.

## Key claims

- PostgreSQL must be installed on the external database node and configured with `listen_addresses = '*'`, `max_connections = 500`, and `wal_level = logical` in `postgresql.conf`.
- `pg_hba.conf` must be updated to allow TCP/IP connections from any IPv4 address (0.0.0.0/0) using scram-sha-256 authentication.
- PostgreSQL listens on port 5432; this port must be confirmed active with `ss -nlt | grep 5432`.
- The default `postgres` user password must be set; it must combine lowercase, uppercase, and numbers and must not contain the special characters `@`, `#`, or `-`.
- Two databases are required: `socialregistrydb` (owned by `socialregistryuser`) and `odkdb` (owned by `odkuser`), each created with `TEMPLATE = template0` and `ENCODING = 'UTF8'`.
- During Rancher UI deployment, the bundled `postgresql.enabled` must be set to `false` and an `externalDatabase` block must be added specifying host, port, database name, user, and password.
- ODK Central's backend is configured via `envVars` (`DB_HOST`, `DB_NAME`, `DB_USER`) and `envVarsFrom` (`DB_PASSWORD`) under `odk-central.backend`.
- The `reportingInit` component also requires its own `DB_HOSTNAME`, `DB_NAME`, `DB_USER`, and `DB_PASS` environment variables pointing to the external database.

## Terminology introduced

- **externalDatabase** — Helm chart configuration block used to replace the bundled PostgreSQL with a remote database host.
- **socialregistrydb / socialregistryuser** — the database and role name conventions used for the Social Registry module.
- **odkdb / odkuser** — the database and role name conventions used for the ODK Central integration.
- **reportingInit** — a deployment component that requires its own database connection configuration pointing to the Social Registry or PBMS database.

## Cross-references

- Social Registry module (uses `socialregistrydb`)
- PBMS module (uses `pbmsdb`, same configuration pattern as Social Registry)
- ODK Central integration (uses `odkdb`)
- Rancher UI deployment workflow
- Helm chart YAML editing via Rancher UI Edit YAML interface

## Notes for synthesis

- The guide references PostgreSQL 14 paths (`/etc/postgresql/14/main/`) explicitly; deployments on other PostgreSQL versions would need path adjustments — this version assumption is not flagged as a requirement.
- PBMS (`pbmsdb`/`pbmsuser`) appears inline as an alternative to Social Registry in the YAML snippets but is not set up in the standalone installation steps, which only cover `socialregistrydb` and `odkdb` — this gap may confuse readers deploying PBMS.
- The high-availability cluster reference points to an external third-party URL (`servermania.com`) rather than OpenG2P documentation; no HA setup instructions are provided in the source itself.
