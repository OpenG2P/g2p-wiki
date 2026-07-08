---
title: 'Non-Functional Requirements: Registry Gen2 Performance & Security'
type: source
slug: >-
  source-gitbook-products-registry-registry-developer-zone-non-functional-requirements
sources:
  - >-
    gitbook/products/registry/registry/developer-zone/non-functional-requirements.md
related:
  - concept-openg2p-deployment
  - entity-g2p-bridge
  - entity-openg2p-deployment
  - entity-spar
tags:
  - registry
  - performance
  - security
  - non-functional-requirements
  - gen2
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 88cfb002c02753151153d6829f09a183c5b07877afbcc842015e7ca9346d1ec4
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/developer-zone/non-functional-requirements
---
## Origin

GitBook page at `gitbook/products/registry/registry/developer-zone/non-functional-requirements.md`, part of the Registry developer zone documentation.

## Summary

This page describes the non-functional requirements approach for Registry Gen2, covering performance testing methodology and security audit outcomes. Gen-1 Registry ran on Odoo + PostgreSQL and was tested at 50 million records; Gen2 has dropped Odoo in favour of a FastAPI microservice architecture with a React-based Staff Portal. Learnings from Gen-1 performance tests and a separate SPAR performance benchmark have been incorporated into the Gen2 design. A formal Gen2 performance test has not yet been conducted but a methodology is defined, covering API pod scaling and Celery worker throughput. A third-party security audit conducted in June 2025 awarded the OpenG2P platform an A+ rating, and all findings have been incorporated into Gen2 design.

## Key claims

- Gen-1 Registry (Odoo + PostgreSQL) was performance-tested at 50 million records (40 million individuals, 10 million households).
- Gen-2 Registry has fully removed the Odoo dependency and uses FastAPI + PostgreSQL + React (Staff Portal).
- The FastAPI microservice architecture is shared across Registry Gen2, G2P Bridge, and SPAR.
- SPAR has its own published performance benchmark; its learnings were incorporated into Registry Gen2 design.
- No independent performance test has yet been run on Registry Gen2; one is planned for upcoming releases.
- The planned Gen2 performance methodology distinguishes API pod scaling (read vs. write, concurrency vs. DB utilisation) from Celery worker throughput (deduplication, score computation, ID generation).
- The target API pod scaling ceiling is defined as the number of pods that achieves ~75% PostgreSQL resource utilisation.
- The OpenG2P platform received an A+ (highest) security rating from a third-party audit in June 2025.
- The security audit covered both application security and deployment architecture.
- A repeat security audit is planned for upcoming releases.

## Terminology introduced

- **Gen-1 Registry** — the original Registry implementation built on Odoo + PostgreSQL.
- **Gen-2 Registry** — the current Registry implementation; Odoo removed, built on FastAPI microservices + React Staff Portal.
- **API POD** — a Kubernetes pod running a Registry microservice; the unit of horizontal scaling discussed in the performance methodology.
- **Celery POD** — a Kubernetes pod running Celery workers for asynchronous background jobs (deduplication, score computation, ID generation).

## Cross-references

- Registry Gen2 (the subject of this page)
- SPAR (separate performance benchmark referenced as a prior art input)
- G2P Bridge (shares the FastAPI architecture)
- OpenG2P Deployment Model (Kubernetes cluster design referenced for infrastructure scaling)
- OpenG2P Security Audit June 2025 (third-party audit, A+ rating)

## Notes for synthesis

- The Gen2 performance test is described as planned/upcoming — entity pages should not claim a completed Gen2 benchmark exists.
- The SPAR performance benchmark is cited as informing Gen2 design but the specific findings are not reproduced here; the entity synthesis pass should link to the SPAR source if available.
- The security audit URL (`https://www.openg2p.org/post/openg2p-achieves-highest-security-rating`) is an external link in the source; it is not a `raw/` path.
- The Gen-1 performance findings are in an archived path (`_archive/social-registry/developer-zone/performance-and-scale-1.md`) — treat as historical context, not current design.
