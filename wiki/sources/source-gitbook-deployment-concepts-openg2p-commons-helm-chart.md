---
title: Commons Helm Charts 2.x — Design Rationale and Reference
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
created: 2026-05-09T00:00:00.000Z
updated: 2026-05-09T00:00:00.000Z
confidence: high
source_hash: 6978872848d1f2066e6de2c42921c11fdc7ca05db6eb7f3009e1a12b3e276dbe
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/concepts/openg2p-commons-helm-chart
---
## Origin

GitBook page at `gitbook/deployment/concepts/openg2p-commons-helm-chart.md`, part of the OpenG2P deployment concepts documentation, with source code at `github.com/OpenG2P/openg2p-commons-deployment`.

## Summary

The OpenG2P Commons Helm charts (v2.x) are split into two charts — `openg2p-commons-base` (infrastructure layer) and `openg2p-commons-services` (application services layer) — because Rancher's Helm integration skips Helm hooks, which caused ordering failures in the prior single-chart design. The base chart installs Keycloak, PostgreSQL, Redis, Kafka, OpenSearch, MinIO, and SoftHSM; the services chart installs Superset, eSignet, Keymanager, ODK Central, OpenG2P IAM Service, Audit Manager, and others. Each environment receives its own Keycloak instance, eliminating shared-IdP complexity. All charts maintain a strict separation between internal (pod-to-pod) and external (browser-facing) Keycloak URLs, and default resource limits are sandbox-sized to avoid resource starvation on development clusters.

## Key claims

- v2.0 introduced a mandatory two-chart split (base + services); v2.x is **not compatible** with 1.x deployments.
- The split was driven specifically by Rancher skipping Helm hooks — all init jobs (postgres-init, keycloak-init, client-secrets-sync) run as regular Kubernetes resources with no hooks.
- Per-environment Keycloak: each commons installation includes its own Keycloak; admin credentials are auto-generated into a K8s secret; OIDC clients are created by a `keycloak-init` job.
- Two Keycloak URL globals are maintained: `global.keycloakInternalUrl` (HTTP, pod-to-pod) and `global.keycloakBaseUrl` / `global.keycloakExternalIssuerUrl` (HTTPS, browser-facing OAuth redirects).
- The `staff` Keycloak realm contains OIDC clients for: `openg2p-superset`, `openg2p-opensearch`, `openg2p-kafka`, `openg2p-minio`, `openg2p-odk`, and `staff-portal`.
- All services share one PostgreSQL instance; `postgres-init` creates a dedicated database and user per service; the superuser K8s secret must exist before `helm install` when using external PostgreSQL.
- External PostgreSQL is supported via three globals: `global.postgresqlHost`, `global.postgresqlSecret`, `global.postgresqlSecretKey`; the external user must have `CREATE DATABASE` and `CREATE ROLE` privileges.
- Pod logs are shipped to OpenSearch via Fluent Operator; ISM policy auto-deletes `logstash-*` indexes older than 7 days by default (configurable via `opensearch.ismPolicy.retentionDays`).
- A default logs saved-search is imported into OpenSearch Dashboards on install, with pre-saved ERROR-level filter (disabled by default, single-click to toggle) and ngram-indexed pod-name substring search.
- Default resource limits are sandbox-sized (e.g., Keycloak 1 Gi / 512 m heap, OpenSearch 1 Gi / 512 m heap); production deployments must override these explicitly.
- Helm `global.*` values from the parent chart take precedence over subchart-level overrides for the same key.
- v1.x used a single chart; frozen at 1.0.0 (Jan 2026). v2.0.0 stable released Apr 2026; v2.0.1 released May 2026 adding dashboards and external PostgreSQL configuration.

## Terminology introduced

- **openg2p-commons-base** — the infrastructure-layer Helm chart (Keycloak, PostgreSQL, Redis, Kafka, OpenSearch, MinIO, SoftHSM, Mail, Client Secrets Sync).
- **openg2p-commons-services** — the application-services-layer Helm chart (Superset, eSignet, Keymanager, ODK Central, Master Data, Reporting, IAM Service, Audit Manager, Artifactory, Mock Identity System).
- **keycloak-init** — Kubernetes Job that creates Keycloak realms, clients, and themes; runs as a regular K8s resource (not a Helm hook).
- **postgres-init** — Kubernetes Job that creates per-service databases and users in PostgreSQL using superuser credentials.
- **client-secrets-sync** — component that fetches OIDC client secrets from Keycloak and stores them as K8s secrets.
- **OpenG2P Audit Manager** — Kafka-backed centralized audit event collector that persists audit trails to PostgreSQL; added to commons-services.
- **ISM (Index State Management)** — OpenSearch policy mechanism used to enforce log retention by automatically deleting old indexes.
- **SoftHSM** — Software Hardware Security Module for key management, deployed as part of commons-base.
- **Redis Auth** — a separate Redis instance with authentication, used specifically by eSignet.
- **global.keycloakInternalUrl** — Helm global for pod-to-pod Keycloak access (HTTP, no external DNS required).
- **global.keycloakExternalIssuerUrl** — Helm global for browser-facing Keycloak OAuth redirects (HTTPS).

## Cross-references

- OpenG2P Commons Deployment repository (`openg2p-commons-deployment`) on GitHub.
- Rancher — Kubernetes management platform; its lack of Helm hook execution is the architectural driver for the two-chart split.
- Keycloak (v24.0.5 image default) — identity provider deployed per environment.
- PostgreSQL (Bitnami chart) — shared database; can be replaced with external managed PostgreSQL (AWS RDS, Cloud SQL).
- OpenSearch — search and log analytics engine; includes Dashboards UI.
- Fluent Operator — log shipping agent routing pod logs to OpenSearch.
- Kafka — message broker included in commons-base; Kafka UI is also bundled.
- MinIO — object storage.
- Superset — data visualisation, deployed in commons-services.
- eSignet — digital signature service, deployed in commons-services.
- ODK Central — data collection platform, deployed in commons-services.
- OpenG2P IAM Service — identity and access management API, deployed in commons-services.
- Keymanager — cryptographic key management (MOSIP-origin), deployed in commons-services.
- Mock Identity System — mock IdP for testing, deployed in commons-services.
- Environment installation instructions (referenced as a sibling gitbook page: `deployment-instructions/environment-installation.md`).

## Notes for synthesis

- The two-chart split and the no-hooks constraint are tightly coupled to Rancher's behaviour; any entity or deployment page covering commons infrastructure should surface this as the primary architectural driver.
- Resource limit table (sandbox defaults) is unusually explicit and directly actionable for operators; the entity page should characterise this pattern (sandbox vs production sizing) rather than reproduce the table.
- The external PostgreSQL setup requires a pre-created K8s secret before `helm install`; the `install-base.sh` script includes a pre-flight check but the Rancher UI does not — this is an operator footgun worth flagging in synthesis.
- v2.0.0 is explicitly marked NOT COMPATIBLE WITH 1.x; synthesis should flag this break whenever versioning of the commons charts is discussed.
- The Audit Manager service is noted as added in the `2.0.0-develop` in-progress branch, suggesting it may not yet be in the stable v2.0.1 release — worth verifying against the actual chart source before asserting its production availability.
