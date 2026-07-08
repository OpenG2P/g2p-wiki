---
title: Commons Helm Chart
type: source
slug: source-gitbook-deployment-openg2p-commons-helm-chart
sources:
  - gitbook/deployment/openg2p-commons-helm-chart.md
related:
  - entity-awe
  - entity-iam-service
  - entity-keycloak-init
  - entity-openg2p-commons-deployment
  - entity-openg2p-deployment
  - entity-openg2p-iam-service
  - entity-partner-management
  - entity-postgres-init
tags:
  - deployment
  - helm
  - infrastructure
  - kubernetes
  - keycloak
  - postgresql
  - minio
  - kafka
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 6ac20599a77b42b7a74b9b5b006c7b8b22edcf902c507a9d1ada20b70317fcd1
source_urls:
  - 'https://docs.openg2p.org/latest/deployment/openg2p-commons-helm-chart'
---
## Origin

GitBook page at `gitbook/deployment/openg2p-commons-helm-chart.md`, sourced from the OpenG2P documentation repository; source code at `github.com/OpenG2P/openg2p-commons-deployment`.

## Summary

The OpenG2P Commons Helm charts provide the shared infrastructure and application services that every OpenG2P environment depends on, split into two Helm charts: `openg2p-commons-base` (infrastructure layer: Keycloak, PostgreSQL, Redis, Kafka, MinIO, SoftHSM, Mail, Client Secrets Sync) and `openg2p-commons-services` (application services: Superset, eSignet, Mock Identity System, Keymanager, ODK Central, Master Data, Artifactory, IAM Service, Audit Manager, Partner Management). Release names are fixed (`commons` and `commons-services`) because cross-chart references hardcode them. The current develop version is `0.0.0-develop.128` (as of 03-Jul-2026), which added Partner Management to commons-services; earlier notable changes include AWE added at `.127` and OpenSearch removal at `0.0.0-develop` (02-Jun-2026). The charts support both embedded and external PostgreSQL, with the external path requiring a pre-created Kubernetes secret before `helm install`. Pod logging is handled cluster-wide by OpenTelemetry + Grafana Loki — there is no app-level logging config in these charts.

## Key claims

- The commons deployment is split into exactly two Helm charts: `openg2p-commons-base` (infrastructure) and `openg2p-commons-services` (application services); earlier 1.x was a single chart.
- Release names are deliberately fixed: base must be installed as `commons`, services as `commons-services`; cross-chart references (PostgreSQL host, Keycloak admin secret, IAM service URL) hardcode these names.
- Each OpenG2P environment gets its own Keycloak instance (per-environment, not shared); Keycloak external URL is `https://keycloak.<baseDomain>`, internal URL is `http://<release>-keycloak:80`.
- Keycloak-init creates a `master` realm and a `staff` realm; each chart owns its own Keycloak clients (`openg2p-commons-base` creates `openg2p-kafka`, `openg2p-minio`; `openg2p-commons-services` creates `openg2p-superset`, `openg2p-odk`, `staff-portal`).
- All services share a single PostgreSQL instance; `postgres-init` creates one database and one user per service with randomly generated passwords, stored as individual K8s secrets.
- External PostgreSQL is supported by setting three globals: `global.postgresqlHost`, `global.postgresqlSecret`, `global.postgresqlSecretKey`; the external user must have `CREATE DATABASE` and `CREATE ROLE` privileges; the secret must be pre-created before `helm install`.
- MinIO exposes two Istio VirtualServices: `minio.<baseDomain>` → port 9001 (Console UI) and `minio-api.<baseDomain>` → port 9000 (S3 API); pod-to-pod calls use `http://commons-minio:9000` directly.
- OpenSearch was removed from commons as of `0.0.0-develop` (02-Jun-2026); logging is now handled cluster-wide by OTel + Grafana Loki — no Fluentd Flow/Output resources remain in the charts.
- Partner Management (central registry of partner public keys, deployed as `commons-services-pm-*`) was added to commons-services at version `0.0.0-develop.128` (03-Jul-2026), pinned to PM chart `0.0.0-develop.4`.
- Approval Workflow Engine (AWE) was added as a shared per-environment service in commons-services at version `0.0.0-develop.127` (02-Jul-2026); registries consume it instead of bundling their own.
- Default resource limits are sandbox-friendly (e.g. Keycloak: 1Gi RAM / 512m JVM heap); the page documents production-scale overrides for each component.
- Two Keycloak URL globals exist: `global.keycloakInternalUrl` (backend pod OIDC/JWK calls, HTTP in-cluster) and `global.keycloakBaseUrl`/`global.keycloakExternalIssuerUrl` (browser OAuth redirects, HTTPS external).
- Version 2.0.0 (21-Apr-2026) is explicitly marked NOT COMPATIBLE WITH 1.x.

## Terminology introduced

- **openg2p-commons-base** — the infrastructure-layer Helm chart (Keycloak, PostgreSQL, Redis, Kafka, MinIO, SoftHSM, etc.).
- **openg2p-commons-services** — the application-services-layer Helm chart (Superset, eSignet, IAM, Audit Manager, Partner Management, etc.).
- **commons** / **commons-services** — the fixed Helm release names that cross-chart references are hardcoded to use.
- **keycloak-init** — the Kubernetes Job that creates Keycloak realms, clients, and themes on install.
- **postgres-init** — the Kubernetes Job that creates per-service databases and users in PostgreSQL.
- **client-secrets-sync** — component that fetches OIDC client secrets from Keycloak and writes them to K8s secrets.
- **SoftHSM** — software HSM (hardware security module) component for key management.
- **Partner Management (commons-services-pm-*)** — central registry of partner public keys; handles onboarding, approval, key rotation, and unauthenticated key-fetch API for other modules.
- **AWE (Approval Workflow Engine)** — shared per-environment workflow engine added to commons-services in `.127`; registries consume the shared instance rather than bundling their own.
- **global.keycloakInternalUrl** — chart global for the in-cluster Keycloak URL used by backend pods.
- **global.keycloakBaseUrl / global.keycloakExternalIssuerUrl** — chart globals for the browser-facing Keycloak URL.

## Cross-references

- OpenG2P Partner Management module (deployed as part of commons-services)
- Approval Workflow Engine (AWE) integration with registries
- eSignet (digital signature service)
- OpenG2P IAM Service
- OpenG2P Audit Manager
- ODK Central (data collection)
- OpenG2P Master Data service
- Keycloak (identity provider)
- Istio (VirtualService routing for MinIO and Keycloak)
- OpenTelemetry + Grafana Loki (cluster-wide logging pipeline)
- Prometheus + Grafana (Rancher Monitoring for resource dashboards)
- AWS RDS / Cloud SQL (external PostgreSQL examples)
- Production infrastructure automation (referenced for the OTel → Loki logging pipeline)

## Notes for synthesis

- The version table is the primary record of what changed and when; it is the most up-to-date description of the chart's evolution. Entity pages for commons infrastructure should source their "current state" from the latest develop version row, not the stable 2.0.x row.
- The "release names are fixed" constraint is architecturally significant: it means commons cannot be multi-tenanted within a single namespace, and any tooling that deploys it must use exactly these names — worth surfacing in any entity or deployment concept page.
- The external PostgreSQL setup notes that TLS is not configured by default and that non-standard ports require manual override of `postgres-init.postgresql.port` — these are gaps that could catch implementers.
- OpenSearch removal (tracked as a breaking change in the version table) may contradict older entity or concept pages that still reference Fluentd Flow/Output or OpenSearch as part of the commons stack; those should be flagged for update.
- The sandbox-vs-production resource limit guidance is practically useful for operators but is subject to churn as versions evolve; entity pages should point here rather than repeating specific numbers.
