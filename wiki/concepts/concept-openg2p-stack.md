---
title: OpenG2P Technology Stack
type: concept
slug: concept-openg2p-stack
sources:
  - raw/repos/openg2p-registry-gen2-apis/README.md
  - raw/repos/openg2p-registry-gen2-staff-portal-ui/package.json
  - raw/repos/openg2p-registry-gen2-ui-widgets/package.json
  - raw/repos/openg2p-registry-gen2-celery/README.md
  - >-
    raw/repos/openg2p-registry-gen2-deployment/charts/openg2p-registry/Chart.yaml
related:
  - concept-openg2p-platform
  - concept-openg2p-deployment
  - concept-iam-rbac
tags:
  - stack
  - python
  - fastapi
  - react
  - celery
  - kubernetes
  - helm
created: 2026-05-12T00:00:00.000Z
updated: 2026-05-12T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-apis/blob/cab0a3af4061d5223bb42795706ccad7856b095b/README.md
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-staff-portal-ui/blob/d2a69681d4bb37835a6b7824e80c3f1c0c463c0c/package.json
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-ui-widgets/blob/5d73b90b841d9a658b8534d4f3fe582bc9ff8c34/package.json
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-celery/blob/23b159e7616d2207e976d8f79a40eac55ecdaed3/README.md
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-deployment/blob/a535f89e8ec52b9d62fcc5fca40b91d42a814a4c/charts/openg2p-registry/Chart.yaml
---
## Definition

OpenG2P backend services are uniformly Python/FastAPI applications sharing an `openg2p_fastapi_common` foundation that provides request/response envelopes (`G2PRequest` / `G2PResponse`), controller base classes, and authentication integration. Frontends are Next.js / React 19 (TypeScript) applications with Redux Toolkit for client-side state management. Asynchronous and scheduled processing uses Celery with Beat schedulers and Worker pools; the message broker is RabbitMQ or Redis depending on the component. All services run in containers on Kubernetes, managed via Rancher/RKE2, with Helm charts as the delivery unit and Istio as the service-mesh ingress controller. The identity plane is Keycloak (OIDC), with a dedicated `openg2p-iam-service` providing platform-level RBAC on top. Persistent data lives in PostgreSQL. The observability stack combines Prometheus and Grafana (metrics), Fluentd and OpenSearch (logs), with a Kafka/Debezium CDC pipeline feeding OpenSearch indexes for reporting, and Apache Superset for dashboard visualisation. Jinja2 templates serve the standards/serialisation layer for generating protocol-compliant wire payloads.

## Where it appears

- [[entity-openg2p-registry-gen2-apis]] — FastAPI backend; `openg2p_fastapi_common` envelopes; `iam_core` permission decorators
- [[entity-openg2p-registry-gen2-celery]] — Celery Beat + Worker for async processing
- [[entity-openg2p-registry-gen2-deployment]] — Helm umbrella chart; Istio Gateways; Redis and ID Generator sub-charts
- [[entity-openg2p-registry-gen2-staff-portal-ui]] — Next.js 16 / React 19; Redux; Keycloak session management; INJI SDK
- [[entity-openg2p-registry-gen2-ui-widgets]] — `@openg2p/registry-widgets` React component library; Zod validation; i18next
- [[entity-openg2p-registry-gen2-standards]] — Jinja2 template library for protocol-compliant payloads
- [[source-gitbook-monitoring-and-reporting-reporting-framework-readme]] — Kafka/Debezium CDC → OpenSearch reporting pipeline
- [[source-gitbook-monitoring-and-reporting-apache-superset-readme]] — Apache Superset for dashboards
- [[source-gitbook-deployment-scaling-base-infrastructure-openg2p-cluster-prometheus-and-grafana]] — Prometheus and Grafana for cluster metrics
- [[source-gitbook-deployment-scaling-base-infrastructure-openg2p-cluster-fluentd-and-opensearch-readme]] — Fluentd/OpenSearch for log collection
- [[source-gitbook-deployment-scaling-base-infrastructure-openg2p-cluster-cluster-setup-istio]] — Istio service mesh and ingress

## Variants and decisions

- **Uniform Python/FastAPI backend**: all backends share `openg2p_fastapi_common`, ensuring consistent `G2PRequest`/`G2PResponse` envelopes with `request_id`, `response_status`, and error codes on every response. New platform services follow this convention.
- **Next.js with Webpack forced**: the Staff Portal UI forces `--webpack` instead of Next.js 16's default Turbopack — a deliberate bypass due to a compatibility issue (likely SD-JWT/INJI SDK dependencies). Not a global policy for all frontends.
- **Broker choice (Redis vs RabbitMQ)**: the Registry Gen2 deployment chart uses Redis via a conditional sub-chart; entity pages for NSR and Farmer Registry reference RabbitMQ. Specific broker is per-component, not platform-standardised.
- **OpenSearch dual role**: serves both as a log store (via Fluentd) and as a reporting search index (via Kafka CDC). These are separate indexes and pipelines sharing the same OpenSearch cluster.

## Related concepts

- [[concept-openg2p-platform]]
- [[concept-openg2p-deployment]]
- [[concept-iam-rbac]]
- [[concept-approval-workflow-engine]]
