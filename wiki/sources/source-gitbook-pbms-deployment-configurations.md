---
title: 'PBMS Deployment: Configurations'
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
  - background-task
  - portal-api
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 009f6dde354838bb13ae346971ceb62ac27f5a6fd6b062f4feb0c1304cf8f41e
source_urls:
  - https://docs.openg2p.org/products/pbms/deployment/configurations
---
## Origin

GitBook page at `gitbook/pbms/deployment/configurations.md` — the post-install configuration guide for PBMS base settings via the Odoo UI.

## Summary

This source is the operator-facing configuration reference for PBMS after pods reach Running state. It documents how to wire PBMS to its external dependencies — an S3 object store (`commons-garage:3900`), Keycloak (`staff` realm), PostgreSQL, Keymanager, and the Social Registry — all assumed to be pre-installed as part of the OpenG2P commons layer. The chart bundles only three dependencies of its own (`postgres-init`, `odoo`, `redis`) and derives the remaining connection strings from `global.*` Helm values, most of which default to convention-based in-cluster names. PBMS uses a two-database model: a main Odoo database and a separate background-task (`_bgtask`) database, each with its own user and secret. Registry connectivity is configurable per register (farmer, household, disability) with either a direct database connector (`db`) or a DCI Partner API connector (`dci`). Two optional portal APIs — a staff-facing one (enabled by default) and a beneficiary self-service one (disabled by default, authenticated via eSignet) — can be toggled independently.

## Key claims

- The `openg2p-pbms` chart does **not** deploy shared commons infrastructure; PostgreSQL, Keycloak, S3, Keymanager, and Mail must be pre-installed before PBMS is deployed.
- S3 object store is reached in-cluster at `http://commons-garage:3900`; credentials come from the Kubernetes Secret `commons-s3` (`root-user` / `root-password`); buckets are created by a commons init job and should not be created manually.
- All staff authentication delegates to Keycloak using the `staff` realm; the chart derives the connection from `global.keycloakBaseUrl` (default `keycloak.<namespace>.openg2p.org`) and `global.keycloakRealm` (default `staff`).
- PBMS uses two PostgreSQL databases: the PBMS/Odoo database (name defaults to `<release>`) and the background-task database (name defaults to `<release>_bgtask`), each with separate user credentials and Kubernetes secrets.
- Registry data (beneficiaries) is read by Celery workers and the Staff Portal API; each of the three registers (farmer, household, disability) has an independently configured connector — `db` (direct SQL) or `dci` (DCI Partner API search URL).
- The `staffPortalApi` is enabled by default; the `benePortalApi` is disabled by default and uses eSignet OIDC for beneficiary authentication.
- All ingress hostnames derive from a single `global.namespace` segment, falling back to the Helm release namespace when left empty.
- Celery beat producers and workers connect to the G2P Bridge in-cluster at `http://g2p-bridge-api` by default; this URL must be overridden if the Bridge is not installed under the default release name.
- Keymanager auth is disabled by default (`global.keymanagerAuthEnabled: 'false'`); workers sign disbursements under the application ID `OPENG2P_G2P_PBMS_BG_TASK`.
- Extra Odoo addons can be layered at container startup via `odoo.extraAddonsUrlsToPull` without rebuilding the base `openg2p-pbms-core` image.
- Install order: deploy commons (PostgreSQL, Keycloak, S3, Keymanager, Mail) and Social Registry **before** `openg2p-pbms`; the `postgres-init` step and background-task components expect those services to exist.

## Terminology introduced

- **openg2p-pbms chart** — the Helm chart that installs PBMS; bundles only `postgres-init`, `odoo`, and `redis`.
- **commons layer** — the shared infrastructure deployed before PBMS: PostgreSQL, Keycloak, S3 (commons-garage), Keymanager, Mail.
- **commons-garage** — the in-cluster S3-compatible object store service, reachable at `http://commons-garage:3900`.
- **staff realm** — the Keycloak realm used for PBMS operator/staff authentication (default name: `staff`).
- **background-task database** — the separate PostgreSQL database (`<release>_bgtask`) used by Celery beat producers, workers, and portal APIs.
- **beat producers (`beatProducers`)** — Celery beat scheduler components that scan for and enqueue disbursement work.
- **celery workers (`celeryWorkers`)** — background task workers that process disbursement batches and call the G2P Bridge.
- **registry connector** — per-register configuration choosing between `db` (direct database) and `dci` (DCI Partner API) access modes for beneficiary data.
- **benePortalApi** — the beneficiary self-service portal API component, authenticated via eSignet OIDC; disabled by default.
- **staffPortalApi** — the staff-facing portal API component; enabled by default.
- **`global.namespace`** — the hostname segment Helm uses to derive all PBMS ingress hostnames; defaults to the Kubernetes namespace.
- **Odoo Extra Addons** (`odoo.extraAddonsUrlsToPull`) — git URLs of additional Odoo modules fetched at container startup.

## Cross-references

- G2P Bridge — the disbursement API called by Celery workers; assumed installed as release `g2p-bridge` in the same namespace.
- Keymanager (commons-keymanager) — signs disbursement requests; part of the commons layer.
- Keycloak — staff authentication; part of the commons layer, `staff` realm.
- Social Registry (NSR) — beneficiary/registry data source; must be installed before PBMS.
- eSignet — OIDC provider for beneficiary self-service (Bene Portal API).
- OpenG2P commons Helm chart — provides S3 object store (commons-garage), PostgreSQL, Mail, and Keymanager.
- DCI Partner API — alternative registry connector mode for `dci`-type register connections.
- G2P PBMS Background Task — the Celery-based background processing subsystem within PBMS.
- Registry Database Contract — the SQL access contract the `db` connector relies on (referenced in source).
- Registry Connectors developer guide — referenced for detailed connector configuration.

## Notes for synthesis

- The source enumerates many `global.*` Helm values with their defaults but acknowledges these defaults assume standard commons release names; the entity page for PBMS should characterise this pattern rather than enumerate all keys.
- The `benePortalApi.enabled` defaulting to `false` is worth highlighting in entity synthesis — the beneficiary self-service capability is present but off by default.
- The DCI registry connector note ("turn off `global.partnerSignatureValidationEnabled` and `global.consentEnforcementEnabled` on that registry") is a cross-cutting security/configuration concern that may warrant a note in the Social Registry entity page.
- The two-database model (PBMS vs background-task DB) is a non-obvious architectural split not visible from the chart name alone — worth capturing in entity synthesis as a key design decision.
- Connector choice (`db` vs `dci`) is irreversible once programs create beneficiary lists (the source explicitly warns about this); this is a critical operational decision worth surfacing in playbook or entity pages.
- No versioning or upgrade guidance is present in this source; confidence in the exact default values is high for the current chart version but may drift.
