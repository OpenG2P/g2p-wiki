---
title: View System Logs on the OpenSearch Dashboard
type: source
slug: >-
  source-gitbook-deployment-deployment-guide-view-system-logs-on-the-opensearch-dashboard
sources:
  - >-
    gitbook/deployment/deployment-guide/view-system-logs-on-the-opensearch-dashboard.md
related: []
tags:
  - deployment
  - observability
  - logging
  - opensearch
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 46cd04277e3d5dba635804df5effdba06b4e8a5f7b98775df6dbb78bfd430e80
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/deployment-guide/view-system-logs-on-the-opensearch-dashboard
---
## Origin

GitBook page at `gitbook/deployment/deployment-guide/view-system-logs-on-the-opensearch-dashboard.md` in the OpenG2P documentation.

## Summary

This guide explains how to access and use the OpenSearch Dashboard to view system logs collected from Docker containers. Logs are indexed in OpenSearch using a reporting framework that scrapes container output. The guide covers navigating to the Discover section, selecting log index patterns, filtering by severity level, adjusting time ranges, saving searches, and exporting logs.

## Key claims

- OpenG2P's logging setup collects logs from Docker containers and indexes them in OpenSearch.
- Logs are accessed via the **Discover** section of the OpenSearch Dashboard.
- Log index patterns follow a naming convention such as `*.public.res_partner*`.
- Severity filtering uses the `level` field (e.g., `level:INFO`, `level:ERROR`).
- Filters can be combined with logical operators (e.g., `level:ERROR AND service:postgres`).
- Time range filtering is available via a time picker in the top-right corner of the dashboard.
- Searches and column configurations can be saved for repeated use.
- Logs can be shared or exported via the **Share** button.

## Terminology introduced

- **log index pattern** — an OpenSearch pattern string (e.g., `*.public.res_partner*`) used to select which indexed log streams to query in Discover.

## Cross-references

- OpenSearch Dashboard (external tool used for log visualisation)
- Docker (source of container logs fed into OpenSearch)
- PostgreSQL (`service:postgres` mentioned as a filterable log source)

## Notes for synthesis

None. The source is a procedural how-to guide with no architectural claims beyond the statement that Docker container logs are collected and indexed in OpenSearch. No contradictions with other known sources.
