---
title: Dashboards Creation Guide (Reporting Framework)
type: source
slug: >-
  source-gitbook-monitoring-and-reporting-reporting-framework-user-guides-dashboards-creation-guide
sources:
  - >-
    gitbook/monitoring-and-reporting/reporting-framework/user-guides/dashboards-creation-guide.md
related:
  - concept-monitoring-reporting
tags:
  - monitoring
  - reporting
  - opensearch
  - dashboards
  - visualization
created: 2026-05-07T00:00:00.000Z
updated: 2026-05-07T00:00:00.000Z
confidence: high
source_hash: 28392e2d0648da25b82760a377332d6da231be406e464c7ff7fb01a16a6d0ce0
source_urls:
  - >-
    https://docs.openg2p.org/latest/monitoring-and-reporting/reporting-framework/user-guides/dashboards-creation-guide
---
## Origin

GitBook page at `gitbook/monitoring-and-reporting/reporting-framework/user-guides/dashboards-creation-guide.md`, part of the OpenG2P Reporting Framework user guides.

## Summary

This guide instructs developers or dashboard creators on how to build dashboards in OpenSearch Dashboards to visualize data produced by the OpenG2P reporting pipeline. The workflow proceeds in four ordered steps: create an Index Pattern against the OpenSearch index (using a wildcard schema+table naming convention and the `@timestamp_gen` field), explore data in Discover, build individual visualizations in the Visualize tool, then assemble them into a Dashboard. Dashboards are exported via the Saved Objects menu (with related objects included) for portability across environments.

## Key claims

- Prerequisites are that OpenSearch and the Reporting framework are installed and user roles are allocated for OpenSearch access.
- Index Pattern names follow the convention `*.public.<table_name>*` to match all environments (e.g., `*.public.res_partner*` or `*.public.g2p_program_membership`).
- The standard timestamp field for Index Patterns is `@timestamp_gen`.
- Each visualization maps to one graph, metric, or chart; a Dashboard is a collection of visualizations.
- Dashboards are exported via Saved Objects with "include related objects" enabled.

## Terminology introduced

- **Index Pattern** — an OpenSearch Dashboards construct that maps to one or more OpenSearch indices; scoped here by schema+table wildcard to span all environments.
- **`@timestamp_gen`** — the standard generated timestamp field used as the time axis in OpenG2P reporting index patterns.
- **Discover** — OpenSearch Dashboards tool for inspecting raw indexed data against an Index Pattern.
- **Visualization** — a single chart, graph, or metric widget in OpenSearch Dashboards.
- **Dashboard** — a collection of visualizations laid out on a single page in OpenSearch Dashboards.
- **Saved Objects** — the export/import mechanism in OpenSearch Dashboards used to move dashboards between environments.

## Cross-references

- OpenSearch Dashboards (external dependency of the OpenG2P Reporting Framework)
- OpenG2P Reporting Framework
- OpenG2P monitoring and reporting stack

## Notes for synthesis

The guide is concise and purely procedural; it contains no rationale for the naming convention or for the choice of `@timestamp_gen` as the timestamp field. A synthesis pass on the broader reporting framework should explain why the wildcard index pattern convention (`*.public.<table>*`) is used — likely to unify data from multiple deployment environments into a single view. No contradictions detected.
