---
title: Monitoring & Reporting — README
type: source
slug: source-gitbook-monitoring-and-reporting-readme
sources:
  - gitbook/monitoring-and-reporting/README.md
related:
  - concept-monitoring-reporting
tags:
  - monitoring
  - reporting
  - dashboards
  - logging
  - system-health
created: 2026-05-07T00:00:00.000Z
updated: 2026-05-07T00:00:00.000Z
confidence: high
source_hash: a6f6855f710b3a93f2336ec0e2e8dc76ae7891ee5f604ac7c32de63a58cb2f3e
source_urls:
  - 'https://docs.openg2p.org/latest/monitoring-and-reporting'
---
## Origin

GitBook documentation page at `gitbook/monitoring-and-reporting/README.md`, serving as the top-level index for the Monitoring & Reporting section of OpenG2P docs.

## Summary

This page introduces OpenG2P's monitoring and reporting capabilities for program administrators. It identifies three primary needs — program status monitoring, report generation, and real-time system health monitoring — and maps each to a specific tool. The four tools provided are Apache Superset (visual dashboards), the Reporting Framework (real-time data slicing), a Logging pipeline (system logs), and Prometheus/Grafana (system health). The page functions as a navigation hub, linking out to dedicated sub-pages for each tool.

## Key claims

- Program administrators need three capabilities: visual dashboards, report generation, and real-time system health monitoring.
- Apache Superset is used for pre-configured visual dashboards.
- A dedicated Reporting Framework provides real-time updates and data slicing/dicing.
- A logging pipeline handles system log monitoring.
- Prometheus and Grafana are used for system health monitoring.

## Terminology introduced

- **Reporting Framework** — OpenG2P's own component for real-time data updates and flexible data querying, distinct from Apache Superset dashboards.
- **Logging pipeline** — the component handling system-level log collection and monitoring.

## Cross-references

- Apache Superset (external tool integrated into OpenG2P)
- Reporting Framework (OpenG2P sub-module under monitoring)
- Prometheus (external monitoring tool)
- Grafana (external visualisation tool integrated with Prometheus)

## Notes for synthesis

The page is a thin index with no architectural detail. Each of the four tools is covered in a dedicated child page (`apache-superset/`, `reporting-framework/`, `logging.md`, `system-health.md`). Synthesis of any entity or concept page around monitoring should draw from those child sources, not this README.
