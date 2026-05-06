---
title: 'Registry Developer Zone: Non-Functional Requirements'
type: source
slug: >-
  source-gitbook-products-registry-registry-developer-zone-non-functional-requirements
sources:
  - >-
    gitbook/products/registry/registry/developer-zone/non-functional-requirements.md
related:
  - concept-openg2p-deployment
  - entity-farmer-registry
tags:
  - registry
  - performance
  - security
  - non-functional-requirements
  - gen2
  - fastapi
  - kubernetes
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: b5c2b6d72ee5b4dbaaa62c5e7b4c29b0f392387e6a3c4ab4e5f629535eabaef8
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/developer-zone/non-functional-requirements
---
## Origin

GitBook page at `gitbook/products/registry/registry/developer-zone/non-functional-requirements.md`, part of the Registry developer zone documentation covering performance and security design.

## Summary

This source describes the non-functional requirements (performance and security) for the OpenG2P Registry platform across Gen-1 and Gen-2. Gen-1 used Odoo with PostgreSQL and was benchmarked at 50 million records; Gen-2 has fully migrated to a FastAPI microservice architecture with a React-based Staff Portal. Learnings from performance benchmarks on SPAR and Gen-1 Registry have been incorporated into Gen-2 design. A structured performance testing methodology is planned for Registry Gen-2, covering API pod scaling and asynchronous Celery worker throughput. On the security side, a third-party audit in June 2025 awarded the OpenG2P platform an A+ rating, and all findings have been incorporated into Registry Gen-2.

## Key claims

- Gen-1 Registry was built on Odoo + PostgreSQL; a performance test with 50 million records (40 million individuals, 10 million households) was conducted and findings documented.
- Gen-2 Registry has completely removed the Odoo dependency and uses FastAPI microservices with a React-based Staff Portal UI.
- The FastAPI microservice architecture used in Registry Gen-2 is also adopted by G2P Bridge and SPAR.
- A detailed SPAR performance benchmark has already been completed and its results are published.
- Planned Registry Gen-2 performance testing methodology: deploy with a domain extension (e.g., Farmer Registry), load high-volume data, test single-pod baseline, then measure concurrency and DB utilisation as API pods scale.
- For async workloads, Celery worker pods will be benchmarked with tasks including deduplication, score computation, and ID generation.
- The target for API pod scaling is achieving 75% PostgreSQL resource utilisation as the ceiling.
- A third-party security audit conducted in June 2025 certified the OpenG2P platform at A+ (highest rating), covering both application and deployment architecture.
- All security audit learnings have been incorporated into Registry Gen-2 design and architecture.
- A repeat security audit is planned for upcoming releases.

## Terminology introduced

- **Gen-1 Registry** — the earlier generation of Registry built on Odoo + PostgreSQL.
- **Gen-2 Registry** — the current generation, fully off Odoo, using FastAPI microservices and React Staff Portal.
- **API POD** — a Kubernetes pod running a Registry microservice; scaling these is the primary mechanism for handling increased API concurrency.
- **Celery POD** — a Kubernetes pod running asynchronous background job workers (deduplication, score computation, ID generation).
- **Domain Extension** — a Registry deployment configured for a specific domain, e.g., Farmer Registry, used as the target environment for performance testing.

## Cross-references

- SPAR (performance benchmarks already conducted and referenced)
- G2P Bridge (shares the FastAPI microservice architecture)
- Farmer Registry (cited as an example domain extension for performance test deployments)
- OpenG2P deployment model / Kubernetes cluster architecture (infrastructure scaling basis)
- OpenG2P platform security audit (June 2025, A+ rating, published at openg2p.org)

## Notes for synthesis

- The planned Registry Gen-2 performance testing has not yet been conducted as of this document — the methodology is described as future work ("will be independently conducted in the upcoming releases"). Any entity page should not assert that Gen-2 performance numbers exist.
- The security audit link points to `https://www.openg2p.org/post/openg2p-achieves-highest-security-rating` — the audit date is stated as June 2025, which is after the document's own context; synthesis passes should treat this as a near-future commitment relative to the document's writing date, now confirmed as completed.
- Gen-1 performance findings are archived (`_archive/social-registry/developer-zone/performance-and-scale-1.md`) and should not be treated as current Registry benchmarks.
