---
title: OpenG2P Technology Stack
type: concept
slug: concept-openg2p-stack
sources:
  - raw/repos/openg2p-registry-gen2-apis/README.md
  - raw/repos/openg2p-registry-gen2-staff-portal-ui/package.json
  - raw/repos/openg2p-registry-gen2-staff-portal-ui/README.md
  - raw/repos/openg2p-registry-gen2-celery/README.md
  - >-
    raw/repos/openg2p-registry-gen2-deployment/charts/openg2p-registry/Chart.yaml
  - raw/repos/openg2p-registry-gen2-ui-widgets/package.json
  - source-gitbook-products-registry-registry-design-readme
  - source-gitbook-deployment-concepts-openg2p-commons-helm-chart
related:
  - concept-openg2p-deployment
  - concept-registry-gen2-architecture
  - entity-openg2p-registry-gen2-apis
  - entity-openg2p-registry-gen2-staff-portal-ui
  - entity-openg2p-registry-gen2-celery
  - entity-openg2p-registry-gen2-deployment
tags:
  - stack
  - python
  - fastapi
  - react
  - nextjs
  - celery
  - helm
  - kubernetes
  - keycloak
  - postgresql
created: 2026-05-06T00:00:00.000Z
updated: 2026-05-06T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-apis/blob/cab0a3af4061d5223bb42795706ccad7856b095b/README.md
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-staff-portal-ui/blob/d2a69681d4bb37835a6b7824e80c3f1c0c463c0c/package.json
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-staff-portal-ui/blob/d2a69681d4bb37835a6b7824e80c3f1c0c463c0c/README.md
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-celery/blob/23b159e7616d2207e976d8f79a40eac55ecdaed3/README.md
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-deployment/blob/a535f89e8ec52b9d62fcc5fca40b91d42a814a4c/charts/openg2p-registry/Chart.yaml
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-ui-widgets/blob/5d73b90b841d9a658b8534d4f3fe582bc9ff8c34/package.json
  - null
  - null
---
## Definition

The OpenG2P Gen2 stack is a Python/FastAPI backend, TypeScript/React frontend, Celery async processing, and Kubernetes/Helm deployment platform. Backends are FastAPI services (Python) backed by PostgreSQL, with Redis for Celery task brokering and MinIO for object storage. Frontends are Next.js 16 / React 19 applications. Authentication is unified through Keycloak (OIDC). All components are containerised and deployed via Helm charts on Kubernetes, managed through Rancher. Logging ships to OpenSearch via the Banzai Cloud Logging Operator; observability uses Prometheus + Grafana. Older Gen1 modules (Odoo-based) use a different stack — Python/Odoo with PostgreSQL — and coexist with Gen2 in current releases. This page covers the confirmed Gen2 stack; confidence on the broader platform (PBMS, SPAR) is medium because those modules lack entity pages in the current wiki.

## Where it appears

- [[entity-openg2p-registry-gen2-apis]] — Python/FastAPI; `openg2p_fastapi_common` envelope pattern (`G2PRequest`/`G2PResponse`); `iam_core` RBAC decorators
- [[entity-openg2p-registry-gen2-staff-portal-ui]] — Next.js 16, React 19, Redux Toolkit, Keycloak session via cookie, INJI SDK + SD-JWT client-side for VC verification, Novu for in-app notifications
- [[entity-openg2p-registry-gen2-celery]] — Celery Beat (scheduler) + Celery Workers; broker is Redis or RabbitMQ (not confirmed in available sources)
- [[entity-openg2p-registry-gen2-deployment]] — Helm umbrella chart; sub-charts for Redis (v19.6.4), ID Generator, postgres-init, keycloak-init; Istio for ingress (Gateway + VirtualService); Banzai Cloud Logging Operator for log routing
- [[entity-openg2p-registry-gen2-ui-widgets]] — `@openg2p/registry-widgets` npm package; React 19, Redux Toolkit, Zod v4 for validation, i18next for i18n, `json-edit-react` for the SectionBuilder JSON panel
- [[source-gitbook-products-registry-registry-design-readme]] — explicitly lists FastAPI + PostgreSQL + Redis + MinIO + Keycloak + Celery as the Registry's backing services
- [[source-gitbook-deployment-concepts-openg2p-commons-helm-chart]] — the `openg2p-commons-base` chart bundles Keycloak, PostgreSQL, Redis, Kafka, OpenSearch, MinIO, SoftHSM, Mail, Client Secrets Sync as shared infrastructure

## Variants and decisions

- **Gen1 vs Gen2** — Gen1 modules are Odoo-based (Python ORM, XML views, LGPL). Gen2 modules are FastAPI-based (Python, MPL 2.0). Both coexist at runtime; they share PostgreSQL and Keycloak.
- **Redis vs RabbitMQ for Celery** — the Celery broker is configurable. RabbitMQ is mentioned in entity descriptions for the farmer/NSR wrappers; Redis is the sub-chart bundled in the base deployment chart. Operator choice at install time.
- **Webpack forced in frontend** — the Staff Portal UI forces `--webpack` instead of Next.js 16's default Turbopack, likely for compatibility with SD-JWT / INJI SDK dependencies.
- **In-cluster vs external services** — PostgreSQL, Redis, MinIO can each be run in-cluster (sub-chart) or pointed at an external instance via Helm values; the pattern is consistent across all Registry Gen2 Helm charts.
- **Istio scope** — OpenG2P uses Istio only for its IngressGateway (routing external traffic in). Full service mesh capabilities (mTLS between services, traffic policies) are not enabled in the documented configuration.

## Related concepts

- [[concept-openg2p-deployment]] — how the stack is packaged and run
- [[concept-registry-gen2-architecture]] — the Registry-specific instantiation of this stack
- [[concept-openg2p-security]] — Keycloak, SoftHSM, and Istio as security stack components
