---
title: Commons Helm Chart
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
  - commons
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 3b060b0d824a43d9fa14ac9ab396871a66efd2899b872fdab9f5053dd6e93853
source_urls:
  - https://docs.openg2p.org/operations/deployment/infrastructure-setup/environment-setup-multi-node/openg2p-commons-helm-chart
---
## Origin

GitBook page at `gitbook/deployment/openg2p-commons-helm-chart.md`, documenting the OpenG2P Commons Helm charts that install shared infrastructure and application services for every OpenG2P environment.

## Summary

The OpenG2P Commons deployment is split into two Helm charts: `openg2p-commons-base` (infrastructure layer — Keycloak, PostgreSQL, Redis, Kafka, S3, Mail) and `openg2p-commons-services` (application layer — Superset, eSignet, IAM Service, Audit Manager, Inji Certify, Partner Management, ODK Central, and others). Release names are deliberately fixed — `commons` for base and `commons-services` for services — because cross-chart references to PostgreSQL hostnames, Keycloak URLs, and IAM service URLs hardcode these names. The changelog begins at 2.1.0 (2026-07-13); earlier notable versions include the 2.0.0 split into two charts, the removal of OpenSearch in favour of cluster-wide OTel + Grafana Loki, the addition of AWE as a shared per-environment service, and the addition of Partner Management to commons-services. For production, commons-base supports an external PostgreSQL server via three globals (`postgresqlHost`, `postgresqlSecret`, `postgresqlSecretKey`), requiring a pre-created K8s secret before `helm install` because multiple subcharts reference it at template render time. Default resource limits are sized for sandbox environments and must be overridden for production.

## Key claims

- The two charts (`openg2p-commons-base` and `openg2p-commons-services`) are published at the same version and must be installed with fixed release names `commons` and `commons-services` respectively; any other name breaks cross-chart references.
- `openg2p-commons-base` installs: Keycloak (per-environment, not shared), PostgreSQL, Redis (plain + auth), Kafka + Kafka UI, an S3 object store (`commons-garage`), and an optional SMTP relay.
- `openg2p-commons-services` installs: Superset, eSignet, Mock Identity System, Keymanager (off by default), ODK Central, Master Data service, Artifactory, IAM Service, Audit Manager, Inji Certify (on by default), Inji Verify (on by default), and Partner Management.
- Keycloak is per-environment (not shared); `keycloak-init` creates `master`, `staff`, and `agent` realms with prescribed clients; `client-secrets-sync` writes OIDC client secrets to K8s secrets.
- OpenSearch was removed from commons as of `0.0.0-develop` (02-Jun-2026); logging is now handled cluster-wide at the infrastructure layer by an OTel + Grafana Loki stack — no app-level logging configuration in these charts.
- S3 object store (`commons-garage`) replaced MinIO; services locate it via `global.s3ServiceName`, `global.s3Port`, and `global.s3Secret`; the init job also migrates keys from an old `commons-minio` Secret on upgrade.
- Keymanager is off by default; it must be enabled explicitly for PBMS (signs G2P Bridge disbursement requests) or for a registry whose partner key backend is `keymanager`.
- AWE (Approval Workflow Engine) was added to commons-services as a shared per-environment service in `0.0.0-develop.127`; registries consume it instead of bundling their own.
- Partner Management was added to commons-services in `0.0.0-develop.128`, deployed as `commons-services-pm-*` (staff-portal-api + partner-api + admin UI).
- For external PostgreSQL, the superuser K8s secret must be pre-created before `helm install`; the `install-base.sh` script enforces this with a preflight check.
- Default resource limits are sandbox-friendly (Keycloak 1 Gi / 512 m JVM heap); production deployments should override to at least 2 Gi / 1 g for Keycloak and Kafka.
- The `agent` Keycloak realm holds the `agent-portal` client with roles `register:issue_credential` and `register:verify_credential`; agents authenticate to registries' Agent Portal here.
- The staff user `admin` (password `admin`, to be changed at first login) is created as configuration, present in production too; demo staff users come only with a registry's sample data.
- Inji Certify creates its own `certify-pg-init` Job for database setup; Inji Verify deploys only its `verify-service` component.
- Install is considered successful only when both **Deployed** status and all Jobs showing **1/1** are confirmed — Helm's `--wait` does not cover the initialisation/registration/seeding Jobs.

## Terminology introduced

- **openg2p-commons-base** — the infrastructure Helm chart (Keycloak, PostgreSQL, Redis, Kafka, S3, Mail); must be installed with release name `commons`.
- **openg2p-commons-services** — the application-services Helm chart (Superset, eSignet, IAM, Audit Manager, etc.); must be installed with release name `commons-services`.
- **commons-garage** — the in-cluster S3 API service (replaces MinIO); accessible at `http://commons-garage:3900` within the cluster.
- **commons-s3** — the K8s Secret holding S3 object store credentials (`root-user`/`root-password` and `readonly-user`/`readonly-password`).
- **keycloak-init** — K8s Job that creates Keycloak realms, clients, and themes post-install.
- **client-secrets-sync** — K8s Job that fetches OIDC client secrets from Keycloak and writes them to K8s secrets.
- **postgres-init** — K8s Job that creates per-service databases and users in the shared (or external) PostgreSQL instance.
- **AWE (Approval Workflow Engine)** — shared per-environment approval workflow service, added to commons-services in develop.127; registries consume it rather than bundling their own.
- **Partner Management** — central registry of partners, their public keys, and access policies; added to commons-services in develop.128 as `commons-services-pm-*`.
- **agent realm** — Keycloak realm holding the `agent-portal` client and credential-issuance/verification roles.
- **staff realm** — Keycloak realm for staff-portal login containing OIDC clients for Kafka, Superset, ODK, and the staff portal.

## Cross-references

- OpenG2P Commons Deployment repository (`github.com/OpenG2P/openg2p-commons-deployment`)
- Approval Workflow Engine (AWE) — shared per-environment service deployed via commons-services
- Partner Management module — deployed as `commons-services-pm-*`
- Keycloak — per-environment identity provider bundled in commons-base
- eSignet — national-ID login service in commons-services
- Inji Certify / Inji Verify — verifiable credential issuance and verification in commons-services
- OpenG2P IAM Service — identity and access management API in commons-services
- OpenG2P Audit Manager — Kafka-backed audit event collector in commons-services
- PBMS (Payments and Benefit Management System) — uses Keymanager from commons-services
- G2P Bridge — disbursement signing via Keymanager
- OpenAgriStack — referenced as not requiring Keymanager
- Superset — data visualisation in commons-services
- ODK Central — data collection in commons-services
- OpenG2P Master Data service — master data in commons-services
- Helm & Docker Versioning Strategy and CI — governs how chart versions are derived
- Country data & seeding — controls which switches are configuration vs. sample data
- Production infrastructure automation — the OTel + Grafana Loki cluster-wide logging pipeline

## Notes for synthesis

- The changelog table covering pre-2.1.0 versions is the most informative record of **what changed and why** across develop iterations; synthesis of an entity page for the commons deployment should draw on these entries to characterise the architecture's evolution (OpenSearch removal, MinIO→S3, AWE externalisation, PM addition).
- The fixed release-name constraint is a sharp operational detail that entity and playbook pages for any module depending on commons should cross-reference explicitly.
- The distinction between configuration switches and sample-data switches (Load Sample People, Mock Identity System) is important for production deployment guides; the authoritative list is in `Country data & seeding`.
- The `agent` realm and its roles (`register:issue_credential`, `register:verify_credential`) are non-obvious; they gate the Agent Portal flow and should be captured in any entity page for registries that expose an agent interface.
- Resource limit defaults are explicitly sandbox-only; a playbook or deployment entity page should flag this prominently to avoid production under-provisioning.
- Keymanager's off-by-default status and the narrow set of consumers (PBMS for G2P Bridge signing, registry with `keymanager` partner key backend) is a common source of confusion and worth a prominent note in any PBMS or registry deployment entity page.

## Links in the source

- [source code](https://github.com/OpenG2P/openg2p-commons-deployment)
- [2.0.1](https://github.com/OpenG2P/openg2p-commons-deployment/tree/v2.0.1)
- [2.0.0](https://github.com/OpenG2P/openg2p-commons-deployment/tree/v2.0.0)
- [2.0.0-develop](https://github.com/OpenG2P/openg2p-commons-deployment/tree/2.0)
