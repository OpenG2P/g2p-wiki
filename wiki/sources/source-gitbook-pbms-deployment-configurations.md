---
title: 'PBMS Deployment: Configurations'
type: source
slug: source-gitbook-pbms-deployment-configurations
sources:
  - gitbook/pbms/deployment/configurations.md
related:
  - entity-g2p-bridge
  - entity-openg2p-deployment
  - entity-pbms
  - entity-postgres-init
tags:
  - pbms
  - deployment
  - configuration
  - helm
  - keycloak
  - minio
  - postgresql
  - odoo
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: fb799439cb41e43d826e0c5478e9151103ed6cbb5ab038586ed85b816fdbfc9a
source_urls:
  - 'https://docs.openg2p.org/latest/pbms/deployment/configurations'
---
## Origin

GitBook page at `gitbook/pbms/deployment/configurations.md` — base configuration instructions for PBMS post-installation via the Odoo UI and Helm `values.yaml`.

## Summary

This document covers all post-install configuration steps required to bring a PBMS instance into an operational state. It describes how to configure Minio as the S3 document store, wire Keycloak for staff authentication, and set PBMS base settings (background-task and bridge API URLs, document store selection, Keymanager toggle). A detailed reference table documents every `global.*` Helm key governing external dependencies (PostgreSQL, Keycloak, MinIO, Keymanager, Mail, Social Registry), namespace-derived hostnames, the two-database model (PBMS/Odoo database and background-task database), and background-task throughput tuning. The two optional Portal API components (Staff Portal, Bene Portal) and the mechanism to pull extra Odoo addons at startup are also covered.

## Key claims

- Prerequisites are: a running Keycloak instance, a running Minio object store, admin access to PBMS.
- Minio is configured by creating a bucket, then registering a **Storage Backend** of type **Amazon S3** in the Odoo UI under *Settings → Technical → Storage Backend*; the recommended in-cluster URL is `http://minio-pbms:9000`.
- PBMS delegates all staff authentication to Keycloak using the `staff` realm; the connection is governed by `global.keycloakBaseUrl` (default `https://keycloak.<namespace>.openg2p.org`) and `global.keycloakRealm` (default `staff`).
- The `openg2p-pbms` Helm chart does **not** deploy commons infrastructure; it requires PostgreSQL, Keycloak, MinIO, Keymanager, Mail, and Social Registry (NSR) to be pre-installed in the namespace.
- Install order: commons layer and NSR release **before** `openg2p-pbms`, because `postgres-init` needs the `commons-postgresql` secret and the portal components need the NSR database.
- All ingress hostnames derive from a single `global.namespace` segment (falls back to `Release.Namespace` when empty).
- PBMS uses **two** PostgreSQL databases on the same server: the main Odoo database and a separate background-task database (`<release>_bgtask`), each with its own user and Kubernetes secret.
- The NSR connection defaults assume the Social Registry was installed with release name `registry`; override all four `global.registry*` keys if a different release name was used.
- The Staff Portal API is enabled by default; the Bene Portal API is disabled by default and authenticates beneficiaries via eSignet OIDC.
- Background-task throughput is tuned via `BG_TASK_CELERY_BEAT_PRODUCER_FREQUENCY` (default 20 s), `BG_TASK_CELERY_BEAT_BATCH_SIZE` (default 500), and `BG_TASK_CELERY_WORKERS_BATCH_SIZE` (default 500).
- Celery workers reach the G2P Bridge at `http://g2p-bridge-api` in-cluster by default; override `BG_TASK_CELERY_WORKERS_G2P_BRIDGE_BASE_URL` when the bridge service name or namespace differs.
- Keymanager authentication is disabled by default (`global.keymanagerAuthEnabled: 'false'`); set to `'true'` and supply auth credentials for secured environments.
- Extra Odoo addons can be pulled at container startup via `odoo.extraAddonsUrlsToPull` (comma-separated git URLs), avoiding image rebuilds for site-specific modules.

## Terminology introduced

- **Storage Backend** — Odoo configuration record (type Amazon S3) pointing at Minio; selected in PBMS base settings to become the active document store.
- **Background-task database** — second PostgreSQL database (`<release>_bgtask`) used exclusively by Celery beat producers, workers, and portal APIs.
- **Beat producers** (`beatProducers`) — Celery component that scans for work on a fixed interval and enqueues disbursement tasks.
- **Celery workers** (`celeryWorkers`) — workers that consume enqueued tasks and call the G2P Bridge to create disbursement envelopes.
- **Staff Portal API** — optional PBMS API component serving operators; enabled by default.
- **Bene Portal API** — optional self-service API for beneficiaries; disabled by default, authenticated via eSignet OIDC.
- **`global.namespace`** — single Helm key controlling the hostname segment shared across all PBMS ingress routes.
- **`postgres-init`** — bundled Helm sub-chart that provisions PBMS and background-task databases and users on the pre-existing PostgreSQL server.

## Cross-references

- Keycloak (commons layer)
- Minio (commons object store)
- PostgreSQL / `commons-postgresql`
- Keymanager / `commons-keymanager`
- Social Registry (NSR) — read by background-task workers and Staff Portal API
- G2P Bridge — called by Celery workers to create disbursement envelopes
- eSignet — OIDC provider for the Bene Portal API
- Odoo — underlying application server for PBMS
- Rancher — operations UI used to locate secrets, virtual services, and hostnames

## Notes for synthesis

- The source is a Helm/ops-facing document; it is authoritative for `global.*` key names and defaults but does not explain the domain meaning of the two-database split — that rationale should be captured in the entity page for PBMS if inferable from other sources.
- The Bene Portal API section notes eSignet as the OIDC issuer for beneficiary self-service but does not describe the beneficiary data model or use-cases; a dedicated flow or entity page would need to cover that.
- The document states that `postgres-init` depends on the `commons-postgresql` secret already existing, implying a hard ordering constraint; this ordering constraint is worth surfacing in any deployment playbook.
- `BG_TASK_CELERY_WORKERS_G2P_BRIDGE_BASE_URL` hardcodes an assumption about the bridge release name (`g2p-bridge`) and namespace co-location; this is a common override point that should be flagged in deployment guidance.
