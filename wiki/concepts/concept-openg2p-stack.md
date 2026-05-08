---
title: OpenG2P Technology Stack
type: concept
slug: concept-openg2p-stack
sources:
  - raw/repos/openg2p-registry-gen2-apis/README.md
  - >-
    raw/repos/openg2p-registry-gen2-deployment/charts/openg2p-registry/Chart.yaml
  - raw/repos/openg2p-registry-gen2-staff-portal-ui/package.json
  - raw/repos/openg2p-registry-gen2-staff-portal-ui/.env.example
  - raw/repos/openg2p-registry-gen2-ui-widgets/package.json
related:
  - concept-openg2p-platform
  - concept-openg2p-deployment
  - concept-openg2p-modules
tags:
  - stack
  - python
  - fastapi
  - nextjs
  - react
  - celery
  - kubernetes
  - helm
  - keycloak
  - postgresql
created: 2026-05-08T00:00:00.000Z
updated: 2026-05-08T00:00:00.000Z
confidence: high
source_urls:
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-apis/blob/cab0a3af4061d5223bb42795706ccad7856b095b/README.md
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-deployment/blob/a535f89e8ec52b9d62fcc5fca40b91d42a814a4c/charts/openg2p-registry/Chart.yaml
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-staff-portal-ui/blob/d2a69681d4bb37835a6b7824e80c3f1c0c463c0c/package.json
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-staff-portal-ui/blob/d2a69681d4bb37835a6b7824e80c3f1c0c463c0c/.env.example
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-ui-widgets/blob/5d73b90b841d9a658b8534d4f3fe582bc9ff8c34/package.json
---
## Definition

OpenG2P's backend services are built in Python with FastAPI, sharing common patterns through the `openg2p-fastapi-common` library. Frontends are Next.js / React applications. Asynchronous background work runs via Celery. The entire platform deploys on Kubernetes, packaged as Helm charts, and uses Keycloak as its identity provider. PostgreSQL is the universal data store; Redis provides a Celery broker/cache layer; OpenSearch is the log and reporting backend. Istio handles ingress at the Kubernetes level.

## Where it appears

**Backends (Python / FastAPI):**
- [[entity-openg2p-registry-gen2-apis]] — four FastAPI services; controller-per-audience pattern; `G2PRequest`/`G2PResponse` envelope on every call
- [[entity-openg2p-registry-gen2-core]] — Python pipeline (ingest → classify → enrich → template → changerequest); Celery Beat + Worker pattern
- [[entity-openg2p-registry-gen2-celery]] — dedicated Celery repo for the Registry's async processing layer
- [[entity-openg2p-registry-gen2-standards]] — Jinja2 template library for standards-compliant payload generation

**Frontends (TypeScript / Next.js / React):**
- [[entity-openg2p-registry-gen2-staff-portal-ui]] — Next.js 16, React 19, Redux Toolkit, Keycloak OIDC session management
- [[entity-openg2p-registry-gen2-ui-widgets]] — `@openg2p/registry-widgets` npm package; declarative JSON-schema-driven form rendering; React 19, Redux Toolkit, Zod, i18next

**Deployment (Kubernetes / Helm):**
- [[entity-openg2p-registry-gen2-deployment]] — umbrella Helm chart; Istio Gateway + VirtualService; Banzai Cloud logging; HPA; sub-charts for Redis, postgres-init, keycloak-init, ID Generator
- [[entity-farmer-registry]] and [[entity-national-social-registry]] — wrapper Helm charts that override only images and ID-type config atop the base chart

**External dependencies:**
- [[source-gitbook-deployment-concepts-openg2p-commons-helm-chart]] — `openg2p-commons-base` (Keycloak, PostgreSQL, Redis, Kafka, OpenSearch, MinIO, SoftHSM) and `openg2p-commons-services`
- [[source-gitbook-deployment-scaling-base-infrastructure-openg2p-cluster-cluster-setup-istio]] — Istio as the primary ingress mechanism

## Variants and decisions

- **RPC-over-POST**: All Staff Portal API endpoints use POST regardless of read/write semantics. This is a deliberate choice for uniform envelope handling (see [[concept-rpc-over-post-envelope]]), not REST carelessness.
- **Celery transport**: RabbitMQ is the confirmed broker in the Registry Gen2 deployment chart; Redis serves as an alternative and is bundled as a sub-chart. The choice is operator-configurable.
- **Next.js forced to Webpack**: The Staff Portal UI explicitly forces `--webpack` rather than Turbopack (Next.js 16's default). This is a compatibility workaround for client-side SD-JWT/INJI-SDK dependencies used in verifiable-credential verification.
- **Kafka for reporting**: The reporting framework uses Debezium (CDC from PostgreSQL) → Kafka → OpenSearch Sink Connector for near-real-time reporting dashboards. Kafka is not a core transactional dependency — it is specific to the reporting pipeline.
- **SoftHSM**: Available in `openg2p-commons-base` for cryptographic key storage; relevant when issuing verifiable credentials.

## Related concepts

- [[concept-openg2p-platform]]
- [[concept-openg2p-deployment]]
- [[concept-rpc-over-post-envelope]]
