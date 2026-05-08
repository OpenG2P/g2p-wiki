---
title: 'Source: Monitoring and Reporting — System Logging'
type: source
slug: source-gitbook-monitoring-and-reporting-logging
sources:
  - gitbook/monitoring-and-reporting/logging.md
related:
  - concept-monitoring-reporting
tags:
  - monitoring
  - logging
  - fluentd
  - opensearch
  - observability
created: 2026-05-07T00:00:00.000Z
updated: 2026-05-07T00:00:00.000Z
confidence: medium
source_hash: f6433de8aa99881e3d5ef0aef32b5410461310818001f6d4f63fdab68f177f8d
source_urls:
  - 'https://docs.openg2p.org/latest/monitoring-and-reporting/logging'
---
## Origin

GitBook page at `gitbook/monitoring-and-reporting/logging.md`, part of the OpenG2P Monitoring and Reporting section.

## Summary

OpenG2P collects system logs from all platform components through a pipeline built on Fluentd and OpenSearch. Application components use Python's logging module to write structured (JSON) log files, which Fluentd ships to OpenSearch for indexing. OpenSearch Dashboards provides search, filtering, and analytics over those logs, with default dashboards supplied by OpenG2P that operators can customise. Installation of the pipeline is documented under the Deployment section for Fluentd and OpenSearch.

## Key claims

- System logs are produced across all OpenG2P components and flow through a centralised logging pipeline.
- The pipeline uses Fluentd for collection and parsing, and OpenSearch for indexing and search.
- Application-side logging uses the Python logging module, writing events in JSON (or other structured) format to log files.
- Log files are forwarded to OpenSearch for indexing, searching, and querying.
- OpenSearch Dashboards is used to build log analytics dashboards; OpenG2P ships default dashboards that can be customised.
- The logging pipeline is visualised in a Miro board (external, not embedded in raw source).
- Installation instructions are maintained in the Deployment section under Fluentd & OpenSearch.

## Terminology introduced

- **Fluentd** — log collector and parser used to ship application log files into OpenSearch.
- **OpenSearch** — search and analytics engine used to index, store, and query platform logs.
- **OpenSearch Dashboards** — visualisation layer on top of OpenSearch, used for log dashboards and analytics.

## Cross-references

- Deployment section: Fluentd & OpenSearch cluster setup
- Monitoring and Reporting module (parent section)
- Python logging module (standard library, not OpenG2P-specific)

## Notes for synthesis

- The source is brief and high-level; it describes the architecture pattern but provides no configuration details, retention policies, log levels, or schema for the JSON log events.
- The Miro board referenced for the pipeline diagram is an external URL and was not captured in raw; the diagram content is unknown.
- No mention of alerting, log-based metrics, or integration with the Apache Superset dashboards documented elsewhere in Monitoring and Reporting — unclear if these are complementary or overlapping.
- The source does not specify which OpenG2P components (registry, PBMS, ODK, etc.) emit logs or whether log formats are standardised across them.
