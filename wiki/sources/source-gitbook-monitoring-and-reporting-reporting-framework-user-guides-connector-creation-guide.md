---
title: Connector Creation Guide — Reporting Framework User Guide
type: source
slug: >-
  source-gitbook-monitoring-and-reporting-reporting-framework-user-guides-connector-creation-guide
sources:
  - >-
    gitbook/monitoring-and-reporting/reporting-framework/user-guides/connector-creation-guide.md
related: []
tags:
  - reporting
  - opensearch
  - debezium
  - kafka-connect
  - connectors
  - cdc
  - dashboards
created: 2026-05-07T00:00:00.000Z
updated: 2026-05-07T00:00:00.000Z
confidence: high
source_hash: 00ff5cd99efe4bfb7083842b77cd7fe6833ca05e93b468b6877290a4c1df4d6f
source_urls:
  - >-
    https://docs.openg2p.org/latest/monitoring-and-reporting/reporting-framework/user-guides/connector-creation-guide
---
## Origin

GitBook page at `gitbook/monitoring-and-reporting/reporting-framework/user-guides/connector-creation-guide.md`, part of the OpenG2P Reporting Framework user guides.

## Summary

This guide describes the developer workflow for creating the Debezium and OpenSearch Kafka Connect connectors that form the CDC pipeline feeding data from PostgreSQL databases into OpenSearch for dashboard reporting. The pipeline is: PostgreSQL → Debezium connector (CDC source) → Kafka topic → OpenSearch connector (Kafka sink) → OpenSearch index → Dashboard. A single Debezium connector covers all required tables from one database; one OpenSearch connector is created per table. OpenG2P ships a set of custom Kafka Connect Single Message Transforms (SMTs) — including `ApplyJq`, `TimestampConverterAdv`, `TimestampSelector`, `DynamicNewField`, `DynamicNewFieldInsertBack`, and `RenameTopic` — that handle timestamp normalisation, cross-index joins, Jq-based field reshaping, PII exclusion, and index renaming before records land in OpenSearch. Connector configuration files are stored in a Git repository under three folders (`debezium-connectors`, `opensearch-connectors`, `opensearch-dashboards`) and deployed via an installation script that resolves `$`-prefixed environment variables at install time.

## Key claims

- One Debezium connector per database (not per table); the `table.include.list` field (accepts regex) controls which tables are streamed.
- The Debezium connector uses `io.debezium.connector.postgresql.PostgresConnector` with `pgoutput` plugin; slots and publications are named using `DB_PREFIX_INDEX` and `DB_NAME` environment variables.
- OpenSearch connectors use `io.aiven.kafka.connect.opensearch.OpensearchSinkConnector`; the default write method is `upsert`, keyed by record `id`.
- Every connector JSON uses `$VAR` placeholders resolved as environment variables during installation; literal dollar signs must be written as `${dollar}`.
- Custom SMTs are namespaced under `org.openg2p.reporting.kafka.connect.transforms.*`.
- `ApplyJq` applies a Jq expression to reshape or filter the entire record before indexing.
- `TimestampConverterAdv` converts individual datetime fields; `TimestampSelector` picks a canonical timestamp from an ordered list of fields and emits it as `@timestamp_gen` for use as the OpenSearch index-pattern timestamp.
- `DynamicNewField` performs a cross-index lookup (fetching fields from an already-indexed OpenSearch index) to enrich records at sink time — effectively a runtime join from a related table's index.
- `DynamicNewFieldInsertBack` pushes fields from one connector's data into a different OpenSearch index.
- PII or unnecessary fields should be excluded using `ApplyJq` with `del(...)` rather than `column.exclude.list`, because `column.exclude.list` operates at the Kafka topic level and prevents downstream connectors from accessing those fields.
- A record-history pattern is supported: a second OpenSearch connector on the same Kafka topic with `key.ignore: true` and no `upsert` writes a `_history` index alongside the primary index.
- The reference implementation lives at `github.com/OpenG2P/openg2p-reporting` under `scripts/social-registry` and `scripts/pbms`.

## Terminology introduced

- **Debezium connector** — Kafka Connect source connector that streams PostgreSQL WAL changes (CDC) into Kafka topics.
- **OpenSearch connector** — Kafka Connect sink connector (Aiven) that writes Kafka topic records into OpenSearch indices.
- **SMT (Single Message Transform)** — Kafka Connect transformation applied per-record between source and sink.
- **`ApplyJq`** — OpenG2P custom SMT that applies a Jq expression to reshape a record.
- **`TimestampConverterAdv`** — OpenG2P custom SMT for converting datetime fields (supports `micro_sec` input type).
- **`TimestampSelector`** — OpenG2P custom SMT that selects a canonical timestamp from ordered candidates and writes it to `@timestamp_gen`.
- **`DynamicNewField`** — OpenG2P custom SMT that performs a live cross-index lookup in OpenSearch to enrich records with fields from a related index.
- **`DynamicNewFieldInsertBack`** — OpenG2P custom SMT that writes fields from one connector's stream back into a different OpenSearch index.
- **`RenameTopic`** — OpenG2P custom SMT that overrides the destination index name.
- **`DB_PREFIX_INDEX`** — environment variable used as a namespace prefix for Kafka topic names and OpenSearch index names.
- **`@timestamp_gen`** — synthetic timestamp field produced by `TimestampSelector`, used as the index-pattern timestamp in OpenSearch dashboards.

## Cross-references

- OpenG2P Reporting Framework (the broader system this guide is part of)
- OpenSearch (target search and analytics store)
- Apache Kafka and Kafka Connect (transport and connector framework)
- Debezium (CDC source connector framework)
- Aiven OpenSearch Sink Connector
- Social Registry (example dataset used in reference implementation)
- PBMS / Program management (second reference implementation)
- OpenSearch Dashboard Creation Guide (next step after connector creation)
- Reporting Kafka Connect Transform Reference (sibling page listing all available SMTs)
- Installation and Troubleshooting guide (prerequisite for deploying connectors)

## Notes for synthesis

- The `DynamicNewField` join pattern implies that cross-table enrichment happens at sink time inside Kafka Connect, not via SQL joins or application logic — this is an important architectural choice worth surfacing in an entity page on the reporting framework.
- The PII exclusion guidance (prefer `ApplyJq del(...)` over `column.exclude.list`) encodes a multi-tenancy constraint: multiple downstream connectors may share the same Kafka topic, so field exclusion must be per-sink rather than per-topic.
- The record-history pattern (dual connectors on one topic, one upsert + one append) is a lightweight audit-log mechanism with no dedicated store — worth noting in a concept page on data lineage or audit trails.
- No versioning or schema-registry configuration is mentioned; schema evolution implications are not addressed.
