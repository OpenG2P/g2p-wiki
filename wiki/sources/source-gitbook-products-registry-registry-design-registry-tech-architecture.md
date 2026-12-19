---
title: Registry Build Design (Tech Architecture)
type: source
slug: source-gitbook-products-registry-registry-design-registry-tech-architecture
sources:
  - gitbook/products/registry/registry/design/registry-tech-architecture.md
related: []
tags:
  - registry
  - tech-stack
  - architecture
  - deployment
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 38cb88b94124de6c1e5daed7820859d9d9eecfb5933153ad4d511b513396ac55
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/design/registry-tech-architecture
---
## Origin

GitBook page at `products/registry/registry/design/registry-tech-architecture.md` in the OpenG2P documentation repository, titled "Build design".

## Summary

This page documents the technology stack used by OpenG2P Registry. It lists approximately 20 technologies covering the full application lifecycle: Python 3.11 and FastAPI for the backend REST API, Celery with Redis for async task processing, PostgreSQL for the database, Keycloak for identity and OIDC, Next.js 16 / React 19 for the Staff Portal UI, and MinIO for object storage. The deployment layer relies on Docker, Helm, Kubernetes, Rancher, and Istio, with Prometheus and Grafana for monitoring. Apache Superset is listed for reporting.

## Key claims

- OpenG2P Registry is built on Python 3.11 with FastAPI as the REST framework.
- Celery is used for asynchronous task processing; Redis serves as both the Celery broker/result backend and a caching layer.
- PostgreSQL is the primary database (BSD 2-clause licence).
- Keycloak provides identity management and OIDC client support.
- The Staff Portal UI is built with Next.js 16 and React 19.
- MinIO is used for object storage covering documents, attachments, and templates (licensed AGPL 2.0).
- Apache Superset handles reporting (Apache 2.0).
- The deployment stack is Docker + Helm + Kubernetes + Rancher + Istio (ingress/service mesh).
- Prometheus and Grafana are used for monitoring.
- Nginx serves as the web proxy.
- The operating system baseline is Ubuntu Server 22.04.
- GitLab is used for source code management under the Free plan.

## Terminology introduced

- **Staff Portal** — the web-based administrative UI for Registry, built on Next.js/React.
- **Registry** — in this context refers to the OpenG2P social/beneficiary registry product.

## Cross-references

- OpenG2P Registry (the product this stack powers)
- Keycloak (identity provider, also used by other OpenG2P modules)
- Apache Superset (reporting layer, potentially shared)
- MinIO (object storage, potentially shared across OpenG2P deployments)

## Notes for synthesis

- Versions are partially specified: Python 3.11, Next.js 16, React 19, Ubuntu 22.04 are pinned; versions for FastAPI, Celery, Redis, PostgreSQL, Keycloak, MinIO, and most infra tools are left blank in the source.
- The page is primarily a table with no prose rationale for technology choices — the entity synthesis pass should not infer rationale from presence alone.
- Redis serves double duty (broker + cache); this is worth flagging in the entity page as a shared-infrastructure concern.
- MinIO's AGPL 2.0 licence may be relevant for deployment/licensing discussions.
