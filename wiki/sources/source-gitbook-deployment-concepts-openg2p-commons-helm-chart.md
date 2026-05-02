---
title: Commons Helm Charts 2.x — Design and Architecture
type: source
slug: source-gitbook-deployment-concepts-openg2p-commons-helm-chart
sources:
  - gitbook/deployment/concepts/openg2p-commons-helm-chart.md
related: []
tags:
  - helm
  - deployment
  - kubernetes
  - infrastructure
  - keycloak
  - postgresql
  - rancher
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: d0657f84d37c96abf598f2feb3abc708dff1667bf20a75617b40314263cf1d58
---
## Origin

GitBook page at `gitbook/deployment/concepts/openg2p-commons-helm-chart.md`, sourced from the OpenG2P documentation repository; source code lives at https://github.com/OpenG2P/openg2p-commons-deployment.

## Summary

The OpenG2P Commons Helm Charts 2.x documentation describes the design rationale and architecture of the shared infrastructure deployment layer used across OpenG2P environments. From version 2.0, the deployment is split into two distinct Helm charts — `openg2p-commons-base` (infrastructure) and `openg2p-commons-services` (application services) — because Rancher's Helm integration does not execute Helm hooks, making a single-chart ordering approach unworkable. The base chart provisions Keycloak, PostgreSQL, Redis, Kafka, OpenSearch, MinIO, and SoftHSM; the services chart adds Superset, eSignet, Keymanager, ODK Central, and related application-layer components. Both charts avoid Helm hooks entirely — all init jobs (postgres-init, keycloak-init, client-secrets-sync) run as ordinary Kubernetes resources. Default resource limits are sized for sandbox environments, with documented override paths for production scaling.

## Key claims

- Version 2.0.0 (released 21-Apr-2026) is the stable release; it is **not backward-compatible with 1.x versions**, which used a single chart.
- `openg2p-commons-base` must be installed before `openg2p-commons-services`; the services chart depends on the base.
- Each environment gets its own Keycloak instance (per-environment Keycloak); it shares the commons PostgreSQL instance via a dedicated `keycloak` database.
- Keycloak exposes two URL paths: an internal cluster URL (`http://<release>-keycloak:80`) for backend pod-to-pod OIDC/token calls, and an external HTTPS URL (`https://keycloak.<baseDomain>`) for browser OAuth redirects.
- `keycloak-init` creates two realms: `master` (openg2p-admin theme) and `staff` (staff-portal theme), with OIDC clients for Superset, OpenSearch, Kafka, MinIO, ODK, and the staff portal.
- All services share one PostgreSQL instance; `postgres-init` creates per-service databases and users with randomly generated passwords, storing credentials in individual K8s secrets.
- External PostgreSQL is supported: set `global.postgresqlHost`, `global.postgresqlSecret`, and `global.postgresqlSecret Key`, and pre-create the superuser secret before running `helm install` (required due to Helm chicken-and-egg secret resolution).
- Log retention in OpenSearch is managed by an ISM policy (default: 7-day retention on `logstash-*` indexes); configurable via `opensearch.ismPolicy.retentionDays`.
- A default saved search is auto-imported into OpenSearch Dashboards on install: Discover view with timestamp/level/pod/message columns, 10-second auto-refresh, last-1-hour window, and a pre-saved ERROR filter toggle.
- Default sandbox resource limits: Keycloak 1Gi/512m JVM, OpenSearch 1Gi/512m JVM, Kafka 1Gi/512m JVM each; production deployments should increase these.
- Helm `global.*` values set in the parent chart propagate automatically to all subcharts; parent values take precedence over subchart overrides on the same key.
- The `openg2p-commons-services` chart (2.0.0-develop) adds an **Audit Manager** service: Kafka-backed, stores audit trail in PostgreSQL.
- Uninstall must be performed services-first, then base; uninstall scripts handle PVC, PV, and kept-policy secret cleanup.

## Terminology introduced

- **openg2p-commons-base** — the infrastructure-layer Helm chart (Keycloak, PostgreSQL, Redis, Kafka, OpenSearch, MinIO, SoftHSM, Mail, Client Secrets Sync).
- **openg2p-commons-services** — the application-layer Helm chart (Superset, eSignet, Keymanager, ODK Central, Master Data, Reporting, Artifactory, IAM Service, Audit Manager).
- **keycloak-init** — Kubernetes Job that creates Keycloak realms, clients, and themes post-install.
- **postgres-init** — Kubernetes Job that creates per-service databases and users in the shared PostgreSQL instance.
- **client-secrets-sync** — Kubernetes Job that fetches OIDC client secrets from Keycloak and stores them as K8s secrets.
- **ISM policy (Index State Management)** — OpenSearch policy used to automate log retention and index lifecycle.
- **per-environment Keycloak** — architecture pattern where each deployed environment owns its own Keycloak instance rather than sharing one across environments.
- **SoftHSM** — software-based Hardware Security Module used for key management within the commons stack.
- **Audit Manager** — new service in 2.0.0-develop; centralised audit event collector backed by Kafka, persisting to PostgreSQL.

## Cross-references

- OpenG2P Commons Deployment repository (GitHub: OpenG2P/openg2p-commons-deployment)
- OpenG2P Deployment Model (new architecture documentation, referenced as `openg2p-deployment-model.md`)
- Environment Installation instructions (`deployment-instructions/environment-installation.md`)
- Rancher (Kubernetes management platform whose hook-skipping behaviour drove the two-chart split)
- Keycloak (identity provider, OIDC/OAuth2)
- PostgreSQL / Bitnami PostgreSQL chart (shared database)
- Redis, Kafka, OpenSearch, MinIO, SoftHSM (infrastructure components in commons-base)
- Superset, eSignet, Keymanager, ODK Central (application components in commons-services)
- Fluent Operator (log shipping agent routing pod logs to OpenSearch)
- Prometheus + Grafana via Rancher Monitoring (recommended for production resource alerting)

## Notes for synthesis

- The 1.x → 2.x split is a breaking change; any entity or deployment pages referencing 1.x commons charts should note incompatibility.
- The `2.0.0-develop` branch is in-progress and adds the Audit Manager and the OpenSearch default saved search; these features are not yet in the stable 2.0.0 tag.
- The source does not document specific Helm chart values exhaustively — it documents design rationale and selected configuration patterns. A deeper values reference would require reading the chart source directly.
- External PostgreSQL TLS is explicitly out of scope for the standard chart; synthesis passes covering production hardening should flag this gap.
- The ISM policy job applies retroactively to pre-existing indexes on upgrade — worth noting in any playbook covering OpenSearch upgrades.
