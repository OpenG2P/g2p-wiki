---
title: Environment Installation
type: source
slug: source-gitbook-deployment-deployment-instructions-environment-installation
sources:
  - gitbook/deployment/deployment-instructions/environment-installation.md
related: []
tags:
  - deployment
  - kubernetes
  - helm
  - keycloak
  - postgresql
  - environment-setup
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: dc0b8e39120f11a8d15295f16211ce1e48363bdc1b542c03eff6562bfc4c07c6
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/deployment-instructions/environment-installation
---
## Origin

GitBook page at `gitbook/deployment/deployment-instructions/environment-installation.md`, covering the step-by-step procedure for installing the OpenG2P common environment components on a Kubernetes cluster.

## Summary

This source describes how to deploy the two core Helm charts — `openg2p-commons-base` (infrastructure) and `openg2p-commons-services` (applications) — into a single Kubernetes namespace to form a complete OpenG2P environment. Installation is supported via command-line scripts (`install-base.sh`, `install.sh`) or the Rancher UI. The base chart installs PostgreSQL, Keycloak, Redis, Kafka, OpenSearch, MinIO, and supporting init jobs; the services chart is installed second and references the base chart's release name. Post-installation steps include assigning Keycloak client roles and, optionally, wiring external PostgreSQL for production deployments. Individual product modules (Registry, PBMS, SPAR, G2P Bridge, Beneficiary Portal) are installed separately after the common environment is up.

## Key claims

- All common components are installed in a single Kubernetes namespace using two Helm charts: `openg2p-commons-base` and `openg2p-commons-services`.
- `install-base.sh` installs PostgreSQL, Keycloak, Redis, Kafka, OpenSearch, MinIO, and all init jobs, and waits for all infrastructure to be ready before returning.
- Both install scripts use `helm upgrade --install`, making them safely idempotent and re-runnable.
- Keycloak is installed per-environment, auto-configured with `master` and `staff` realms, OpenG2P themes, and six OIDC clients in the `staff` realm.
- The Keycloak admin password is auto-generated and stored in a Kubernetes secret named `<release>-keycloak`.
- PostgreSQL databases for all services are created automatically; per-database users and passwords are stored in Kubernetes secrets.
- For external PostgreSQL, a Kubernetes secret containing the superuser password must be pre-created before `helm install` runs, because multiple subcharts reference it at render time.
- Disabling the embedded PostgreSQL chart is done via `--set postgresql.enabled=false`; the external host and secret name are passed through `global.postgresqlHost` and `global.postgresqlSecret`.
- The `postgres-init` Kubernetes Job creates the databases (`superset`, `odkdb`, `mosip_keymgr`, `mosip_mockidentitysystem`, `mosip_esignet`, `keycloak`, `<release>_iam`, `<release>_auditmanager`) and per-database users when using external PostgreSQL.
- External PostgreSQL users must have `CREATE DATABASE` and `CREATE ROLE` privileges; TLS is not configured by default.
- For Social Registry to access Keymanager APIs, a `KEYMANAGER_ADMIN` realm role must be created in Keycloak and assigned as a service account role to the Social Registry client.
- The default Superset credentials are `admin / admin` and must be changed manually inside the pod.
- The Rancher UI path requires adding the `https://openg2p.github.io/openg2p-helm/rancher` Helm repository and installing `openg2p-commons-base` before `openg2p-commons-services`.

## Terminology introduced

- **openg2p-commons-base** — Helm chart that installs infrastructure-layer components (PostgreSQL, Keycloak, Redis, Kafka, OpenSearch, MinIO, init jobs).
- **openg2p-commons-services** — Helm chart that installs application-layer services, dependent on the base chart.
- **base-domain** — The environment-scoped domain (e.g., `trial.openg2p.org`) used to derive all service URLs via wildcard DNS.
- **postgres-init** — A Kubernetes Job (part of the base chart) that provisions databases, users, and secrets in an external or embedded PostgreSQL instance.
- **external-pg-superuser** — The conventional Kubernetes secret name for the external PostgreSQL superuser password, referenced by multiple subcharts.
- **staff realm** — A Keycloak realm auto-created for OpenG2P staff-facing services, distinct from the `master` realm.
- **openg2p-admin** / **staff-portal** — Custom Keycloak themes applied to the master and staff realms respectively.

## Cross-references

- OpenG2P Commons Helm Chart (concepts page referenced in the source preamble)
- Infrastructure Setup (prerequisite step referenced as `infrastructure-setup.md`)
- Keycloak (identity and access management component)
- PostgreSQL (relational database, embedded or external)
- Redis, Kafka, OpenSearch, MinIO (infrastructure services installed by the base chart)
- Social Registry (requires a `KEYMANAGER_ADMIN` service account role in Keycloak)
- Keymanager (OpenG2P/MOSIP component whose APIs Social Registry accesses)
- Apache Superset (analytics component installed in the environment)
- ODK (Open Data Kit, database and OIDC client provisioned in the environment)
- MOSIP eSignet, MOSIP Mock Identity System, MOSIP IAM Service, Audit Manager (services whose databases are provisioned by `postgres-init`)
- Registry, PBMS, SPAR, G2P Bridge, Beneficiary Portal (product modules installed separately after the common environment)

## Notes for synthesis

- The source references `infrastructure-setup.md` as a prerequisite but does not reproduce its contents; entity pages for the deployment environment should cross-link to that source.
- TLS is explicitly noted as not configured by default for external PostgreSQL — this is a known gap relevant to production hardening guidance.
- The instruction to disable the Rancher "Wait" checkbox is mentioned but not explained; this may be significant for troubleshooting long-running installs.
- The `global.postgresqlSecretKey` override is mentioned as an option but not called out as a required step in the numbered procedure, which could confuse implementers using managed-service-generated secrets.
- Module installation links point to external URLs (docs.openg2p.org) and an archived path (`_archive/social-registry/`), suggesting the Registry installation docs may have moved; synthesis passes should flag this for link-integrity checks.
