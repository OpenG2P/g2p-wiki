---
title: "Registry Non-Functional Requirements: Performance & Security"
type: source
slug: source-gitbook-non-functional-requirements
sources: [gitbook/products/registry/registry/developer-zone/non-functional-requirements.md]
related: []
tags: [registry, performance, security, nfr, gen2, fastapi, kubernetes]
created: 2026-05-01
updated: 2026-05-01
confidence: high
---

## Origin

GitBook page at `gitbook/products/registry/registry/developer-zone/non-functional-requirements.md`, describing performance and security design approach for the OpenG2P Registry.

## Summary

The document covers non-functional requirements for the OpenG2P Registry across two generations. Gen-1 used Odoo with PostgreSQL and was performance-tested at 50 million records. Gen-2 has fully migrated away from Odoo to a FastAPI microservice architecture with a React-based Staff Portal, the same architecture adopted by G2P Bridge and SPAR. A detailed performance benchmark methodology is outlined for Gen-2 covering API pod scaling and Celery worker pod throughput. A third-party security audit conducted in June 2025 rated the OpenG2P platform A+ (highest rating), and all findings have been incorporated into Registry Gen-2 design.

## Key claims

- Gen-1 Registry was built on Odoo + PostgreSQL and was performance-tested with 50 million records (40 million individuals, 10 million households).
- Gen-2 Registry is fully off Odoo, using FastAPI microservices and a React-based Staff Portal.
- The FastAPI microservice architecture is shared across Registry Gen-2, G2P Bridge, and SPAR.
- SPAR has its own published performance benchmark; learnings from both SPAR and Gen-1 exercises are incorporated into Gen-2 design.
- Gen-2 performance testing has not yet been independently conducted; it is planned for upcoming releases.
- The planned Gen-2 performance methodology covers: single-pod baseline for API concurrency, horizontal pod scaling validation, PostgreSQL utilisation targets (75%), and Celery worker throughput for async tasks (deduplication, score computation, ID generation).
- Registry Gen-2 is deployed on a Kubernetes cluster following the OpenG2P deployment model.
- A third-party security audit in June 2025 awarded the OpenG2P platform an A+ rating (highest).
- The security audit covered both application security and deployment architecture.
- A repeat security audit is planned for upcoming releases.

## Terminology introduced

- **Gen-1 Registry** — the original Registry implementation built on Odoo + PostgreSQL.
- **Gen-2 Registry** — the rewritten Registry using FastAPI microservices and React UI, with no Odoo dependency.
- **API POD** — a Kubernetes pod running a Registry microservice; the document uses pod count as the scaling unit for concurrency testing.
- **Celery POD** — a Kubernetes pod running an async background worker (Celery); used for tasks such as deduplication, score computation, and ID generation.
- **Staff Portal** — the React-based user interface for registry staff in Gen-2.

## Cross-references

- Social Registry developer zone performance-and-scale document (Gen-1 findings and recommendations)
- SPAR performance testing results
- OpenG2P deployment model (Kubernetes cluster design)
- G2P Bridge (shares the FastAPI microservice architecture)
- SPAR (shares the FastAPI microservice architecture; has its own performance benchmark)
- OpenG2P platform security audit report (published at openg2p.org)

## Notes for synthesis

- The Gen-2 performance testing is described as planned but not yet completed as of the source date; any entity page for Registry Gen-2 should reflect this gap until a results document is ingested.
- The security audit date is stated as June 2025; this is consistent with the current date (2026-05-01) but is a past event — synthesis should treat the A+ rating as current-as-of-audit, not necessarily current-as-of-today.
- The document references several linked sub-pages (performance-and-scale-1.md for Gen-1, SPAR performance testing, deployment model) that should be ingested separately to fill in the details cited here.
