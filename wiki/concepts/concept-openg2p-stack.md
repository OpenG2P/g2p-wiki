---
title: OpenG2P Technology Stack
type: concept
slug: concept-openg2p-stack
sources:
  - raw/repos/audit-manager/pyproject.toml
  - raw/repos/awe/README.md
  - raw/repos/g2p-bridge/README.md
  - raw/repos/id-generator/docs/technical-architecture.md
  - raw/repos/consent-manager/README.md
  - raw/repos/iam-service/docs/staff-portal-sso-login-flow.md
  - raw/repos/farmer-registry/README.md
  - raw/repos/master-data-service/README.md
related:
  - concept-openg2p-platform
  - concept-openg2p-deployment
  - entity-g2p-bridge
  - entity-audit-manager
  - entity-iam-service
tags:
  - stack
  - technology
  - python
  - fastapi
  - celery
  - kubernetes
  - helm
  - keycloak
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: high
source_urls:
  - >-
    https://github.com/OpenG2P/audit-manager/blob/b63bc7753efed44a199939a6033c99539d628295/pyproject.toml
  - >-
    https://github.com/OpenG2P/awe/blob/201996b6919f3e74def2b6bac25cf5306c5f2e3c/README.md
  - >-
    https://github.com/OpenG2P/g2p-bridge/blob/4bcae93fcd9b7c82f280f189c8f52441ff07e36b/README.md
  - >-
    https://github.com/OpenG2P/id-generator/blob/da86c41d00c48db6030005548ef6c1d31d4b6e48/docs/technical-architecture.md
  - >-
    https://github.com/OpenG2P/consent-manager/blob/954ee5f21b87245c3c5dfc2583552881f23d4f77/README.md
  - >-
    https://github.com/OpenG2P/iam-service/blob/947f58f1b04920854189aa65c8b9c99ff708da39/docs/staff-portal-sso-login-flow.md
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/03eb3cad247750a8f7881beefb88105ebde0c9bd/README.md
  - >-
    https://github.com/OpenG2P/master-data-service/blob/6daf634a199e62ecf99338f1e024b1f71474f026/README.md
---
## Definition

OpenG2P's backend services share a consistent technology stack built around Python FastAPI microservices, async I/O via asyncpg/SQLAlchemy 2.x, PostgreSQL as the primary data store, and Kubernetes + Helm for deployment. Celery with Redis as broker handles all asynchronous processing. Keycloak provides identity management across all user-facing portals. The stack is consistent enough to be treated as a platform default: any new OpenG2P backend service is expected to follow this pattern unless it has a stated reason to deviate. The PBMS module is the primary exception — it is built on Odoo rather than FastAPI, a choice inherited from the platform's origins as an extension of UNDP's Odoo-based system.

## Where it appears

**Backend services (Python / FastAPI pattern):**
- All of: [[entity-audit-manager]], [[entity-awe]], [[entity-consent-manager]], [[entity-g2p-bridge]], [[entity-id-generator]], [[entity-iam-service]], [[entity-master-data-service]], [[entity-farmer-registry]], [[entity-national-social-registry]]
- Common base libraries: `openg2p-fastapi-common` (base controller framework), `openg2p-fastapi-auth` / `iam_core` (auth decorators), `openg2p-fastapi-partner-auth` (partner JWT validation)
- Async I/O: FastAPI + Uvicorn, SQLAlchemy 2.x async sessions, asyncpg driver for PostgreSQL
- Minimum Python version: 3.11 (Audit Manager explicit); G2P Bridge targets Python 3.12

**Asynchronous processing (Celery pattern):**
- [[entity-g2p-bridge]]: Celery beat (scheduler) + Celery workers, Redis broker; all bank processing and reconciliation is Celery-driven
- [[entity-farmer-registry]]: Celery beat + worker pair for async processing; Redis carries queue state
- [[entity-national-social-registry]]: same Celery pair inherited from registry platform
- [[entity-g2p-bridge-connectors]]: connector packages are pip-installed into the Celery worker image

**Message streaming (Kafka):**
- [[entity-audit-manager]]: aiokafka producer + consumer; Kafka is the durable buffer between HTTP ingest and PostgreSQL persistence

**Data layer:**
- PostgreSQL is universal across all services that own state
- Monthly-partitioned tables: [[entity-audit-manager]] uses range partitioning for retention management
- Per-type tables: [[entity-id-generator]] uses table-per-ID-type for independent pool management
- Redis: cache backend (fastapi_cache in [[entity-master-data-service]]), Celery broker (farmer-registry, g2p-bridge)
- MinIO: object storage for profile images and document templates ([[entity-farmer-registry]], [[entity-national-social-registry]])

**Identity (Keycloak):**
- All user-facing portals authenticate via Keycloak OIDC
- [[entity-keycloak-init]]: bootstraps realms, clients, roles at deploy time
- [[entity-iam-service]]: runtime auth and session management for Staff, Agent, and Beneficiary portals
- Service accounts: AWE uses a `awe-admin-resolver` service account for Keycloak user enumeration

**Deployment stack:**
- Kubernetes (RKE2) as the runtime platform
- Helm charts for every service; [[entity-charts]] is the central chart registry
- Istio for service mesh (mTLS, VirtualServices, Gateway)
- Rancher as the cluster management UI
- See [[concept-openg2p-deployment]]

**PBMS exception (Odoo):**
- PBMS core runs on Odoo (Community Edition), chosen for rapid application development and extensibility
- Odoo provides the staff UI, module system, and workflow engine for programme management
- Celery pipeline runs alongside Odoo for eligibility computation and disbursement batch processing
- See [[source-gitbook-blogs-why-odoo]] and [[source-gitbook-pbms-design-architecture]]

**Frontend:**
- Staff Portal UI: TypeScript/React SPA; tiles populated dynamically via [[entity-iam-service]] self-registration
- Beneficiary Portal: separate frontend, user-auth via Keycloak OIDC
- PBMS staff UI: Odoo web client

## Variants and decisions

**Full async vs. Odoo sync**: New services default to full async FastAPI + asyncpg. Odoo is synchronous by nature; PBMS lives with this trade-off because its UI and business logic complexity would require substantial re-implementation to migrate.

**Connector extension point (G2P Bridge)**: Rather than extending the Celery service's Python source, adopters write connector classes that implement abstract interfaces and install them as pip packages into the Celery image. This is the primary mechanism for country-specific customisation without forking. See [[entity-g2p-bridge-connectors]].

**No PyPI publication**: OpenG2P Python packages are not published to PyPI. Adoption happens via Docker image extension or git-ref installs, keeping intermediate packages off the public registry. See [[source-gitbook-g2p-bridge-development-technology-stack]].

## Related concepts

- [[concept-openg2p-deployment]]
- [[concept-openg2p-platform]]
- [[concept-approval-workflow]]
