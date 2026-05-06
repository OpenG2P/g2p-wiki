---
title: 'Registry Features: Ingestion Pipeline'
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
  - async
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: ce8eb872fd82ae9ad40993837ec392589d716577d8590a42907f7d7dd1f4ca30
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/features/ingestion-pipeline
---
## Origin

GitBook page at `gitbook/products/registry/registry/features/ingestion-pipeline.md`, part of the OpenG2P Base Registry product documentation.

## Summary

The Base Registry supports a fully asynchronous ingestion pipeline for receiving data from external partner systems. Incoming messages are validated for signature authenticity, stored as raw events without transformation, and then processed in stages via Celery workers. The pipeline supports multiple interoperability standards (SPDci, UNDP DCI, national registry formats) by classifying raw payloads using metadata patterns and extracting semantic meaning through JSONPaths. If a payload contains only reference identifiers, the pipeline can fetch the full record from the partner system via its search APIs. Transformed payloads are applied as Change Requests, subject to the same verification and approval rules as any other registry change.

## Key claims

- The ingestion pipeline is fully asynchronous and uses Celery workers for staged processing.
- Incoming messages are validated for signature authenticity before any processing.
- Raw events are stored without transformation; semantic interpretation is a separate stage.
- The pipeline separates raw persistence, semantic interpretation, and registry update operations so each can run independently and at scale.
- Supported interoperability standards include SPDci, UNDP's DCI models, and national registry formats.
- Payload classification uses metadata patterns; semantic meaning is extracted via JSONPaths.
- When a payload contains only reference identifiers, the pipeline automatically fetches the full record from the partner system using search APIs defined within the interoperability standard.
- Fetched/transformed payloads are converted via Jinja templates and then applied as Change Requests.
- Change Requests from ingestion follow the same verification and approval rules as all other Change Requests in the registry.
- The registry can subscribe to events from other departments and registries through partner registry subscription APIs.

## Terminology introduced

- **Ingestion pipeline** — the asynchronous multi-stage process by which the Base Registry receives and applies data from external partner systems.
- **Change Request** — the unit of work applied to the registry after ingestion; subject to registry-wide verification and approval rules.
- **SPDci** — an interoperability standard whose payload format the ingestion layer can interpret.
- **DCI (UNDP)** — UNDP's Data and Credential Interoperability model, another supported payload format.
- **JSONPath** — the mechanism used to extract domain-specific semantic meaning from classified raw payloads.
- **Jinja templates** — used to transform classified and optionally enriched payloads before they are submitted as Change Requests.

## Cross-references

- Base Registry (OpenG2P registry product)
- Celery (task queue used for async worker stages)
- Partner registries / external departments (event sources via subscription APIs)
- SPDci interoperability standard
- UNDP DCI interoperability model
- Change Management / Change Request workflow (approval and verification rules)

## Notes for synthesis

- The document is short and high-level; it does not describe the internal queue topology, error-handling behaviour, retry semantics, or dead-letter strategy for the Celery pipeline.
- It does not specify which signature scheme is used for authenticity validation.
- The relationship between the ingestion pipeline and the audit trail / change-management feature is implied (Change Requests share the same rules) but not detailed here — cross-reference with the change-management source page.
- "Subscription APIs defined by partner registries" is mentioned but no protocol or standard for those subscription APIs is named.
