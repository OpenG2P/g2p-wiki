---
title: Registry Build Design – Technology Architecture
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
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: high
source_hash: 2c47d9398d2eb0dee8dceea0453828401c87a9930b8d9ed4e0911068c8c698c8
source_urls:
  - >-
    https://docs.openg2p.org/products/registry/registry/design/registry-tech-architecture
---
## Origin

GitBook documentation page at `gitbook/products/registry/registry/design/registry-tech-architecture.md`, titled "Build design", within the OpenG2P Registry product documentation.

## Summary

This source describes the technology stack used by the OpenG2P Registry, presented as a build design reference. It lists the specific technologies, their purposes within the system, versions where specified, and their open-source licenses. The stack covers the full application lifecycle: OS, backend runtime, API framework, async processing, caching, database, identity, frontend, object storage, reporting, source control, containerisation, orchestration, service mesh, and monitoring.

## Key claims

- The Registry runs on Ubuntu Server 22.04.
- The backend is built with Python 3.11 and FastAPI (MIT) for REST APIs.
- Celery handles asynchronous task processing, backed by Redis as both broker and result backend/cache.
- PostgreSQL is the primary database (BSD 2-clause licence).
- Keycloak provides identity management and OIDC client support.
- The Staff Portal UI is built with Next.js (v16) and React (v19), both MIT-licensed.
- MinIO (AGPL 2.0) is used for object storage covering documents, attachments, and templates.
- Apache Superset (Apache 2.0) provides reporting functionality.
- Deployment uses Docker, Helm, Rancher, and Kubernetes.
- Istio serves as the ingress controller and service mesh.
- Prometheus and Grafana (AGPL 3.0) are used for monitoring.
- Nginx is used as a web proxy.
- GitHub is used for source code management and CI (commercial, free for public repos).

## Terminology introduced

- **Staff Portal** — the web-based UI for Registry operators, built on Next.js and React.
- **Build design** — the term used by OpenG2P to describe the technology architecture diagram and stack specification for the Registry product.

## Cross-references

- OpenG2P Registry (the product this stack belongs to)
- Keycloak (identity and OIDC)
- MinIO (object storage)
- Apache Superset (reporting)
- Kubernetes / Helm / Rancher (deployment infrastructure)
- Istio (service mesh / ingress)
- Prometheus / Grafana (monitoring)

## Notes for synthesis

- The source is a pure technology listing — it documents the stack but provides no rationale for technology choices or design decisions. Entity pages for the Registry should note this gap and set relevant rationale sections to `needs-review` unless other sources supply the reasoning.
- Next.js version is listed as 16, which appears to be a likely error (Next.js 16 does not exist as of the knowledge cutoff; v15 is current). React 19 is plausible. This should be flagged as a potential documentation error.
- No version numbers are provided for FastAPI, Celery, Redis, PostgreSQL, Keycloak, MinIO, Superset, or deployment tooling — only Ubuntu (22.04), Python (3.11), Next.js (16), and React (19) carry explicit versions.
- The architecture diagram referenced in the source (`Tech Arch - Registry (3).jpg`) is a GitBook asset and is not available as text; its content cannot be summarised here.
