---
title: OpenG2P Technology Stack
type: concept
slug: concept-openg2p-stack
sources:
  - raw/repos/openg2p-registry-gen2-apis/README.md
  - raw/repos/openg2p-registry-gen2-staff-portal-ui/package.json
  - raw/repos/openg2p-registry-gen2-staff-portal-ui/.env.example
  - raw/repos/openg2p-registry-gen2-ui-widgets/package.json
  - >-
    raw/repos/openg2p-registry-gen2-deployment/charts/openg2p-registry/Chart.yaml
  - raw/repos/openg2p-registry-gen2-core/README.md
  - raw/repos/openg2p-registry-gen2-celery/README.md
related:
  - concept-openg2p-platform
  - concept-openg2p-deployment
  - concept-registry-gen2-architecture
  - concept-iam-rbac
  - entity-openg2p-registry-gen2-apis
  - entity-openg2p-registry-gen2-staff-portal-ui
  - entity-openg2p-registry-gen2-ui-widgets
  - entity-openg2p-registry-gen2-deployment
  - entity-openg2p-registry-gen2-celery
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
  - redis
  - rabbitmq
  - opensearch
  - kafka
created: 2026-05-07T00:00:00.000Z
updated: 2026-05-07T00:00:00.000Z
confidence: high
source_urls:
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-apis/blob/cab0a3af4061d5223bb42795706ccad7856b095b/README.md
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-staff-portal-ui/blob/d2a69681d4bb37835a6b7824e80c3f1c0c463c0c/package.json
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-staff-portal-ui/blob/d2a69681d4bb37835a6b7824e80c3f1c0c463c0c/.env.example
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-ui-widgets/blob/5d73b90b841d9a658b8534d4f3fe582bc9ff8c34/package.json
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-deployment/blob/a535f89e8ec52b9d62fcc5fca40b91d42a814a4c/charts/openg2p-registry/Chart.yaml
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-core/blob/825743f3e915676030502ecfd7082f0f34ca83f6/README.md
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-celery/blob/23b159e7616d2207e976d8f79a40eac55ecdaed3/README.md
---
## Definition

OpenG2P is built on two primary tiers: Python/FastAPI backends and TypeScript/Next.js/React frontends. Backend services use FastAPI with SQLAlchemy ORM against PostgreSQL, Pydantic for schema validation and request/response envelopes, and Celery for asynchronous processing against RabbitMQ. Frontends are Next.js (server mode) applications built on React 19, using Redux Toolkit for client-side state. The platform runs exclusively on Kubernetes, packaged as Helm charts following an umbrella-chart pattern. Keycloak is the identity layer across all modules. The `openg2p_fastapi_common` library provides a shared `G2PRequest`/`G2PResponse` envelope pattern used across all backend API surfaces. OpenSearch handles log aggregation and reporting indexes; Kafka is the event bus for CDC-based reporting pipelines via Debezium. MinIO provides object storage; SoftHSM is available for hardware security module emulation.

## Where it appears

- [[entity-openg2p-registry-gen2-apis]] — Python/FastAPI controllers; `openg2p_fastapi_common` `G2PRequest`/`G2PResponse` envelope; `iam_core` `@require_permissions` decorator; Pydantic schemas
- [[entity-openg2p-registry-gen2-celery]] — Celery Beat + Celery Worker for async processing; RabbitMQ or Redis as message broker (RabbitMQ confirmed in deployment entity)
- [[entity-openg2p-registry-gen2-staff-portal-ui]] — Next.js 16 / React 19 / Redux Toolkit; Keycloak session management; Novu (`@novu/js`) for in-app notifications; INJI SDK for verifiable credential handling
- [[entity-openg2p-registry-gen2-ui-widgets]] — `@openg2p/registry-widgets` React component library; Zod v4 for validation; `i18next`/`react-i18next` for internationalisation; Redux Toolkit for form state
- [[entity-openg2p-registry-gen2-deployment]] — Helm umbrella chart; Kubernetes Deployments, Jobs, HPAs; Istio Ingressgateway; Banzai Cloud Logging Operator; Redis sub-chart; optional ID Generator sub-chart
- [[entity-openg2p-registry-gen2-core]] — SQLAlchemy staging tables; two-stage Beat + Worker pipeline; Jinja templates for payload transformation
- [[entity-farmer-registry]] and [[entity-national-social-registry]] — PostgreSQL; RabbitMQ; OpenSearch via Fluent Output; Keycloak; Redis
- [[source-gitbook-monitoring-and-reporting-reporting-framework-readme]] — Kafka + Debezium CDC → OpenSearch pipeline for programme reporting
- [[source-gitbook-deployment-concepts-openg2p-commons-helm-chart]] — Commons Helm charts: Keycloak, PostgreSQL, Redis, Kafka, OpenSearch, MinIO, SoftHSM as shared infrastructure

## Variants and decisions

- **Webpack forced over Turbopack**: The Staff Portal UI scripts use `--webpack` with Next.js 16, which defaults to Turbopack. This was a deliberate compatibility bypass, likely due to one of the SD-JWT crypto, INJI SDK, or registry-widgets dependencies not yet supporting Turbopack.
- **RPC-over-POST envelope**: Backend staff portal APIs use `POST` for all operations with a uniform `G2PRequest`/`G2PResponse` envelope rather than REST conventions. This gives every response — including reads — structured error codes, `request_id`, and `response_status`. Trade-off: non-standard HTTP semantics in exchange for uniform client-side error handling.
- **ORM auto-migrate on startup**: All registry services create database tables via SQLAlchemy ORM on startup rather than Helm-managed migrations. This simplifies deployment sequencing (the db-seed job can assume tables exist by the time it runs) but means schema evolution is code-driven, not chart-driven.
- **Client-side VC decode**: The Staff Portal UI performs SD-JWT decode and VP verification partly in the browser via INJI SDK (`@sd-jwt/crypto-browser`, `@sd-jwt/decode`). The portal acts as a relying party using a `did:web:` DID. This places credential verification in the browser, reducing round-trips but requiring trust in the browser environment.
- **Two widget package names**: Both `@openg2p/registry-widgets` (scoped) and `registry-widgets` (unscoped) appear in the Staff Portal UI `package.json`, suggesting a package rename is in progress.

## Related concepts

- [[concept-openg2p-deployment]] — how the stack is packaged and deployed on Kubernetes
- [[concept-iam-rbac]] — how Keycloak and `iam_core` implement identity across the stack
- [[concept-registry-gen2-architecture]] — how the stack layers map to Registry Gen 2 components
- [[concept-monitoring-reporting]] — Kafka, OpenSearch, Prometheus, and Grafana in the observability layer
