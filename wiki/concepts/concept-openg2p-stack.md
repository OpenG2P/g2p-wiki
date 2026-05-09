---
title: OpenG2P Technology Stack
type: concept
slug: concept-openg2p-stack
sources:
  - raw/repos/openg2p-registry-gen2-apis/README.md
  - raw/repos/openg2p-registry-gen2-celery/README.md
  - raw/repos/openg2p-registry-gen2-core/README.md
  - raw/repos/openg2p-registry-gen2-deployment/README.md
  - >-
    raw/repos/openg2p-registry-gen2-deployment/charts/openg2p-registry/Chart.yaml
  - raw/repos/openg2p-registry-gen2-staff-portal-ui/README.md
  - raw/repos/openg2p-registry-gen2-staff-portal-ui/package.json
  - raw/repos/openg2p-registry-gen2-staff-portal-ui/.env.example
  - raw/repos/openg2p-registry-gen2-standards/README.md
  - raw/repos/openg2p-registry-gen2-ui-widgets/README.md
  - raw/repos/openg2p-registry-gen2-ui-widgets/package.json
  - raw/repos/farmer-registry/helm/openg2p-farmer-registry/Chart.yaml
  - raw/repos/national-social-registry/helm/openg2p-nsr/Chart.yaml
related:
  - concept-openg2p-platform
  - concept-openg2p-deployment
  - concept-openg2p-iam
  - concept-async-processing-celery
  - concept-g2p-rpc-envelope
tags:
  - technology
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
created: 2026-05-09T00:00:00.000Z
updated: 2026-05-09T00:00:00.000Z
confidence: high
source_urls:
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-apis/blob/cab0a3af4061d5223bb42795706ccad7856b095b/README.md
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-celery/blob/23b159e7616d2207e976d8f79a40eac55ecdaed3/README.md
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-core/blob/825743f3e915676030502ecfd7082f0f34ca83f6/README.md
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-deployment/blob/a535f89e8ec52b9d62fcc5fca40b91d42a814a4c/README.md
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-deployment/blob/a535f89e8ec52b9d62fcc5fca40b91d42a814a4c/charts/openg2p-registry/Chart.yaml
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-staff-portal-ui/blob/d2a69681d4bb37835a6b7824e80c3f1c0c463c0c/README.md
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-staff-portal-ui/blob/d2a69681d4bb37835a6b7824e80c3f1c0c463c0c/package.json
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-staff-portal-ui/blob/d2a69681d4bb37835a6b7824e80c3f1c0c463c0c/.env.example
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-standards/blob/61df448e32ee2d63f8b16fd3fcaefd135ffce90e/README.md
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-ui-widgets/blob/5d73b90b841d9a658b8534d4f3fe582bc9ff8c34/README.md
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-ui-widgets/blob/5d73b90b841d9a658b8534d4f3fe582bc9ff8c34/package.json
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/c5e4dfa9caa5338ea31f80ff250b96965bbd66cd/helm/openg2p-farmer-registry/Chart.yaml
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/5de12bb1438dadcf22bd383101cb0c53c40e19e3/helm/openg2p-nsr/Chart.yaml
---
## Definition

OpenG2P's technology stack divides into three layers: **backend services** (Python/FastAPI microservices with Celery for async work), **frontend applications** (Next.js/React with a shared declarative widget library), and **infrastructure** (Kubernetes managed via Helm umbrella charts and Rancher). The stack is built entirely from open-source components. Across all modules, Keycloak is the universal OIDC identity provider and PostgreSQL is the universal relational store. The `openg2p_fastapi_common` library provides a uniform `G2PRequest`/`G2PResponse` envelope used by all backend services ([[entity-openg2p-registry-gen2-apis]]).

## Where it appears

Backend technology spans [[entity-openg2p-registry-gen2-apis]], [[entity-openg2p-registry-gen2-core]], and [[entity-openg2p-registry-gen2-celery]]. The frontend stack is visible in [[entity-openg2p-registry-gen2-staff-portal-ui]] and [[entity-openg2p-registry-gen2-ui-widgets]]. Infrastructure choices are documented in [[entity-openg2p-registry-gen2-deployment]] and [[source-gitbook-deployment-concepts-openg2p-commons-helm-chart]].

## Variants and decisions

**Backend:**
- **Python / FastAPI** — all backend services are Python FastAPI applications. The shared `openg2p_fastapi_common` library provides `BaseController`, `G2PRequest`/`G2PResponse` envelope, and `G2PResponseStatus` reducing per-service boilerplate ([[entity-openg2p-registry-gen2-apis]]).
- **SQLAlchemy** — ORM for all database interactions; tables are created via ORM auto-migrate on service startup (not Helm-managed migrations).
- **Celery** — distributed task queue. Beat (scheduler) and Worker (executor) run from the same Docker image, mode selected by environment variable, as separate Kubernetes Deployments ([[entity-openg2p-registry-gen2-celery]]).
- **Jinja2** — payload template engine. `openg2p-registry-gen2-standards` centralises Jinja templates transforming internal data to standardised wire formats (G2P Connect, DCI envelopes) ([[entity-openg2p-registry-gen2-standards]]).

**Frontend:**
- **Next.js 16 / React 19** — staff portal UI. The `--webpack` flag is forced (not Turbopack) due to compatibility requirements with client-side SD-JWT and INJI SDK dependencies ([[entity-openg2p-registry-gen2-staff-portal-ui]]).
- **Redux Toolkit** — client-side state management in both the portal and the shared widget library.
- **`@openg2p/registry-widgets`** — shared declarative form-rendering npm library; JSON schema → React components with built-in validation, conditional visibility, and data binding ([[entity-openg2p-registry-gen2-ui-widgets]]).
- **INJI SDK + SD-JWT** — client-side verifiable credential decode and presentation verification; the portal acts as a DID-based relying party ([[entity-openg2p-registry-gen2-staff-portal-ui]]).
- **Novu** — in-app notification delivery (`@novu/js` dependency in staff portal UI).

**Infrastructure:**
- **Kubernetes / Helm** — all services deployed as Helm charts. The umbrella chart pattern bundles a full module into one install target; domain wrappers (Farmer, NSR) add a further thin chart layer ([[entity-openg2p-registry-gen2-deployment]]).
- **Rancher (RKE2)** — preferred Kubernetes distribution for on-premises deployments; Rancher UI used for operator app-catalog interaction.
- **Istio** — ingress gateway (Gateway + VirtualService per API service); full service-mesh features not yet used ([[entity-openg2p-registry-gen2-deployment]]).
- **Keycloak** — OIDC identity provider for all modules; custom Docker image bakes in branded themes ([[source-gitbook-deployment-deployment-guide-keycloak-keycloak-custom-docker-image]]).
- **PostgreSQL** — primary data store across all modules; deployed externally or as a dedicated node.
- **Redis** — default Celery broker via in-cluster sub-chart (Redis 19.6.4); RabbitMQ also referenced as an alternative.
- **OpenSearch + Fluentd** — log aggregation; structured JSON logs from all pods are shipped via Fluentd/Fluent Operator to OpenSearch ([[source-gitbook-monitoring-and-reporting-logging]]).
- **Apache Superset** — reporting and visualisation layer; dashboards connect to OpenSearch via Debezium/Kafka CDC pipeline ([[source-gitbook-monitoring-and-reporting-reporting-framework-readme]]).
- **Prometheus + Grafana** — cluster health monitoring, installed cluster-wide via Rancher ([[source-gitbook-monitoring-and-reporting-system-health]]).

**Source note**: The backend and Registry-module frontend stacks are documented through entity pages. PBMS and SPAR frontends are not yet ingested; their stacks may differ from the Registry pattern.

## Related concepts

- [[concept-openg2p-platform]]
- [[concept-openg2p-deployment]]
- [[concept-openg2p-iam]]
- [[concept-async-processing-celery]]
- [[concept-g2p-rpc-envelope]]
- [[concept-openg2p-interoperability]]
