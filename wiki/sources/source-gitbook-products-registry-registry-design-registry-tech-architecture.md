---
title: Registry Tech Architecture
type: source
slug: source-gitbook-products-registry-registry-design-registry-tech-architecture
sources:
  - gitbook/products/registry/registry/design/registry-tech-architecture.md
related: []
tags:
  - registry
  - architecture
  - technology-stack
  - deployment
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: 2efc2836adc9c005686f5a9d5cf77dc6b36e74c389a194148f547bee4df7731e
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/design/registry-tech-architecture
---
## Origin

GitBook page at `gitbook/products/registry/registry/design/registry-tech-architecture.md`, part of the OpenG2P Registry product documentation under the Design section.

## Summary

This page presents the technical architecture of OpenG2P Registry through a diagram (not reproducible here) and a comprehensive technology stack table. The stack is Python/FastAPI-based with Celery and Redis for async task processing, Postgres for persistence, and MinIO for object storage. The staff portal UI is built on Next.js 16 and React 19. Deployment is Kubernetes-native, managed via Helm and Rancher, with Istio providing ingress and service mesh. Keycloak handles identity and OIDC. Monitoring is covered by Prometheus and Grafana; reporting by Apache Superset.

## Key claims

- OpenG2P Registry uses **Python 3.11** and **FastAPI** for its REST API layer.
- **Celery** provides asynchronous task processing, brokered and backed by **Redis**.
- **Redis** serves triple duty: Celery broker, result backend, and caching layer.
- **Postgres** is the primary database (BSD 2-clause licence).
- **MinIO** (AGPL 2.0) is used for object storage covering documents, attachments, and templates.
- The staff portal UI is **Next.js 16** / **React 19** (MIT).
- **Keycloak** (Apache 2.0) provides identity management and OIDC clients.
- **Apache Superset** (Apache 2.0) is the reporting tool.
- Deployment targets Kubernetes, packaged with Helm, managed by Rancher, proxied by Nginx, with Istio as the ingress / service mesh layer.
- **Prometheus** and **Grafana** handle monitoring (Grafana is AGPL 3.0).
- The OS baseline is **Ubuntu Server 22.04**.
- GitLab is used for source code management on the free plan.

## Terminology introduced

- **Staff Portal** — the Next.js/React UI surface for Registry operators.
- **Celery** — the async task queue used within Registry for background processing.

## Cross-references

- OpenG2P Registry (the product this architecture belongs to)
- Keycloak (external identity provider integrated with Registry)
- MinIO (object storage dependency)
- Apache Superset (reporting dependency)
- Kubernetes / Helm / Rancher / Istio (deployment infrastructure shared across OpenG2P products)
- Prometheus / Grafana (monitoring stack)

## Notes for synthesis

- The architecture diagram (`Tech Arch - Registry.jpg`) is referenced but not available as text; any topology claims beyond what the stack table states cannot be verified from this source alone.
- No explicit version numbers are given for FastAPI, Celery, Redis, Postgres, Keycloak, MinIO, Superset, or the deployment tools — only Python (3.11) and Next.js/React (16/19) are versioned.
- The Next.js version listed as "16" is unusually high (Next.js public releases were at 14–15 as of late 2024); this may be a documentation error or a very recent version — flag for review if entity pages cite specific Next.js version constraints.
