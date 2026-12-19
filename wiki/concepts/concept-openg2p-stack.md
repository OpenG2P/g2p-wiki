---
title: OpenG2P Technology Stack
type: concept
slug: concept-openg2p-stack
sources:
  - raw/repos/commons/README.md
  - raw/repos/audit-manager/README.md
  - raw/repos/audit-manager/pyproject.toml
  - raw/repos/awe/README.md
  - raw/repos/consent-manager/README.md
  - raw/repos/g2p-bridge-connectors/README.md
related:
  - concept-openg2p-platform
  - concept-openg2p-deployment
  - entity-commons
  - entity-audit-manager
tags:
  - python
  - fastapi
  - celery
  - helm
  - kubernetes
  - keycloak
  - stack
  - technology
  - odoo
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/commons/blob/86b31a0a5376c1d2abddc79e7f07d2807298c69b/README.md
  - >-
    https://github.com/OpenG2P/audit-manager/blob/21106840eb0f60ed7e9abb6c2eac30bcf8965172/README.md
  - >-
    https://github.com/OpenG2P/audit-manager/blob/21106840eb0f60ed7e9abb6c2eac30bcf8965172/pyproject.toml
  - >-
    https://github.com/OpenG2P/awe/blob/934912dbd7dae04ce5e91851973b1483228d73f5/README.md
  - >-
    https://github.com/OpenG2P/consent-manager/blob/727bbbc29f6a561da26576fb45db5dd6db24a6cb/README.md
  - >-
    https://github.com/OpenG2P/g2p-bridge-connectors/blob/2ff7e8ba2f3d1f7e15ca37c482383ba2e256d64b/README.md
cross_input_hash: 28eb4982a1c3cff58098816cfba6447a8c7a9cdd4675c1f55b0c10c30f3126d7
---
## Definition

The OpenG2P platform uses a consistent technology baseline across all backend services: Python 3.11+/3.12 with FastAPI as the HTTP framework, Pydantic for schema validation, SQLAlchemy (async) + asyncpg for PostgreSQL access, and Celery + Redis for asynchronous background work. All services deploy as container images on Kubernetes, packaged as Helm charts with a subchart composition pattern (see [[concept-openg2p-deployment]]). Keycloak serves as the universal identity provider. Kafka and PostgreSQL are shared platform services provisioned once via [[entity-commons]]. Apache Superset provides dashboards; Novu provides notification delivery. The PBMS module is built on Apache Odoo (Community Edition) rather than FastAPI — it is architecturally isolated from the FastAPI services and communicates via API calls, not shared schema.

## Where it appears

**Backend services — Python/FastAPI:**
- [[entity-audit-manager]] — Python, FastAPI, asyncpg/SQLAlchemy async, Kafka consumer (manual offset commit) + PostgreSQL
- [[entity-awe]] — FastAPI, Pydantic DTOs, JWT/Keycloak auth, PostgreSQL; optional Novu notification connector (soft-import)
- [[entity-consent-manager]] — FastAPI built on `openg2p-fastapi-common`, async PostgreSQL, eSignet OIDC integration
- G2P Bridge — Python 3.12, FastAPI (HTTP API), Celery + Redis for disbursement scheduling and execution ([[source-gitbook-g2p-bridge-development-technology-stack]])

**Shared infrastructure (via [[entity-commons]]):**
- PostgreSQL 15.x — primary relational store for all application services
- Kafka (Bitnami) — message broker; used by [[entity-audit-manager]] for async ingest buffering
- Redis 7.x (×2) — one general-purpose cache, one dedicated auth/session cache (`redis-auth`) kept separate to prevent cache evictions from disrupting auth tokens
- Keycloak 24.x — platform-wide IdP; custom branded Docker image (Bitnami-based, themes baked in)
- Garage 0.9.x — in-cluster S3-compatible object storage for air-gapped environments
- SoftHSM 12.x (MOSIP-maintained) — PKCS#11 software HSM for signing operations

**Async processing (Celery):**
Celery is used across multiple modules: [[entity-audit-manager]] (Kafka-to-Postgres consumer), [[entity-agents-registry]] (training record writes), [[entity-crop-sown-registry]] (sample task loading), G2P Bridge (disbursement scheduling and execution tasks).

**PBMS framework:**
Apache Odoo (Community Edition) is the framework for PBMS. OpenG2P chose it because the platform originated as a UNDP Odoo extension, and successive evaluations confirmed Odoo's value for rapid configurability ([[source-gitbook-blogs-why-odoo]]).

**Notifications:**
Novu — notification delivery platform. Email templates for 13 workflow events (approval lifecycle, change request, intake form) are bundled in [[entity-commons]] and loaded at install time. The connector in [[entity-awe]] is a soft-import, absent from the Python path if Novu is not deployed.

**Analytics:**
Apache Superset — dashboards for all registries. Dashboard ZIP files ship as Helm ConfigMaps and are imported at install time. Materialized PostgreSQL views back all dashboards; a CronJob refreshes them on a configurable schedule.

**Testing:**
pytest (unit and regression sanity suite for G2P Bridge and registries), Postman (API walkthrough and functional test cases for SPAR, G2P Bridge).

## Variants and decisions

- **Kafka optional for most modules**: Only [[entity-audit-manager]] uses Kafka for high-throughput buffering. Other services use lighter async patterns; a deployment that skips Kafka can omit it at the cost of losing the audit service's fire-and-forget ingest guarantee.
- **Novu optional**: AWE's notification connector is a soft-import. Deployments without Novu simply skip notification delivery with no other behavioural change.
- **Odoo isolation**: PBMS (Odoo) and the FastAPI services run as separate processes with separate databases. No shared connection pool or in-process call crosses the boundary.

## Related concepts

- [[concept-openg2p-platform]]
- [[concept-openg2p-deployment]]
- [[entity-commons]]
- [[entity-audit-manager]]
