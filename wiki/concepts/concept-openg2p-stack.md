---
title: OpenG2P Technology Stack
type: concept
slug: concept-openg2p-stack
sources:
  - raw/repos/audit-manager/README.md
  - raw/repos/audit-manager/pyproject.toml
  - raw/repos/audit-manager/Dockerfile
  - raw/repos/awe/README.md
  - raw/repos/consent-manager/README.md
  - raw/repos/commons/README.md
  - raw/repos/commons/charts/openg2p-commons-base/Chart.yaml
  - raw/repos/g2p-bridge-connectors/README.md
  - raw/repos/farmer-registry/README.md
  - raw/repos/disability-registry/README.md
related:
  - concept-openg2p-platform
  - concept-openg2p-deployment
  - concept-openg2p-modules
  - concept-openg2p-security
  - entity-commons
  - entity-audit-manager
  - entity-awe
  - entity-consent-manager
tags:
  - stack
  - python
  - fastapi
  - celery
  - kubernetes
  - helm
  - keycloak
  - postgresql
  - kafka
  - redis
created: 2026-12-25T00:00:00.000Z
updated: 2026-12-25T00:00:00.000Z
confidence: high
source_urls:
  - >-
    https://github.com/OpenG2P/audit-manager/blob/21106840eb0f60ed7e9abb6c2eac30bcf8965172/README.md
  - >-
    https://github.com/OpenG2P/audit-manager/blob/21106840eb0f60ed7e9abb6c2eac30bcf8965172/pyproject.toml
  - >-
    https://github.com/OpenG2P/audit-manager/blob/21106840eb0f60ed7e9abb6c2eac30bcf8965172/Dockerfile
  - >-
    https://github.com/OpenG2P/awe/blob/dc4d45a260d19270d34aaa4b285d3d8dfb5c1229/README.md
  - >-
    https://github.com/OpenG2P/consent-manager/blob/727bbbc29f6a561da26576fb45db5dd6db24a6cb/README.md
  - >-
    https://github.com/OpenG2P/commons/blob/13238efb5c91b52b7152af62109b440c5f2f773d/README.md
  - >-
    https://github.com/OpenG2P/commons/blob/13238efb5c91b52b7152af62109b440c5f2f773d/charts/openg2p-commons-base/Chart.yaml
  - >-
    https://github.com/OpenG2P/g2p-bridge-connectors/blob/2ff7e8ba2f3d1f7e15ca37c482383ba2e256d64b/README.md
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/e5cb02d149b674c073fe4181af9c7ef0a3efcbaa/README.md
  - >-
    https://github.com/OpenG2P/disability-registry/blob/1208a6fed5d2e69fed09636406b76c92339afec5/README.md
cross_input_hash: 50a627e5768c3bf765c91e3a5b2cd14dfe9fe376335089225833998ecd24a6eb
---
## Definition

OpenG2P backend services are uniformly built in **Python** on **FastAPI**, sharing a common library (`openg2p-fastapi-common`) that provides IAM integration, error handling, and OpenAPI scaffolding. Asynchronous workloads use **Celery** with **Redis** as the broker. The primary data store is **PostgreSQL**, accessed asynchronously via **SQLAlchemy** with `asyncpg`. **Keycloak** handles all identity and access management. The entire stack deploys on **Kubernetes** (using the **RKE2** distribution, managed by **Rancher**), packaged as **Helm** charts.

## Where it appears

**Backend application layer:**

| Technology | Role | Evidence |
|---|---|---|
| Python ≥ 3.10 (3.12 for G2P Bridge) | All backend services | [[entity-audit-manager]], [[entity-awe]], [[entity-consent-manager]], [[source-gitbook-g2p-bridge-development-technology-stack]] |
| FastAPI + Gunicorn/Uvicorn | REST API serving | All service entities |
| `openg2p-fastapi-common` | Shared IAM + OpenAPI scaffolding framework | [[entity-consent-manager]] |
| Celery (workers + beat scheduler) | Async task execution and scheduling | [[entity-g2p-bridge-connectors]], [[source-gitbook-g2p-bridge-development-technology-stack]] |
| Redis | Celery broker; also cache and auth-token store | [[entity-commons]], [[source-gitbook-g2p-bridge-development-technology-stack]] |
| Apache Kafka | Async event bus (audit events, inter-service) | [[entity-audit-manager]], [[entity-commons]] |
| PostgreSQL | Primary relational store (async via asyncpg/SQLAlchemy async) | [[entity-audit-manager]], [[entity-consent-manager]] |
| Garage (Rust, S3-compatible) | In-cluster object storage for documents and binary artefacts | [[entity-commons]] |
| Keycloak (Bitnami 24.0.5 base, custom-themed image) | IAM — realms, clients, RBAC | [[entity-awe]], [[entity-commons]] |
| Novu | Email/SMS notification delivery | [[entity-awe]], [[entity-commons]] |
| SoftHSM (MOSIP ecosystem) | Hardware security module for credential signing | [[entity-commons]] |

**Deployment layer:**

| Technology | Role |
|---|---|
| Kubernetes (RKE2 distribution) | Container orchestration |
| Rancher | Cluster management UI and Helm release management |
| Helm | Chart packaging, versioning, and deployment |
| Istio | Service mesh (mTLS, VirtualService routing, ingress gateway) |
| Nginx | Public-edge reverse proxy and ingress |
| OpenTelemetry + Grafana Loki | Log aggregation with PII redaction pipeline |
| Prometheus + Alertmanager | Metrics collection and alerting |
| Apache Superset | Business intelligence dashboards |

**Frontend layer:**

Staff portals, agent portals, and beneficiary portals are web SPAs. IAM documentation ([[source-gitbook-identity-and-access-management-readme]]) describes authentication flows for each portal user type (staff, agent, beneficiary). TypeScript/React is the expected frontend stack per the wiki's operating contract, but no frontend entity pages were ingested in the current repo set — this area is thin and should be populated when frontend repos are ingested.

**Key design choices worth calling out:**

- **`openg2p-fastapi-common`** — the internal framework library that all Python services extend. Its consistent adoption means IAM decorators, OpenAPI generation, and error handling look the same across modules. It is what makes RBAC enforcement patterns portable.
- **Redis dual-instance split** — commons-base deploys two always-on Redis instances: one for general caching (`redis`), one dedicated to auth tokens (`redis-auth`). Both are unconditionally deployed (no `condition:` gate), signalling that caching and auth-token isolation is a non-optional architectural guarantee. An optional third instance (`redis-bene-profile`) can be enabled for beneficiary profile caching.
- **Garage over MinIO/cloud S3** — deliberate choice for on-premise and air-gapped deployments. Garage is a lightweight Rust-based S3-compatible store that runs entirely in-cluster with no cloud provider dependency.
- **Kafka as the audit durability boundary** — the Audit Manager uses Kafka as the boundary between its in-process asyncio queue and PostgreSQL. HPA ceiling is coupled to Kafka partition count (one consumer per replica in the consumer group).
- **SoftHSM from MOSIP helm** — the `softhsm` chart is sourced from `mosip.github.io/mosip-helm`, not the OpenG2P helm registry, signalling deliberate alignment with the MOSIP ecosystem for digital credential operations.

## Variants and decisions

**Odoo legacy coexistence**: Older OpenG2P components (some program management, self-service portal) were built on **Odoo** (Python), inherited from UNDP's system. The GitBook rationale page ([[source-gitbook-blogs-why-odoo]]) explains the choice. Newer modules (Registry platform, AWE, Consent Manager, G2P Bridge, Audit Manager) are pure FastAPI. Both stacks coexist in older deployments; new modules are FastAPI-only.

**G2P Bridge Celery beat as a first-class service**: The Bridge runs three distinct processes — API server, Celery beat (cron scheduler), and Celery worker. This reflects its disbursement-pipeline nature where scheduled batch processing is the core loop, not incidental background work. ([[source-gitbook-g2p-bridge-development-developer-install-installing-openg2p-bridge-on-linux]])

## Related concepts

- [[concept-openg2p-deployment]] — Kubernetes/Helm packaging of this stack
- [[concept-openg2p-platform]] — what the stack serves
- [[concept-openg2p-security]] — security controls at the stack layer
