---
title: 'G2P Bridge: Technology Stack'
type: source
slug: source-gitbook-g2p-bridge-development-technology-stack
sources:
  - gitbook/g2p-bridge/development/technology-stack.md
related:
  - concept-openg2p-stack
  - entity-g2p-bridge
  - entity-openg2p-deployment
tags:
  - g2p-bridge
  - technology-stack
  - infrastructure
  - deployment
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 2701966907b98bac77e57df3917a33432dcda6702063f1a5b7e4c63a84001f25
source_urls:
  - 'https://docs.openg2p.org/latest/g2p-bridge/development/technology-stack'
---
## Origin

GitBook page at `gitbook/g2p-bridge/development/technology-stack.md`, part of the G2P Bridge developer documentation.

## Summary

This page enumerates the full technology stack used by G2P Bridge across development, runtime, and deployment layers. The application is built in Python 3.12 on FastAPI for its REST API, uses Celery with Redis as the broker for asynchronous task processing, and persists data in PostgreSQL. Keycloak handles identity and OIDC. The deployment stack is Kubernetes-based, managed via Helm, Rancher, and Istio for ingress and service mesh. Observability is covered by Prometheus and Grafana; reporting by Apache Superset.

## Key claims

- G2P Bridge targets Ubuntu Server 22.04 as its operating system.
- Python 3.12 is the specified development language version.
- FastAPI is used for the REST API layer (MIT license).
- Celery handles asynchronous task processing; Redis serves as both the Celery broker and result backend.
- PostgreSQL is the primary database.
- Keycloak provides identity management and OIDC client support.
- Apache Superset is used for reporting.
- Deployment relies on Docker, Helm, Rancher, Kubernetes, and Istio (service mesh / ingress).
- Prometheus and Grafana cover monitoring; Nginx is the web proxy.
- All core infrastructure components are open-source; GitHub source control uses the free plan.

## Terminology introduced

- **Celery broker / result backend** — Redis fulfils both roles in this stack: it queues tasks for Celery workers and stores task results.
- **Istio** — used here as both ingress controller and service mesh within the Kubernetes cluster.

## Cross-references

- G2P Bridge (the service this stack belongs to)
- Keycloak (shared identity infrastructure across OpenG2P)
- PostgreSQL (shared database platform)
- Kubernetes / Helm / Rancher (shared deployment platform)

## Notes for synthesis

- No version pins are given for most components (only Ubuntu 22.04 and Python 3.12 are versioned); synthesis passes should not assert specific versions for unlisted components.
- Grafana's AGPL 3.0 license is the only copyleft dependency — worth noting if licence audits are relevant.
- The stack page does not describe which Celery tasks exist or their purpose; that detail must come from code-level sources.
