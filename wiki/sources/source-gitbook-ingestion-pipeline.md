---
title: "Ingestion Pipeline — Base Registry"
type: source
slug: source-gitbook-ingestion-pipeline
sources: [gitbook/products/registry/registry/features/ingestion-pipeline.md]
related: []
tags: [registry, ingestion, pipeline, interoperability, celery, async]
created: 2026-05-01
updated: 2026-05-01
confidence: medium
---

## Origin

GitBook documentation page at `gitbook/products/registry/registry/features/ingestion-pipeline.md`, describing the asynchronous ingestion pipeline feature of the OpenG2P Base Registry.

## Summary

The Base Registry supports asynchronous ingestion of data from external systems via a multi-stage pipeline. Incoming messages from partner systems are validated for signature authenticity, persisted as raw events without transformation, and then processed by Celery workers in sequential stages that separate raw persistence, semantic interpretation, and registry update operations. The pipeline handles payloads conforming to multiple interoperability standards (SPDci, UNDP DCI, national registry formats), extracting semantic meaning via JSONPaths and transforming payloads using Jinja templates before applying them as Change Requests subject to the registry's normal verification and approval rules. When incoming payloads contain only reference identifiers, the pipeline can fetch full records from partner systems via their search APIs.

## Key claims

- The ingestion pipeline is fully asynchronous and uses Celery workers for processing.
- Incoming messages are validated for signature authenticity before any processing.
- Raw events are stored without transformation as the first persistence step, decoupling storage from interpretation.
- The pipeline supports multiple interoperability standards including SPDci, UNDP's DCI models, and national registry formats.
- Payload classification is done using metadata patterns; semantic meaning is extracted by applying JSONPaths.
- If an incoming payload contains only reference identifiers, the pipeline automatically fetches the full record from the partner system via the interoperability standard's search APIs.
- Payloads are transformed using Jinja templates before being applied as Change Requests.
- Ingested data enters the registry as Change Requests and follows the same verification and approval rules as manually created Change Requests.
- The registry can subscribe to events from partner registries and other departments via subscription APIs defined by those partner registries.

## Terminology introduced

- **Ingestion pipeline** — the multi-stage async pathway for receiving and processing registry-related events from external systems.
- **Raw events** — unprocessed, untransformed incoming payloads stored as-is at the first pipeline stage.
- **Change Request** — the internal registry unit of record mutation; ingested data is ultimately applied as a Change Request.
- **SPDci** — an interoperability standard for social protection data that the registry ingestion layer can interpret.
- **UNDP DCI** — UNDP's Data and Credential Interoperability model, another supported payload standard.
- **JSONPath** — used to extract domain-specific semantic meaning from classified raw payloads.
- **Jinja templates** — used to transform interpreted payloads into the Change Request format.

## Cross-references

- Base Registry (the module this pipeline belongs to)
- Celery (async task worker framework used for pipeline stage execution)
- Partner registries / external systems (sources of ingested events)
- Change Request verification and approval workflow within the Base Registry
- SPDci interoperability standard
- UNDP DCI interoperability standard

## Notes for synthesis

- The source is a feature overview section (numbered 5.1), implying it is part of a larger features document; adjacent sections (other pipeline stages, other features) may provide complementary detail not present here.
- The document does not specify how signature validation is performed (key management, algorithm), which is a notable gap for security-oriented synthesis.
- The Jinja template configuration mechanism (where templates are stored, how they are managed) is not described; entity pages for the registry should flag this as an open question.
- "Subscription APIs defined by partner registries" implies an outbound subscription/webhook mechanism, but no protocol or API contract is specified.
- The claim that Change Requests from ingestion follow "the same verification and approval rules" ties ingest behaviour tightly to the Change Request workflow; any synthesis of the Change Request feature should cross-reference this source.
