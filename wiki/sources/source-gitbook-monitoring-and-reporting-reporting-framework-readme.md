---
title: Reporting Framework README
type: source
slug: source-gitbook-monitoring-and-reporting-reporting-framework-readme
sources:
  - gitbook/monitoring-and-reporting/reporting-framework/README.md
related:
  - concept-monitoring-reporting
tags:
  - monitoring
  - reporting
  - opensearch
  - kafka
  - debezium
  - postgres
  - keycloak
  - data-pipeline
created: 2026-05-07T00:00:00.000Z
updated: 2026-05-07T00:00:00.000Z
confidence: high
source_hash: 35b51751bd8a4668cd53328f43d7fde9d25c72403d17c4c434ddfd85983c5f32
source_urls:
  - 'https://docs.openg2p.org/latest/monitoring-and-reporting/reporting-framework'
---
## Origin

GitBook page at `gitbook/monitoring-and-reporting/reporting-framework/README.md` — the top-level overview of the OpenG2P Reporting Framework.

## Summary

The Reporting Framework is a data pipeline and visualisation infrastructure built from open-source components that makes database data available in searchable indexes for real-time monitoring and reporting. It captures database change events via Postgres WAL, streams them through Debezium into Kafka topics, and pushes the data into OpenSearch indexes via a connector. OpenSearch Dashboards provide the visualisation layer. Access to dashboards is controlled via Keycloak authentication and authorisation. PII data is recommended (but not enforced) to be excluded from the search indexes to protect privacy.

## Key claims

- Postgres WAL events are read by Debezium and pushed to Kafka topics; a connector then writes them into OpenSearch indexes.
- OpenSearch indexes enable real-time slicing and dicing of data without placing query load on the primary database.
- Dashboard access is authenticated and authorised via Keycloak, with single sign-on support.
- PII data exclusion from search indexes is a strongly recommended practice but is not technically enforced by the framework.
- The framework is installed per-module (e.g., SR, PBMS) via Helm charts, and the OpenSearch Dashboard URL is provided at installation time.
- A post-installation health check involves confirming that the count of indexed records in OpenSearch matches the row count in the source database.
- Users must be assigned specific Keycloak roles before they can access dashboards.
- Connector creation and dashboard creation are separate guided activities (with dedicated user guides referenced).

## Terminology introduced

- **Reporting Framework** — OpenG2P's open-source data pipeline and visualisation infrastructure for near-real-time reporting on database data.
- **Debezium** — change-data-capture tool that reads Postgres WAL events and publishes them to Kafka.
- **OpenSearch** — the search and analytics engine that stores indexed data and powers dashboards.
- **OpenSearch Dashboards** — the visualisation layer for creating reports and dashboards over OpenSearch indexes.
- **Kafka Topics** — the message bus intermediary between Debezium and the OpenSearch connector.
- **Connector** — the component that bridges Kafka topics to OpenSearch indexes.
- **Postgres WAL** — Write-Ahead Log; the source of database change events captured by Debezium.

## Cross-references

- Social Registry (SR) — mentioned as a module whose Helm chart provides a Reporting Framework dashboard URL.
- PBMS — mentioned as a module whose Helm chart provides a Reporting Framework dashboard URL.
- Keycloak — used for authentication, authorisation, and SSO access to OpenSearch Dashboards.
- Installation and Troubleshooting user guide — referenced for Helm chart installation steps and Keycloak role assignment.
- Connector Creation Guide — referenced for setting up the Kafka-to-OpenSearch connector.
- Dashboards Creation Guide — referenced for creating OpenSearch visualisation dashboards.

## Notes for synthesis

- The source does not specify which Kafka distribution is used (Apache Kafka, Confluent, Redpanda, etc.).
- PII exclusion is described as a "highly recommended practice" but explicitly not enforced — synthesis should flag this as a configuration risk when documenting privacy posture.
- The post-installation record-count check is noted as a guide "TBD," indicating documentation was incomplete at capture time.
- No versioning or compatibility information is given for any of the pipeline components (Debezium, Kafka, OpenSearch).
