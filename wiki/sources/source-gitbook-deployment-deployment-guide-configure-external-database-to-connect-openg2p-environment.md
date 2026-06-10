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
  - database
  - configuration
  - infrastructure
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: d8d8a7debd902635fb2e9f55e0c676f518ef1c7017ab495abb2f420d647c6eed
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/deployment-guide/configure-external-database-to-connect-openg2p-environment
---
## Origin

GitBook deployment guide at `gitbook/deployment/deployment-guide/configure-external-database-to-connect-openg2p-environment.md`, covering PostgreSQL external database setup for OpenG2P environments.

## Summary

This guide describes how to install and configure an external PostgreSQL database node for use with OpenG2P deployments, replacing the default bundled PostgreSQL. It covers OS-level PostgreSQL installation, server configuration (listen addresses, max connections, WAL level, host-based auth), creation of dedicated roles and databases for Social Registry and ODK, and the Rancher UI YAML parameters needed to point deployed services at the external database instead of their built-in PostgreSQL instances. A brief pointer to external high-availability cluster resources is included.

## Key claims

- PostgreSQL is installed via `apt` on the external node; version 14 is implied by the config file path `/etc/postgresql/14/main/`.
- `postgresql.conf` must be configured with `listen_addresses = '*'`, `max_connections = 500`, and `wal_level = logical` for the external database to work with OpenG2P.
- `pg_hba.conf` must allow TCP/IP connections from `0.0.0.0/0` (all IPv4) using `scram-sha-256` authentication.
- The default `postgres` user password must not contain the special characters `@`, `#`, or `-`.
- Two databases and their owner roles are created: `socialregistrydb` / `socialregistryuser` and `odkdb` / `odkuser`.
- To use an external database in Rancher-based deployment, the built-in `postgresql.enabled` must be set to `false` and an `externalDatabase` block added with host, port, database name, user, and password.
- The ODK Central backend receives external DB credentials via `envVars` and `envVarsFrom` fields under `odk-central.backend`.
- The `reportingInit` component also requires its own `envVars` block pointing at the external database.
- PostgreSQL listens on port 5432.

## Terminology introduced

- `externalDatabase` — Helm/Rancher YAML key block used to configure an out-of-cluster database connection for SocialRegistry, PBMS, and related services.
- `reportingInit` — a deployment component that requires its own database connection configuration separate from the main application service.
- `wal_level = logical` — PostgreSQL write-ahead log level required for the OpenG2P setup, enabling logical replication.

## Cross-references

- Social Registry (SocialRegistry) — one of the primary services configured to use the external database.
- PBMS — referenced alongside Social Registry as an alternate target for the same external database configuration pattern.
- ODK Central — second service family requiring external database configuration, with a distinct YAML structure under `odk-central.backend`.
- Rancher UI — the deployment platform through which YAML-based configuration is applied.

## Notes for synthesis

- The guide conflates Social Registry and PBMS configuration in the same YAML snippets (e.g., `socialregistrydb/pbmsdb`), implying the two share a configuration path but may use different databases. Synthesis of entity pages should not assume they share a single database.
- No mention of backup, monitoring, or connection pooling beyond `max_connections = 500`; this guide covers only initial setup.
- The high-availability pointer is an external link, not an internal OpenG2P resource — synthesis should not treat HA cluster configuration as covered by OpenG2P documentation.
- `wal_level = logical` suggests logical replication may be used downstream (e.g., for reporting or CDC), but the guide does not explain why this setting is required.
