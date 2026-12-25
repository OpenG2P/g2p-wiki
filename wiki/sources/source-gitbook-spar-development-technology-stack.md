---
title: SPAR Technology Stack
type: source
slug: source-gitbook-spar-development-technology-stack
sources:
  - gitbook/spar/development/technology-stack.md
related:
  - entity-spar
tags:
  - spar
  - technology-stack
  - infrastructure
  - python
  - fastapi
  - kubernetes
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: high
source_hash: cbf75d8eaf91f88e5a340202014175f713cea7e7487fd5af237ca07baf23e5c6
source_urls:
  - https://docs.openg2p.org/products/spar/development/technology-stack
---
## Origin

GitBook page at `gitbook/spar/development/technology-stack.md`, part of the SPAR development documentation.

## Summary

This source enumerates the complete technology stack used by SPAR services. Python 3.11 is the development language, with FastAPI as the REST framework and `openg2p-fastapi-common` as the shared OpenG2P application base. Services run on Gunicorn/Uvicorn, persist to a shared PostgreSQL instance (`commons-postgresql`), and authenticate via Keycloak OIDC/OAuth2. The production runtime is Kubernetes (Ubuntu 22.04 nodes) managed via Rancher, with Helm for packaging, Istio for service mesh/ingress, and Prometheus/Grafana for observability.

## Key claims

- Python 3.11 is the development language for all SPAR services.
- `openg2p-fastapi-common` is the OpenG2P application framework that serves as the base for all SPAR services (licensed MPL 2.0).
- FastAPI is the REST API framework; Pydantic handles data validation and schemas; SQLAlchemy (async) is the ORM.
- Gunicorn (~22.0) is the application server; Uvicorn is the ASGI worker.
- PostgreSQL is the database, accessed via a shared `commons-postgresql` instance.
- Keycloak provides authentication using OIDC / OAuth2.
- Docker, Helm, and Kubernetes form the containerisation and orchestration stack.
- Istio is used as the service mesh and ingress layer.
- Rancher provides cluster management and catalog UI.
- Nginx is used as a web proxy / ingress.
- Prometheus and Grafana provide monitoring and dashboards (Grafana licensed AGPL 3.0).
- Source code is managed on GitHub under OpenG2P's free plan.
- Target OS for cluster nodes is Ubuntu Server 22.04.

## Terminology introduced

- `openg2p-fastapi-common` — the shared OpenG2P application framework that underpins all SPAR services.
- `commons-postgresql` — the shared PostgreSQL instance used by SPAR (and likely other OpenG2P services).

## Cross-references

- SPAR (the service whose stack this describes)
- Keycloak (authentication provider, also used across other OpenG2P services)
- OpenG2P fastapi-common framework (shared across OpenG2P Python services)
- Prometheus and Grafana (observability stack shared with broader OpenG2P deployment)

## Notes for synthesis

- The shared `commons-postgresql` naming is notable — it implies SPAR does not own its own isolated database instance, which has implications for deployment topology and data isolation. Entity synthesis for SPAR should reflect this.
- No version pins are listed for most libraries (FastAPI, Pydantic, SQLAlchemy, Uvicorn, etc.) — only Gunicorn (~22.0) and Python (3.11) are versioned. This may mean the table is aspirational/representative rather than a lockfile-level spec.
- Istio is listed for both "service mesh" and "ingress" — worth noting this alongside Nginx which is also listed for "ingress." The two may serve different layers (Nginx for external, Istio for inter-service), but the source does not clarify.
