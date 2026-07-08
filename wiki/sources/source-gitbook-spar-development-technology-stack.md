---
title: SPAR Technology Stack
type: source
slug: source-gitbook-spar-development-technology-stack
sources:
  - gitbook/spar/development/technology-stack.md
related:
  - entity-openg2p-deployment
  - entity-spar
tags:
  - spar
  - technology-stack
  - infrastructure
  - deployment
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: cb46c4dbb68b48cd72e5b773026ae4e021233abdd2e0a03d012ae00e7b438681
source_urls:
  - 'https://docs.openg2p.org/latest/spar/development/technology-stack'
---
## Origin

GitBook page at `gitbook/spar/development/technology-stack.md`, documenting the full technology inventory used by SPAR.

## Summary

This source enumerates every technology and tool used by SPAR, grouped implicitly by layer: OS, language, application framework, web/API, data, auth, containerisation/orchestration, observability, and source control. Python 3.11 on Ubuntu 22.04 is the runtime baseline. All SPAR services are built on `openg2p-fastapi-common` (the shared OpenG2P application framework), using FastAPI, Pydantic, SQLAlchemy (async), and Gunicorn/Uvicorn as the serving stack. PostgreSQL is the shared database (`commons-postgresql`), Keycloak handles OIDC/OAuth2, and Kubernetes/Helm/Istio/Rancher make up the deployment and orchestration layer. One notable historical note: MOSIP Keymanager was used for partner JWT verification in the legacy 1.0.0 backend; current versions verify in-process.

## Key claims

- SPAR services are built on `openg2p-fastapi-common`, which is the OpenG2P application framework base shared across all services.
- Python 3.11 is the development language; Ubuntu Server 22.04 is the target OS for cluster nodes.
- The async SQLAlchemy ORM is used for database access.
- PostgreSQL is deployed as a shared instance (`commons-postgresql`).
- Keycloak provides OIDC/OAuth2 authentication.
- MOSIP Keymanager was used for partner signature/JWT verification in the legacy 1.0.0 backend; current SPAR versions verify partner JWTs in-process.
- The deployment stack is Kubernetes + Helm + Istio (service mesh/ingress) + Rancher (cluster management).
- Prometheus and Grafana are used for monitoring and dashboards (Grafana is AGPL 3.0 licensed).
- GitHub (Free plan) is used for source code management.
- All listed technologies are open-source or free-tier; no proprietary runtime dependencies outside of GitHub's Free plan.

## Terminology introduced

- `openg2p-fastapi-common` — the shared OpenG2P application framework that forms the base of all SPAR (and other OpenG2P) services.
- `commons-postgresql` — the shared PostgreSQL instance used by SPAR services.

## Cross-references

- SPAR (Social Protection Account Registry) — the system this stack belongs to.
- MOSIP Keymanager — referenced as a legacy dependency for partner JWT verification, superseded by in-process verification in current SPAR versions.
- Keycloak — referenced as the OIDC/OAuth2 authentication provider.
- OpenG2P application framework (`openg2p-fastapi-common`) — shared across OpenG2P services beyond SPAR.

## Notes for synthesis

- The MOSIP Keymanager entry carries a meaningful deprecation note: it was used in SPAR 1.0.0 for partner signature/JWT verification but current versions have moved verification in-process. Entity or comparison pages covering SPAR's auth/partner-verification flow should reflect this evolution.
- Grafana's AGPL 3.0 license is the only copyleft dependency listed; worth flagging in any licensing-related synthesis.
- No version pins are given for most components (only Ubuntu 22.04, Python 3.11, and Gunicorn ~22.0 are versioned); the stack table should not be treated as a lock file.
