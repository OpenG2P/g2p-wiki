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
  - logging
  - opensearch
  - monitoring
  - observability
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: 46cd04277e3d5dba635804df5effdba06b4e8a5f7b98775df6dbb78bfd430e80
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/deployment-guide/view-system-logs-on-the-opensearch-dashboard
---
## Origin

GitBook page at `gitbook/deployment/deployment-guide/view-system-logs-on-the-opensearch-dashboard.md` in the OpenG2P documentation.

## Summary

This guide explains how to access and use the OpenSearch Dashboard to view system logs collected from Docker containers. Logs are indexed in OpenSearch using a reporting framework, and users navigate to the Discover section to query them by index pattern. The guide covers filtering by log severity level (INFO, ERROR, etc.), combining filters with logical operators, customizing time ranges, saving searches, and exporting logs.

## Key claims

- The OpenG2P deployment uses a reporting framework that collects logs from Docker containers and indexes them in OpenSearch.
- Logs are accessed via the **Discover** section of the OpenSearch Dashboard using an index pattern (e.g., `*.public.res_partner*`).
- Severity filtering uses the `level:` field (e.g., `level:INFO`, `level:ERROR`).
- Filters can be combined with logical operators, e.g., `level:ERROR AND service:postgres`.
- The time picker in the top-right corner controls the log time range (supports presets like "Last 15 minutes" and custom ranges).
- Frequent searches can be saved for quick reuse; columns can be customized via **Edit Columns**.
- Logs can be shared or exported using the **Share** button.

## Terminology introduced

- **Log index pattern** — an OpenSearch pattern used to select which indexed log data to query (example: `*.public.res_partner*`).
- **Discover** — the OpenSearch Dashboard section used for ad-hoc log exploration and filtering.

## Cross-references

- OpenSearch Dashboard (observability/logging infrastructure component)
- Docker containers (source of logs collected by the reporting framework)
- Postgres (referenced as an example service in filter queries)

## Notes for synthesis

- The guide references a "reporting framework" that collects and indexes logs but does not name it explicitly — this is an ambiguity worth noting if entity pages for OpenG2P's observability stack are produced.
- The index pattern example (`*.public.res_partner*`) suggests logs may be structured around database table names, which could indicate the logging approach is tied to Odoo/PostgreSQL schema naming conventions.
