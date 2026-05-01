---
title: "Social Registry: Performance and Scale"
type: source
slug: source-gitbook-performance-and-scale
sources: [gitbook/products/registry/registry/social-registry/features/performance-and-scale.md]
related: []
tags: [social-registry, performance, scalability, postgresql, opensearch, kafka, celery]
created: 2026-05-01
updated: 2026-05-01
confidence: high
---

## Origin

GitBook documentation page at `gitbook/products/registry/registry/social-registry/features/performance-and-scale.md`, part of the Social Registry features section.

## Summary

The Social Registry is architected to handle millions of records at scale. It uses PostgreSQL with optimised indexing as its primary data store, complemented by a synchronised OpenSearch index for high-speed search. Record changes are streamed from PostgreSQL Write-Ahead Logs (WAL) into OpenSearch via Kafka through the OpenG2P reporting framework. Background processing — including unique ID generation, PMT score calculation, and deduplication — is offloaded to Celery workers that run independently of the Odoo platform and scale horizontally via Kubernetes pod scaling.

## Key claims

- PostgreSQL with optimised indexing strategies is the primary store and is designed for high-speed data processing without degradation at millions of records.
- A Celery-based asynchronous background processing framework operates independently of the Odoo platform.
- Background jobs scale horizontally via Kubernetes pod scaling.
- Critical background tasks include: unique ID generation, PMT score calculation, and deduplication.
- An OpenSearch instance is kept in sync with PostgreSQL records to provide enhanced search performance.
- Data is streamed from PostgreSQL WAL to OpenSearch via Kafka, using the OpenG2P reporting framework.
- The WAL-to-Kafka-to-OpenSearch pipeline enables real-time data consistency and faster search than querying PostgreSQL directly.

## Terminology introduced

- **PMT score calculation** — Proxy Means Test scoring computed as a background task within the Social Registry.
- **WAL (Write-Ahead Log)** — PostgreSQL mechanism used here as a change-data-capture source to stream updates into OpenSearch via Kafka.
- **OpenG2P reporting framework** — the framework that manages the Kafka-based streaming pipeline from PostgreSQL to OpenSearch.

## Cross-references

- Social Registry (OpenG2P module)
- OpenSearch (external search engine integrated with the registry)
- PostgreSQL (primary database)
- Kafka (message streaming layer)
- Celery (background job framework)
- Kubernetes (container orchestration used for worker scaling)
- Odoo (platform the registry runs on; Celery workers are deliberately decoupled from it)
- OpenG2P reporting framework

## Notes for synthesis

- The source references a separate "Performance Testing" page in the Developer Zone but does not reproduce any benchmark numbers; the entity page for Social Registry should not claim specific throughput figures from this source.
- The decoupling of Celery from Odoo is stated but the mechanism is not described; entity synthesis may need a repo-level source to clarify how this separation is implemented.
- No mention of caching layers (Redis, Memcached) despite Celery commonly requiring a broker; the broker technology is not identified here.
