---
title: Kafka Connect Transform Reference (OpenG2P Reporting)
type: source
slug: >-
  source-gitbook-monitoring-and-reporting-reporting-framework-kafka-connect-transform-reference
sources:
  - >-
    gitbook/monitoring-and-reporting/reporting-framework/kafka-connect-transform-reference.md
related: []
tags:
  - kafka
  - kafka-connect
  - smt
  - opensearch
  - reporting
  - etl
created: 2026-05-07T00:00:00.000Z
updated: 2026-05-07T00:00:00.000Z
confidence: high
source_hash: 4edec95f0e0bb55730c9ac5dcc4a481e4eeb34fcbe2f62a0f04a6f23d8e21e8c
source_urls:
  - >-
    https://docs.openg2p.org/latest/monitoring-and-reporting/reporting-framework/kafka-connect-transform-reference
---
## Origin

GitBook page at `gitbook/monitoring-and-reporting/reporting-framework/kafka-connect-transform-reference.md`, part of the OpenG2P reporting framework documentation.

## Summary

This document is the configuration reference for seven custom Kafka Single Message Transforms (SMTs) developed by OpenG2P under the package `org.openg2p.reporting.kafka.connect`, used with OpenSearch Sink Connectors. Each SMT has Key and Value variants and is configured inline on the connector. The transforms cover enrichment from external Elasticsearch/OpenSearch indexes (`DynamicNewField`), back-writing enriched data into external documents (`DynamicNewFieldInsertBack`), arbitrary record reshaping via jq expressions (`ApplyJq`), JSON string deserialisation (`StringToJson`), timestamp normalisation (`TimestampConverterAdv`, `TimestampSelector`), and deduplication triggering (`TriggerDeduplication`). Source code lives in the `openg2p-reporting` GitHub repository under `opensearch-kafka-connector`.

## Key claims

- OpenG2P ships seven custom Kafka Connect SMTs, all under package `org.openg2p.reporting.kafka.connect`.
- Every SMT has two class variants: `$Key` (applied to the record key) and `$Value` (applied to the record value).
- `DynamicNewField` performs external Elasticsearch/OpenSearch lookups to populate new fields on the current record; currently only `es` query type is supported.
- `DynamicNewFieldInsertBack` uses jq expressions (`id.expr`, `condition`, `value`) to conditionally update a field in an external OpenSearch document rather than the current record.
- `ApplyJq` replaces the entire current record with the output of an arbitrary jq expression; errors can be configured to `halt` or `ignore`.
- `StringToJson` converts a JSON string stored in a named field into a parsed JSON object; only works in schemaless mode (`value.converter.schemas.enable=false`).
- `TimestampConverterAdv` converts epoch timestamps (milliseconds, microseconds, or days-since-epoch) to formatted strings; the three input types support PostgreSQL Datetime and Date field representations.
- `TimestampSelector` creates a new field (default `@ts_generated`) by selecting the first non-null value from an ordered list of timestamp fields.
- `TriggerDeduplication` calls an external deduplicator service when configured fields change; includes a configurable delay (`wait.before.exec.secs`, default 10s) to allow records to be indexed before deduplication runs.
- The canonical source is `https://github.com/OpenG2P/openg2p-reporting/tree/develop/opensearch-kafka-connector`.

## Terminology introduced

- **SMT (Single Message Transform)** — Kafka Connect mechanism for per-record transformations applied in the connector pipeline.
- **DynamicNewField** — OpenG2P SMT for enriching a record with fields fetched from an external ES/OpenSearch index.
- **DynamicNewFieldInsertBack** — OpenG2P SMT for writing computed data back into a separate OpenSearch document.
- **ApplyJq** — OpenG2P SMT for full record transformation using a jq expression.
- **StringToJson** — OpenG2P SMT for parsing a JSON string field into a structured JSON field.
- **TimestampConverterAdv** — OpenG2P SMT for normalising epoch timestamps to string format; supports millisecond, microsecond, and days-since-epoch inputs.
- **TimestampSelector** — OpenG2P SMT for generating a canonical timestamp field from an ordered list of candidate fields.
- **TriggerDeduplication** — OpenG2P SMT for triggering an external deduplication service on field changes.
- **schemaless mode** — Kafka Connect configuration (`value.converter.schemas.enable=false`) required by StringToJson.

## Cross-references

- OpenG2P Reporting (openg2p-reporting repository, opensearch-kafka-connector module)
- OpenSearch Sink Connector
- Apache Kafka Connect built-in SMTs
- Debezium Kafka Connect Transformations
- Elasticsearch / OpenSearch (external dependency for DynamicNewField and DynamicNewFieldInsertBack)
- Deduplicator service (external dependency for TriggerDeduplication)

## Notes for synthesis

- The deduplicator service referenced by `TriggerDeduplication` is not documented in this source; its API contract and deployment are unspecified here.
- `DynamicNewField` only supports `es` query type — the design implies future query types may be added but none exist yet.
- `StringToJson` is explicitly limited to schemaless mode; this is a notable constraint for connectors using schema registries.
- The jq dependency is pervasive across multiple SMTs (`ApplyJq`, `DynamicNewFieldInsertBack`, `TriggerDeduplication`); this is an undocumented runtime dependency worth surfacing in the entity page for the reporting framework.
