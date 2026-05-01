---
title: Non Functional Requirements — Registry Developer Zone
type: source
slug: >-
  source-gitbook-products-registry-registry-developer-zone-non-functional-requirements
sources:
  - >-
    gitbook/products/registry/registry/developer-zone/non-functional-requirements.md
related: []
tags:
  - registry
  - performance
  - security
  - nfr
  - gen2
  - fastapi
  - kubernetes
created: 2026-05-01T00:00:00.000Z
updated: 2026-05-01T00:00:00.000Z
confidence: high
source_hash: b5c2b6d72ee5b4dbaaa62c5e7b4c29b0f392387e6a3c4ab4e5f629535eabaef8
---
## Origin

GitBook page at `gitbook/products/registry/registry/developer-zone/non-functional-requirements.md`, describing performance and security design approach for the OpenG2P Registry platform.

## Summary

This document covers non-functional requirements for the Registry platform across two generations. Gen-1 used Odoo with PostgreSQL and was load-tested at 50 million records; Gen-2 fully removes Odoo in favour of a FastAPI microservice architecture with a React-based Staff Portal. Performance learnings from a detailed SPAR benchmark have been incorporated into Gen-2 Registry design. A third-party security audit conducted in June 2025 rated the OpenG2P platform A+ (highest rating), and those findings are also incorporated into Gen-2. Independent performance testing of Registry Gen-2 is planned for upcoming releases.

## Key claims

- Registry Gen-1 was built on Odoo + PostgreSQL and underwent a high-volume performance test with 50 million records (40 million individuals, 10 million households).
- Registry Gen-2 is fully off Odoo; it uses FastAPI microservices with a React-based Staff Portal.
- The FastAPI microservice architecture is shared across Registry Gen-2, G2P Bridge, and SPAR.
- A detailed performance benchmark was independently conducted on SPAR; learnings from that and the Gen-1 exercise are incorporated in Gen-2 design.
- The planned Gen-2 performance testing approach involves: single-POD API baseline measurements, horizontal scaling validation, DB utilisation ceilings (75% target), and Celery worker benchmarks for async jobs (deduplication, score computation, ID generation).
- Registry Gen-2 (and all OpenG2P products) is deployed on a Kubernetes cluster following the OpenG2P deployment model.
- A third-party security audit in June 2025 certified the OpenG2P platform at A+ (highest rating), covering both applications and deployment architecture.
- All security audit findings have been incorporated into Registry Gen-2 design and architecture.
- Another security audit is planned for upcoming releases.

## Terminology introduced

- **Gen-1 Registry** — original Registry implementation built on Odoo + PostgreSQL.
- **Gen-2 Registry** — current generation, built on FastAPI microservices + React Staff Portal, with no Odoo dependency.
- **API POD** — a Kubernetes pod running a Registry microservice; scaling and concurrency tests are described per API POD.
- **Celery POD** — a Kubernetes pod running Celery workers for asynchronous background jobs within Registry.
- **95th / 99th percentile response times** — the latency metrics used to evaluate API performance under throttle.

## Cross-references

- Social Registry (Gen-1 and Gen-2)
- SPAR — shares FastAPI architecture; independent performance benchmark referenced
- G2P Bridge — shares FastAPI architecture
- OpenG2P deployment model (Kubernetes cluster design)
- OpenG2P security audit (June 2025, A+ rating, published at openg2p.org)

## Notes for synthesis

- The Gen-2 performance testing described is *planned*, not completed — synthesis passes should not claim it has been executed.
- The SPAR performance benchmark is described as a proxy/learning input for Registry Gen-2, not a direct Registry result.
- The security audit date (June 2025) is in the future relative to the document's apparent writing context but past relative to today (2026-05-01); treat it as a completed event.
- The linked archive path for Gen-1 performance results (`../_archive/social-registry/developer-zone/performance-and-scale-1.md`) is under `_Archive` and should be excluded from ingestion per MANIFEST rules; its findings are referenced but not directly accessible.
