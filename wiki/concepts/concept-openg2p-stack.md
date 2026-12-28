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
updated: 2026-12-28T00:00:00.000Z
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
cross_input_hash: bd19de396765923143f249919d25a770aaf0917da7bd76f5984934951e58cb39
---
## Definition

OpenG2P backend services are uniformly built in **Python** on **FastAPI**, sharing a common library (`openg2p-fastapi-common`) that provides IAM integration, error handling, and OpenAPI scaffolding. Asynchronous workloads use **Celery** with **Redis** as the broker. The primary data store is **PostgreSQL**, accessed asynchronously via **SQLAlchemy** with `asyncpg`. **Keycloak** handles all identity and access management. The entire stack deploys on **Kubernetes** (using the **RKE2** distribution, managed by **Rancher**), packaged as **Helm** charts.

## Where it appears

**Backend application layer:**

| Technology | Role | Evidence |
|---|---|---|
| Python ≥ 3.10 (3.12 for G2P Bridge) | All backend services | [[entity-audit-manager]], [[entity-awe]], [[entity-consent-manager]], [[source-gitbook-g2p-bridge-development-technology-stack]] |
| FastAPI + Gunicorn/Uvicorn | REST API serving | All service entities |
| `openg2p-fastapi-common` | Shared IAM + OpenAPI scaffolding framework | [[entity-consent-manager]], [[source-gitbook-consent-management-development-readme]] |
| Celery (workers + beat scheduler) | Async task execution and scheduling | [[entity-g2p-bridge-connectors]], [[source-gitbook-g2p-bridge-development-technology-stack]] |
| Redis | Celery broker; also cache and auth-token store | [[entity-commons]], [[source-gitbook-g2p-bridge-development-technology-stack]] |
| Apache Kafka | Async event bus (audit events, inter-service) | [[entity-audit-manager]], [[entity-commons]] |
| PostgreSQL (async via asyncpg / SQLAlchemy async) | Primary relational store | [[entity-audit-manager]], [[entity-consent-manager]] |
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
| Nginx | Public-edge reverse proxy and TLS termination |
| OpenTelemetry + Grafana Loki | Log aggregation with PII redaction pipeline |
| Prometheus + Alertmanager | Metrics collection and alerting |
| Apache Superset | Business intelligence dashboards |

**Frontend layer:**

Staff portals, agent portals, and beneficiary portals are web SPAs. [[source-gitbook-identity-and-access-management-readme]] describes authentication flows for each portal user type. AWE's admin portal is a React SPA using public Keycloak PKCE client (`awe-staff`) — the PKCE pattern for browser-side clients is explicitly documented in entity-awe's rationale. TypeScript/React is the expected frontend technology stack across the platform's SPAs. Credential card templates for registries are SVG files rendered to PDF; the SVG template ships as a Helm ConfigMap per registry variant.

**Analytics and reporting:**

Each registry variant (Farmer, Disability, Crop Sown, Agents) ships materialized view definitions and Superset dashboard ZIP bundles as Helm ConfigMaps. A platform refresh CronJob materializes views on a schedule; Superset reads from these views. Geo-aware maps surfaces are served from SQL queries against the same views. G2P Bridge ships five dedicated Superset dashboards ([[source-gitbook-g2p-bridge-deployment-dashboards]]).

**G2P Bridge connector model:**

[[entity-g2p-bridge-connectors]] shows the Bridge uses Python 3.12, FastAPI for the Partner API, and Celery with Redis for async processing of disbursement tasks ([[source-gitbook-g2p-bridge-development-technology-stack]]). Connectors are Python packages installed into the Bridge Celery image at build time; custom connectors are layered via a `FROM openg2p/openg2p-bridge-celery:<version>` Dockerfile.

**Older Odoo-based modules:**

PBMS and the Social Registry have historically been Odoo-based Python applications. The GitBook source ([[source-gitbook-blogs-why-odoo]]) documents why Odoo was chosen as the original framework (rapid development, extensibility, existing UNDP base). Newer modules (Audit Manager, AWE, Consent Manager, G2P Bridge, registry platform) are FastAPI-native. Both architectural generations coexist in the same cluster; Odoo modules use Odoo's ORM and RPC layer, while FastAPI modules use asyncpg/SQLAlchemy async.

## Variants and decisions

**FastAPI vs. Odoo:** Newer OpenG2P components are FastAPI-native microservices. Older components (PBMS, Social Registry) are Odoo applications. The two coexist in the same cluster deployment but are architecturally distinct.

**Python 3.10 vs. 3.12:** Most services target Python ≥ 3.10. G2P Bridge targets Python 3.12 specifically ([[source-gitbook-g2p-bridge-development-technology-stack]]). Registry extension packages inherit the registry platform's base image Python version.

**In-cluster Kafka vs. no-Kafka footprint:** Kafka is provisioned by commons-base and is optional (gated by `condition:` flag). Deployments that do not need asynchronous audit event streaming can operate without Kafka. The Audit Manager's durability guarantee depends on Kafka being available; without it, the fire-and-forget model still works but the durable-boundary guarantee is weakened.

**In-cluster vs. external PostgreSQL:** Commons-base provisions an in-cluster PostgreSQL by default. Production deployments move PostgreSQL to a host-level install outside the cluster. The `postgres-init` Helm subchart handles schema provisioning for all modules against either location.

**Two always-on Redis instances:** The `redis` and `redis-auth` instances in commons-base carry no `condition:` gate — they are non-optional. The separation between general cache and auth-token storage is treated as a platform-level architectural guarantee. A third `redis-bene-profile` instance is conditionally enabled for beneficiary profile caching.

## Related concepts

- [[concept-openg2p-platform]] — the product layer that this stack serves
- [[concept-openg2p-deployment]] — how this stack is packaged and deployed to Kubernetes
- [[concept-openg2p-security]] — the security controls layered on this stack
- [[concept-openg2p-modules]] — the modules that use this stack
- [[entity-commons]] — the shared infrastructure component that provisions the data-layer stack
- [[entity-audit-manager]] — the FastAPI/Kafka/PostgreSQL audit service
- [[entity-awe]] — the FastAPI approval workflow engine
- [[entity-consent-manager]] — the FastAPI consent PDP service
