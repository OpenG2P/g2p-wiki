---
title: "Deduplicator Service (Social Registry)"
type: source
slug: source-gitbook-deduplicator-service
sources: [gitbook/products/registry/registry/social-registry/features/deduplication/deduplicator-service.md]
related: []
tags: [deduplication, social-registry, opensearch, kafka, fastapi]
created: 2026-05-01
updated: 2026-05-01
confidence: medium
---

## Origin

GitBook page at `gitbook/products/registry/registry/social-registry/features/deduplication/deduplicator-service.md`, part of the Social Registry features documentation. The page carries a "WORK IN PROGRESS" description flag.

## Summary

The Deduplicator Service provides fuzzy-match-based duplicate detection for Social Registry records. It is a FastAPI service that interfaces exclusively with an OpenSearch backend and exposes APIs to trigger deduplication, check request status, and retrieve duplicates for a given record. Deduplication is triggered automatically via a Kafka Connect SMT whenever a record is created or updated in the database, and can also be triggered manually. The service runs OpenSearch boolean must queries with per-field fuzziness and weightage, then filters results by a configurable score threshold to determine duplicates.

## Key claims

- Deduplication is computed based on fuzzy similarity between records, with configurable fuzziness and weightage per field.
- Every DB record has exactly one corresponding OpenSearch document; the database primary key equals the OpenSearch document ID.
- Deletions in the DB are propagated to OpenSearch (the connector keeps them in sync).
- A Kafka Connect SMT fires the deduplication API on every record insertion or change, passing the fields, fuzzinesses, weightages, and threshold.
- The Deduplicator Service is FastAPI-based and holds no direct database connection; it only talks to OpenSearch.
- The service exposes three API surfaces: trigger deduplication (returns a Deduplication Request ID), retrieve duplicates for a document ID, and retrieve status of a deduplication request by request ID.
- The deduplication algorithm uses OpenSearch `match` queries wrapped in a `bool/must` compound query, then filters by a score threshold to produce the duplicate list with match scores.
- Duplicate lists stored against each entry include the last deduplication request ID.

## Terminology introduced

- **Deduplicator Service** — the FastAPI microservice responsible for fuzzy-match duplicate detection against OpenSearch.
- **OpenSearch Connector** — the Kafka Connect setup that mirrors DB records to OpenSearch and triggers deduplication on changes.
- **Deduplication Request ID** — a generated identifier returned when a deduplication job is triggered, used to poll job status.
- **Fuzziness** — per-field tolerance for inexact string matching in OpenSearch queries.
- **Weightage** — per-field numeric weight applied during the OpenSearch boolean must query to influence match scoring.
- **Threshold** — minimum match score above which a result is classified as a duplicate.
- **SMT (Single Message Transform)** — Kafka Connect transform that intercepts record change events and calls the deduplication API.

## Cross-references

- Social Registry (the registry module this deduplication feature belongs to)
- OpenSearch (the backend index store used for fuzzy matching)
- Kafka Connect (the connector framework used for DB-to-OpenSearch sync and SMT-based triggering)
- FastAPI (the Python web framework used to implement the Deduplicator Service)

## Notes for synthesis

- The page is explicitly marked "WORK IN PROGRESS," meaning the design described may be incomplete or subject to change; confidence is set to medium rather than high.
- The architecture diagram is embedded as a Miro board URL and is not readable from this source; the diagram content cannot be captured here.
- It is unclear whether the OpenSearch connector is a standard Kafka Connect JDBC connector or a custom implementation; the source does not name the connector plugin.
- The source does not describe how the deduplication results are surfaced to end users or consumed downstream (e.g., whether a human review step exists or results are acted on automatically).
- No versioning, authentication, or rate-limiting details are provided for the exposed APIs.
