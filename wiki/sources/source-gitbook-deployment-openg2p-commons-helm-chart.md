---
title: OpenG2P Commons Helm Chart
type: source
slug: source-gitbook-deployment-openg2p-commons-helm-chart
sources:
  - gitbook/deployment/openg2p-commons-helm-chart.md
related: []
tags:
  - deployment
  - helm
  - infrastructure
  - kubernetes
  - keycloak
  - postgresql
  - kafka
  - minio
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 563c0bd7f687a7bf20fc995789193f3b2436ebd5a22e0a84fd933ebfec63b62c
source_urls:
  - 'https://docs.openg2p.org/latest/deployment/openg2p-commons-helm-chart'
---
## Origin

GitBook page at `gitbook/deployment/openg2p-commons-helm-chart.md`, documenting the `openg2p-commons-deployment` repository's Helm charts for shared OpenG2P infrastructure.

## Summary

The OpenG2P Commons deployment is split into two Helm charts: `openg2p-commons-base` (infrastructure layer — Keycloak, PostgreSQL, Redis, Kafka, MinIO, SoftHSM, Mail, Client Secrets Sync) and `openg2p-commons-services` (application services — Superset, eSignet, Mock Identity System, Keymanager, ODK Central, Master Data, Reporting, Artifactory, IAM Service, Audit Manager). Release names are fixed (`commons` and `commons-services`) because cross-chart references hardcode them. The current production default is version `0.0.0`, which removed OpenSearch and moved to cluster-wide OTel + Grafana Loki for logging; the 2.0.0 line (stable April 2026) introduced per-environment Keycloak and broke compatibility with 1.x. External PostgreSQL is supported via three global overrides, but the superuser secret must be pre-created before `helm install` due to Helm's render-time secret resolution.

## Key claims

- The commons deployment uses two charts: `openg2p-commons-base` (infrastructure) and `openg2p-commons-services` (application services); they must be installed in that order.
- Release names are deliberately fixed: base must be installed as `commons`, services as `commons-services`; cross-chart references hardcode these names and the CLI scripts reject any other name.
- Version 0.0.0 (current production default as of June 2026) removed OpenSearch from commons; pod logging is now handled cluster-wide by OTel + Grafana Loki with no per-service Fluentd Flow/Output in the charts.
- Version 2.0.0 (April 2026) introduced per-environment Keycloak and is explicitly not compatible with 1.x versions.
- Each environment gets its own Keycloak instance; the `keycloak-init` job creates `master` and `staff` realms, and each chart owns its own OIDC clients (base creates `openg2p-kafka`, `openg2p-minio`; services creates `openg2p-superset`, `openg2p-odk`, `staff-portal`).
- MinIO exposes two Istio VirtualServices: `minio.<baseDomain>` → port 9001 (Console) and `minio-api.<baseDomain>` → port 9000 (S3 API).
- Charts maintain separate `global.keycloakInternalUrl` (pod-to-pod, HTTP) and `global.keycloakBaseUrl` / `global.keycloakExternalIssuerUrl` (browser-facing, HTTPS).
- Default resource limits are sandbox-sized (e.g. Keycloak 1Gi RAM / 512m JVM heap); production deployments must override them.
- For external PostgreSQL, the superuser K8s secret must be pre-created before `helm install` because multiple subcharts reference it at template render time.
- The `postgres-init` job requires the external PostgreSQL user to have `CREATE DATABASE` and `CREATE ROLE` privileges.
- 1.x versions (single-chart) are frozen; last was `1.2.0-develop` (March 2026).

## Terminology introduced

- **`openg2p-commons-base`** — the infrastructure Helm chart (Keycloak, PostgreSQL, Redis, Kafka, MinIO, SoftHSM, etc.), installed first, released as `commons`.
- **`openg2p-commons-services`** — the application services Helm chart (Superset, eSignet, IAM Service, Audit Manager, etc.), depends on base, released as `commons-services`.
- **`keycloak-init`** — Kubernetes Job that creates Keycloak realms, clients, and themes post-install.
- **`postgres-init`** — Kubernetes Job that creates databases and users in PostgreSQL for all services.
- **`client-secrets-sync`** — component that fetches OIDC client secrets from Keycloak and stores them as Kubernetes secrets.
- **`staff` realm** — Keycloak realm for staff portal logins, containing OIDC clients for internal OpenG2P services.
- **`global.keycloakInternalUrl`** — Helm global for pod-to-pod Keycloak access (HTTP, in-cluster).
- **`global.keycloakBaseUrl`** / **`global.keycloakExternalIssuerUrl`** — Helm globals for browser-facing Keycloak OAuth redirects (HTTPS, external).

## Cross-references

- OpenG2P Commons Deployment repository (`github.com/OpenG2P/openg2p-commons-deployment`)
- Keycloak (identity provider, OIDC/OAuth2)
- PostgreSQL (shared database, also supports external managed services like AWS RDS, Cloud SQL)
- Kafka (message broker) and Kafka UI
- MinIO (object storage, dual VirtualService routing)
- Redis (cache, two variants: with and without auth)
- SoftHSM (software HSM for key management)
- eSignet (digital signature service)
- Keymanager (cryptographic key management)
- ODK Central (data collection)
- Superset (dashboards)
- OpenG2P IAM Service (identity and access management API)
- OpenG2P Audit Manager (centralized audit event collector, Kafka-backed)
- OpenG2P Master Data service
- Grafana Loki + OpenTelemetry (cluster-wide logging pipeline, replaces former OpenSearch stack)
- Rancher (UI-based deployment via `catalog.cattle.io/release-name` annotation and `questions.yaml`)
- Three-node infrastructure automation (cluster-wide logging pipeline documentation)

## Notes for synthesis

- The versioning table lists `0.0.0` as the current production default but it lacks a tagged release link — it appears to be the HEAD of the default branch. Entity pages covering deployment should note that the "current" version is untagged/HEAD.
- The Audit Manager is new in the 2.0.0-develop line and listed in `openg2p-commons-services`; synthesis of entity pages for IAM and Audit Manager should reference these as commons-managed services.
- The removal of OpenSearch is a significant architectural change (from per-service Fluentd to cluster-wide OTel/Loki); any entity or concept pages referencing OpenSearch for logging should be flagged as potentially stale for environments on 0.0.0 or later.
- Simplified DB names noted for 2.0.0-develop (e.g. `iam`, `audit_manager`, `master_data` — no release-name prefix) may differ from what earlier entity pages document.
- TLS for external PostgreSQL is explicitly out of scope for the standard chart — worth noting as a gap if any deployment playbook assumes SSL connectivity.
