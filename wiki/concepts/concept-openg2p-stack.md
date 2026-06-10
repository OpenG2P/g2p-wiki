---
title: OpenG2P Technology Stack
type: concept
slug: concept-openg2p-stack
sources:
  - raw/repos/audit-manager/pyproject.toml
  - raw/repos/audit-manager/Dockerfile
  - raw/repos/awe/Dockerfile
  - raw/repos/id-generator/Dockerfile
  - raw/repos/openg2p-iam-service/README.md
  - raw/repos/openg2p-commons-deployment/charts/openg2p-commons-base/Chart.yaml
  - raw/repos/openg2p-commons-deployment/charts/openg2p-commons-base/values.yaml
  - raw/repos/openg2p-deployment/README.md
  - raw/repos/openg2p-helm/README.md
related:
  - concept-openg2p-platform
  - concept-openg2p-deployment
  - concept-iam-rbac
  - concept-audit-trail
  - entity-audit-manager
  - entity-awe
  - entity-id-generator
  - entity-openg2p-iam-service
  - entity-openg2p-commons-deployment
  - entity-openg2p-deployment
tags:
  - python
  - fastapi
  - react
  - typescript
  - celery
  - kafka
  - helm
  - kubernetes
  - keycloak
  - istio
  - minio
created: 2026-06-10T00:00:00.000Z
updated: 2026-06-10T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/audit-manager/blob/01daf0c352b8572ef57144299d89fde03656b037/pyproject.toml
  - >-
    https://github.com/OpenG2P/audit-manager/blob/01daf0c352b8572ef57144299d89fde03656b037/Dockerfile
  - >-
    https://github.com/OpenG2P/awe/blob/de52470b9a0fc32e21076f610d2cad72ea01b7f4/Dockerfile
  - >-
    https://github.com/OpenG2P/id-generator/blob/76b708ede20f43f3d2e5de8980536dfd2ebfc467/Dockerfile
  - >-
    https://github.com/OpenG2P/openg2p-iam-service/blob/2b3b8afe1dea259d1aacb78b1de604a61bb141fb/README.md
  - >-
    https://github.com/OpenG2P/openg2p-commons-deployment/blob/b05ca43b2c6f0f7b85941e9ad846d00cf6eaf03c/charts/openg2p-commons-base/Chart.yaml
  - >-
    https://github.com/OpenG2P/openg2p-commons-deployment/blob/b05ca43b2c6f0f7b85941e9ad846d00cf6eaf03c/charts/openg2p-commons-base/values.yaml
  - >-
    https://github.com/OpenG2P/openg2p-deployment/blob/540d8c2c329c3d887fdd198a8f85a48f111b0d4f/README.md
  - >-
    https://github.com/OpenG2P/openg2p-helm/blob/7a18060c94f97f97687a0fbcd8b67a74ac56ac90/README.md
---
## Definition

OpenG2P's backend services are uniformly Python/FastAPI microservices using Pydantic v2 for data validation and async SQLAlchemy (via asyncpg) for PostgreSQL access. A shared `openg2p-fastapi-common` library standardises controller base classes, middleware, and database engine setup across all services. Frontend portals (staff, agent, beneficiary) are TypeScript/React applications. Background processing uses Celery; the broker is RabbitMQ or Redis depending on the product. The deployment substrate is Kubernetes (RKE2 distribution), packaged with Helm charts, networked via Istio service mesh, and managed via Rancher. Keycloak is the standard OIDC identity provider. For the Audit Manager, the asynchronous messaging backbone is Apache Kafka. Object storage (profile images, document templates) uses MinIO (S3-compatible API).

## Where it appears

**Backend services:**
- [[entity-audit-manager]] — Python 3.13, FastAPI, Uvicorn, aiokafka, SQLAlchemy asyncio, asyncpg, Pydantic v2
- [[entity-awe]] — Python, FastAPI; Keycloak JWKS-based JWT validation; Pydantic v2
- [[entity-id-generator]] — Python, FastAPI, PostgreSQL; `secrets` module for cryptographic RNG; Verhoeff checksum in pure Python
- [[entity-openg2p-iam-service]] — Python, FastAPI, Authlib (OAuth2/OIDC); `openg2p-fastapi-common` base; monorepo with `iam-core` shared library

**Background processing:**
- [[entity-farmer-registry]] — Celery worker + Celery Beat Producer as two separate Kubernetes Deployments from the same Docker image; mode selected via environment variable at runtime
- [[entity-national-social-registry]] — same single-image / dual-mode Celery pattern; broker is Redis (v19.6.4 subchart)

**Shared infrastructure:**
- [[entity-openg2p-commons-deployment]] — Kubernetes (RKE2), Istio service mesh, Rancher cluster manager, Apache Kafka, Redis ×2 (one auth-disabled for general caching, one auth-enabled for eSignet), MinIO, SoftHSM, Keycloak, mail relay
- [[entity-openg2p-deployment]] — Helm packaging using `openg2p/common` 2.30.0 library for shared label generation, image resolution, affinity helpers, and pull-secret handling across all charts
- [[entity-openg2p-helm]] — GitHub Pages Helm chart repository; serves versioned chart tarballs indexed by `index.yaml`

**Analytics and observability:**
- [[source-gitbook-platform-platform-services-reporting-and-analytics-apache-superset-readme]] — Apache Superset for pre-configured dashboards; SQL-query-based visualisation wired to PostgreSQL
- [[source-gitbook-platform-platform-services-system-monitoring-readme]] — OpenTelemetry Collector (DaemonSet + gateway topology), Grafana Loki for log storage (MinIO-backed), Grafana dashboards; provisioned automatically in the `observability` namespace

**MOSIP-adjacent services (Java stack):**
- eSignet (OIDC provider, packaged in [[entity-openg2p-deployment]]) is a MOSIP Spring Boot service. OpenG2P's own services are uniformly Python; Java appears only in upstream MOSIP-origin components.

## Variants and decisions

**Async-all-the-way.** All OpenG2P FastAPI services use asyncio-mode SQLAlchemy and asyncpg. The Audit Manager additionally uses aiokafka. This enables non-blocking I/O in Uvicorn workers at the cost of requiring every I/O call to be awaited; any inadvertent blocking call (e.g., synchronous ORM startup operations) must be explicitly run in a thread executor.

**Celery single-image dual-mode.** Bundling the Celery worker and beat scheduler into one Docker image per product minimises image build surface and registry costs. The trade-off: the worker and scheduler share the same release cycle and cannot be upgraded independently.

**Two Redis instances.** The commons base provisions a Redis without auth (general-purpose caching) and a Redis with auth (eSignet-specific requirement). Separating them avoids retrofitting authentication onto general consumers and avoids eSignet failing if the shared Redis is unauthenticated.

**Istio-only ingress.** No Kubernetes Ingress resources exist in the standard charts. All external exposure is via Istio VirtualService and Gateway. Deployments without Istio are not supported.

**openg2p-helm as distribution rail.** Module repositories build and publish chart tarballs to the GitHub Pages branch of [[entity-openg2p-helm]] as part of their CI/CD release pipelines. There is no OCI registry or chart museum; the static GitHub Pages host is intentional for zero-infrastructure simplicity.

## Related concepts

- [[concept-openg2p-deployment]]
- [[concept-openg2p-platform]]
- [[concept-iam-rbac]]
- [[concept-audit-trail]]
