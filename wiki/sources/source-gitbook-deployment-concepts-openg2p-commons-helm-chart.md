---
title: Commons Helm Charts 2.x
type: source
slug: source-gitbook-deployment-concepts-openg2p-commons-helm-chart
sources:
  - gitbook/deployment/concepts/openg2p-commons-helm-chart.md
related:
  - concept-openg2p-deployment
tags:
  - helm
  - deployment
  - infrastructure
  - kubernetes
  - keycloak
  - postgresql
  - commons
created: 2026-05-05T00:00:00.000Z
updated: 2026-05-05T00:00:00.000Z
confidence: high
source_hash: d678170d0c3d0d36a3479215cb478f0c0e4aaf1c849a9528d882122be1dabc11
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/concepts/openg2p-commons-helm-chart
---
## Origin

GitBook page at `gitbook/deployment/concepts/openg2p-commons-helm-chart.md`, documenting the design rationale and configuration of the OpenG2P Commons Helm charts version 2.x.

## Summary

The OpenG2P Commons deployment (v2.x) is split into two Helm charts: `openg2p-commons-base` (infrastructure layer: Keycloak, PostgreSQL, Redis, Kafka, OpenSearch, MinIO, SoftHSM, Mail, Client Secrets Sync) and `openg2p-commons-services` (application services: Superset, eSignet, Keymanager, ODK Central, Master Data, Reporting, IAM Service, Audit Manager, and others). The split was necessitated by Rancher's incompatibility with Helm hooks, which caused ordering issues in the prior single-chart design. Each environment gets its own Keycloak instance; init jobs (postgres-init, keycloak-init, client-secrets-sync) run as regular Kubernetes resources rather than hooks. The charts default to sandbox-friendly resource limits and support switchover to an external PostgreSQL server for production deployments. Version 2.0.0 (released 21-Apr-2026) is the stable release; it is explicitly incompatible with 1.x.

## Key claims

- v2.x splits deployment into `openg2p-commons-base` and `openg2p-commons-services`; the split was required because Rancher does not execute Helm hooks.
- Neither chart uses Helm hooks; all init jobs run as regular Kubernetes resources.
- Each environment gets a dedicated Keycloak instance (not shared); admin credentials are auto-generated and stored in a Kubernetes secret.
- `keycloak-init` creates `master` and `staff` realms with associated OIDC clients (`openg2p-superset`, `openg2p-opensearch`, `openg2p-kafka`, `openg2p-minio`, `openg2p-odk`, `staff-portal`).
- `client-secrets-sync` fetches OIDC client secrets from Keycloak and stores them as Kubernetes secrets.
- Two Keycloak URL paths are maintained: `global.keycloakInternalUrl` (pod-to-pod HTTP) and `global.keycloakBaseUrl`/`global.keycloakExternalIssuerUrl` (browser-facing HTTPS OAuth redirects).
- All services share a single PostgreSQL instance by default; `postgres-init` creates per-service databases and users with randomly generated passwords.
- External PostgreSQL is supported by setting `global.postgresqlHost`, `global.postgresqlSecret`, and `global.postgresqlSecretKey`; the superuser secret must be pre-created before `helm install`.
- Log retention is managed via an OpenSearch ISM policy; default retention is 7 days for `logstash-*` indexes (configurable via `opensearch.ismPolicy.retentionDays`).
- A default OpenSearch saved search is auto-imported on install with ERROR filter toggle and pod-name substring search (configurable via `opensearch.savedSearch.enabled`).
- Default resource limits are sandbox-friendly (e.g., Keycloak: 1Gi memory / 512m JVM heap); production deployments should override these.
- The Audit Manager service (Kafka-backed, stores audit trail in PostgreSQL) is included in `openg2p-commons-services` as of the 2.0.0-develop in-progress version.
- Helm `global.*` values from parent charts propagate to subcharts; parent values take precedence over subchart overrides.
- Version 1.x was a single chart; stable frozen versions include 1.0.0 (21-Jan-2026) and in-progress 1.1.0-develop and 1.2.0-develop.
- Stable v2.0.0 was released 21-Apr-2026; it is NOT compatible with 1.x.

## Terminology introduced

- **openg2p-commons-base** — the infrastructure-layer Helm chart (installed first); includes Keycloak, PostgreSQL, Redis, Kafka, OpenSearch, MinIO, SoftHSM, and supporting init/sync jobs.
- **openg2p-commons-services** — the application-services-layer Helm chart (depends on base); includes Superset, eSignet, Keymanager, ODK Central, IAM Service, Audit Manager, and others.
- **keycloak-init** — Kubernetes Job that creates Keycloak realms, clients, and themes after Keycloak is running.
- **postgres-init** — Kubernetes Job that creates per-service databases and users in PostgreSQL.
- **client-secrets-sync** — component that fetches OIDC client secrets from Keycloak and writes them to Kubernetes secrets.
- **ISM (Index State Management)** — OpenSearch policy used to automate log index retention and deletion.
- **SoftHSM** — software Hardware Security Module used for cryptographic key management.
- **Audit Manager** — centralized audit event collector service, Kafka-backed, persisting to PostgreSQL.
- **global.keycloakInternalUrl** — Helm global for the in-cluster Keycloak HTTP URL used by backend pods.
- **global.keycloakBaseUrl / global.keycloakExternalIssuerUrl** — Helm globals for the browser-facing HTTPS Keycloak URL.

## Cross-references

- OpenG2P Commons Deployment repository (`github.com/OpenG2P/openg2p-commons-deployment`)
- OpenG2P deployment model / new architecture documentation (`openg2p-deployment-model.md`)
- Environment installation instructions (`deployment-instructions/environment-installation.md`)
- Keycloak (identity provider, OIDC/OAuth2)
- PostgreSQL (shared database, with Bitnami chart for embedded; external RDS/Cloud SQL supported)
- Redis (cache; two instances: with and without auth)
- Kafka (message broker)
- OpenSearch (search, analytics, log aggregation)
- MinIO (object storage)
- eSignet (digital signature service)
- Keymanager (MOSIP cryptographic key management)
- ODK Central (data collection)
- Superset (data visualization)
- Fluent Operator (log shipping from pods to OpenSearch)
- Rancher (Kubernetes management platform; driver of the no-hooks design decision)

## Notes for synthesis

- The explicit incompatibility between v1.x and v2.x is significant for any entity page covering Commons deployment — migration path between versions is not described in this source.
- The Audit Manager service appears only in the 2.0.0-develop (in-progress) version table; its inclusion in stable 2.0.0 is not confirmed by this source and should be flagged as low confidence until a stable release note confirms it.
- TLS for external PostgreSQL is explicitly out of scope for the standard chart — worth noting in any deployment guidance page.
- The default sandbox resource limits table is detailed enough to be surfaced in an entity page on Commons deployment sizing.
- This source does not describe upgrade procedures from 1.x to 2.x — a gap worth tracking.
