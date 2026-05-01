---
title: Ingestion Pipeline (Registry Feature)
type: source
slug: source-gitbook-products-registry-registry-features-ingestion-pipeline
sources:
  - gitbook/products/registry/registry/features/ingestion-pipeline.md
related: []
tags:
  - registry
  - ingestion
  - pipeline
  - interoperability
  - celery
  - change-requests
created: 2026-05-01T00:00:00.000Z
updated: 2026-05-01T00:00:00.000Z
confidence: high
source_hash: ce8eb872fd82ae9ad40993837ec392589d716577d8590a42907f7d7dd1f4ca30
---
## Origin

GitBook documentation page at `gitbook/products/registry/registry/features/ingestion-pipeline.md`, describing the asynchronous ingestion pipeline feature of the Base Registry.

## Summary

The Base Registry provides a fully asynchronous ingestion pipeline for receiving data from external partner systems. Incoming messages are validated for signature authenticity, stored as raw events without transformation, and then processed in stages using Celery workers. The pipeline separates raw persistence, semantic interpretation, and registry update operations so each stage runs independently and at scale. It supports multiple interoperability standards (SPDci, UNDP DCI, national registry formats) by classifying raw payloads via metadata patterns and extracting semantic meaning with JSONPaths. Final payloads are transformed using Jinja templates and applied to the registry as Change Requests, subject to the same verification and approval rules as all other change requests.

## Key claims

- The ingestion pipeline is fully asynchronous; raw events are stored without transformation before any processing occurs.
- Incoming messages are validated for signature authenticity before being persisted.
- Celery workers handle staged processing: raw persistence, semantic interpretation, and registry update operations are independent stages.
- The registry can subscribe to events from partner registries and departments via subscription APIs defined by those partner registries.
- The ingestion layer supports multiple interoperability standards including SPDci, UNDP DCI models, and national registry formats.
- Payload classification uses metadata patterns; semantic meaning is extracted by applying JSONPaths.
- If an incoming payload contains only reference identifiers, the pipeline can fetch the full record from the partner system via search APIs defined in the relevant interoperability standard.
- Ingested payloads are transformed using Jinja templates before being applied to the registry.
- Transformed payloads are applied as Change Requests, which follow the same verification and approval rules defined in the registry.

## Terminology introduced

- **Ingestion pipeline** — the asynchronous, multi-stage mechanism by which the Base Registry receives and processes data from external partner systems.
- **Raw events** — incoming messages stored as-is (without transformation) at the first persistence stage.
- **SPDci** — an interoperability standard whose payload format is natively supported by the ingestion layer.
- **UNDP DCI models** — UNDP's Data and Credential Interchange models, another supported interoperability standard.
- **Change Requests** — the internal representation used to apply ingested, transformed data to the registry; subject to registry verification and approval rules.
- **JSONPaths** — used to extract domain-specific semantic meaning from classified raw payloads.
- **Jinja templates** — used to transform classified and semantically-interpreted payloads before they become Change Requests.

## Cross-references

- Base Registry (the module this pipeline belongs to)
- Celery (the task queue used for staged processing)
- Change Management and Approval Workflow (the verification/approval rules that Change Requests follow)
- SPDci interoperability standard
- UNDP DCI interoperability models
- Partner registries / subscription APIs

## Notes for synthesis

- The document is section 5.1, suggesting a larger feature-list document structure; other sections (5.2, etc.) may exist covering additional features not captured here.
- "Subscription APIs defined by partner registries" is mentioned but not elaborated — the exact API standard or protocol is unspecified.
- The phrase "national registry formats" is used without naming any specific national registry; synthesis should treat this as an open-ended extensibility claim rather than a list of named formats.
