---
title: PBMS Deployment Configurations
type: source
slug: source-gitbook-pbms-deployment-configurations
sources:
  - gitbook/pbms/deployment/configurations.md
related: []
tags:
  - pbms
  - deployment
  - configuration
  - odoo
  - keycloak
  - s3
  - helm
  - postgres
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: high
source_hash: 2d363917da1e7960e06abb56c11719e399b2a989b64d324aebae9504c33342ad
source_urls:
  - 'https://docs.openg2p.org/products/pbms/deployment/configurations'
---
## Origin

GitBook documentation page at `gitbook/pbms/deployment/configurations.md`, covering post-deployment base configuration of PBMS via the Odoo UI and Helm `values.yaml` overrides.

## Summary

This document describes the configuration steps required after all PBMS pods are running. It covers S3 document store setup, Keycloak staff authentication wiring, PBMS base settings in the Odoo UI, and the full set of Helm `global.*` keys that drive every configuration surface. PBMS depends on a commons layer (PostgreSQL, Keycloak, S3, Keymanager, Mail) and a Social Registry (NSR) release that must be installed before `openg2p-pbms`. The chart bundles only three dependencies of its own (`postgres-init`, `odoo`, `redis`) and derives all ingress hostnames from a single `global.namespace` segment. It uses a two-database model (one for Odoo/PBMS, one for background tasks) and supports two optional portal APIs (staff-facing enabled by default; beneficiary self-service disabled by default).

## Key claims

- PBMS pods are configured via the Odoo UI after reaching **Running** state; navigation path is **Apps → Settings → G2P PBMS Settings**.
- The S3 object store is provided by commons (`commons-garage`) at in-cluster address `http://commons-garage:3900`; credentials come from the Kubernetes Secret `commons-s3`.
- S3 buckets (`documents`, `templates`, `default`, etc.) are created by the commons S3 init job — operators should not create them manually.
- Staff/operator authentication is delegated entirely to Keycloak using the `staff` realm; the connection is derived from `global.keycloakBaseUrl` and `global.keycloakRealm`.
- The chart bundles only `postgres-init`, `odoo`, and `redis`; all other infrastructure (PostgreSQL, Keycloak, S3, Keymanager, Mail, Social Registry) must exist in the namespace before installation.
- All ingress hostnames derive from `global.namespace`, which falls back to the Kubernetes install namespace (`.Release.Namespace`) when left empty.
- PBMS uses two PostgreSQL databases on the same server: the main Odoo/PBMS database and a background-task database (`<release>_bgtask`), each with separate credentials provisioned by `postgres-init`.
- Registry data can be read via two connector modes: `db` (direct PostgreSQL read) or `dci` (Partner API over DCI protocol); the connector choice for a register must be fixed before any programs use it because stored registrant IDs differ between modes.
- The Staff Portal API (`staffPortalApi`) is enabled by default; the Bene Portal API (`benePortalApi`) is disabled by default and authenticates beneficiaries via eSignet OIDC rather than the staff Keycloak realm.
- Celery background-task throughput is tuned via `BG_TASK_CELERY_BEAT_PRODUCER_FREQUENCY`, `BG_TASK_CELERY_BEAT_BATCH_SIZE`, `BG_TASK_CELERY_BEAT_NO_OF_TASKS_TO_PROCESS`, and `BG_TASK_CELERY_WORKERS_BATCH_SIZE`; default batch size is 500 records.
- Celery workers connect to G2P Bridge at `http://g2p-bridge-api` by default (`BG_TASK_CELERY_WORKERS_G2P_BRIDGE_BASE_URL`).
- Keymanager auth is disabled by default; Keymanager is reached in-cluster at `http://commons-keymanager`; application ID for signing keys is `OPENG2P_G2P_PBMS_BG_TASK`.
- Extra Odoo addons can be layered on top of the base image at startup via `odoo.extraAddonsUrlsToPull` without rebuilding the image.
- For DCI registry connectors, `global.partnerSignatureValidationEnabled` and `global.consentEnforcementEnabled` must be disabled on the target registry, and the Partner API must remain cluster-internal only.

## Terminology introduced

- **commons layer** — shared infrastructure (PostgreSQL, Keycloak, S3 object store, Keymanager, Mail) installed as a prerequisite before PBMS; not bundled in the `openg2p-pbms` chart.
- **commons-garage** — default in-cluster service name and hostname for the S3 object store (`http://commons-garage:3900`).
- **commons-s3** — Kubernetes Secret name holding S3 root credentials (`root-user` / `root-password`).
- **staff realm** — Keycloak realm name used for PBMS operator/staff authentication (default: `staff`).
- **background-task database** — the second PostgreSQL database (`<release>_bgtask`) used by Celery beat producers, workers, and portal APIs; distinct from the main PBMS/Odoo database.
- **postgres-init** — bundled Helm sub-chart responsible for provisioning the two PBMS databases and their users on the shared PostgreSQL server.
- **db connector** — registry connector mode that reads beneficiary data directly from the registry PostgreSQL database.
- **dci connector** — registry connector mode that reads beneficiary data via the registry's Partner API using the DCI sync-search protocol.
- **beatProducers** — Celery beat producer components that scan for disbursement work on a configurable frequency.
- **celeryWorkers** — Celery worker components that process disbursement batches and call the G2P Bridge API.
- **Bene Portal API** — optional beneficiary self-service API component, authenticated via eSignet OIDC; disabled by default.
- **Staff Portal API** — staff-facing portal API component; enabled by default; authenticated via the Keycloak staff realm.
- **global.namespace** — Helm value controlling the hostname segment used to derive all ingress URLs; falls back to the Kubernetes release namespace when empty.
- **Odoo Extra Addons** — mechanism to fetch additional git-hosted Odoo addon modules at container startup via `odoo.extraAddonsUrlsToPull`.

## Cross-references

- Keycloak (commons authentication service)
- S3 object store / commons-garage (commons storage service)
- Keymanager (commons digital signing service)
- G2P Bridge API (disbursement dispatch target for Celery workers)
- Social Registry / NSR (registry providing beneficiary data to PBMS)
- OpenG2P Commons Helm chart (provisions shared infrastructure prerequisites)
- Registry Database Contract (defines the SELECT permissions needed for `db` connector)
- Registry Connector documentation (details on `db` vs `dci` connector configuration)
- eSignet (OIDC provider for Bene Portal API beneficiary authentication)
- Rancher (UI used to discover virtual service hostnames and configure forms)
- Istio Virtual Services (used to locate PBMS and background-task hostnames post-deploy)

## Notes for synthesis

- The document conflates Helm `values.yaml` configuration with Odoo UI post-deploy steps; synthesis of an entity page for PBMS should distinguish these two configuration surfaces clearly.
- The two-database model (PBMS/Odoo + background-task) is a non-obvious design choice — the rationale (Celery workers and portal APIs need their own schema separate from Odoo's internal database) is implicit rather than stated explicitly.
- The warning that registry connector choice must be fixed before programs use a register (because stored registrant IDs differ) is a critical operational constraint that entity and playbook pages should surface prominently.
- The DCI connector security requirements (disable signature validation and consent enforcement, keep API cluster-internal) represent a security trade-off worth flagging in a concept or comparison page on registry connectors.
- The `global.namespace` defaulting to `.Release.Namespace` means operators who don't set it explicitly still get correct hostnames — this implicit behavior is easy to miss and worth calling out in deployment guides.
- Keymanager auth being disabled by default (`global.keymanagerAuthEnabled = 'false'`) is a security-relevant default that synthesis should flag in any security posture or hardening guidance.
