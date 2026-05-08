---
title: Apache Superset — Monitoring and Reporting README
type: source
slug: source-gitbook-monitoring-and-reporting-apache-superset-readme
sources:
  - gitbook/monitoring-and-reporting/apache-superset/README.md
related:
  - concept-monitoring-reporting
tags:
  - monitoring
  - reporting
  - apache-superset
  - dashboards
  - visualisation
created: 2026-05-07T00:00:00.000Z
updated: 2026-05-07T00:00:00.000Z
confidence: low
source_hash: 06b2c982ed6edd8f7eefad2f55dc39125f892adf5a1345b9671173a83d53dc1b
source_urls:
  - 'https://docs.openg2p.org/latest/monitoring-and-reporting/apache-superset'
---
## Origin

GitBook page at `gitbook/monitoring-and-reporting/apache-superset/README.md`, part of the OpenG2P documentation on monitoring and reporting.

## Summary

OpenG2P uses Apache Superset as its monitoring and visualisation layer, offering SQL query-based datasets and charts. Pre-configured dashboards are provided out of the box. Installation is handled via a deployment guide (the link in the source is broken). The source also describes how to extend geo-spatial visualisation by loading custom GeoJSON country map files into Superset via a documented external procedure.

## Key claims

- OpenG2P provides pre-configured Apache Superset dashboards for data visualisation.
- Apache Superset in this context uses SQL query-based datasets as its data source for charts.
- Geo-spatial visualisation is supported and can be extended by adding GeoJSON files for new country maps.
- Installation is covered by a separate deployment guide (internal link is broken in the source).

## Terminology introduced

- **Apache Superset** — the visualisation tool used by OpenG2P for monitoring dashboards, using SQL-based datasets.
- **GeoJSON** — file format used to add new country maps for geo-spatial chart types in Superset.

## Cross-references

- OpenG2P monitoring and reporting module
- Apache Superset (external open-source tool)
- Deployment guide (referenced but link is broken)

## Notes for synthesis

- The deployment guide link is broken (`/broken/pages/msdlwGvHY3x0r225bC49`), so installation details are not recoverable from this source alone.
- The source is sparse — it confirms Superset is used and pre-configured dashboards exist, but gives no detail on what metrics or datasets are exposed, which OpenG2P modules feed data into Superset, or how Superset connects to the underlying data stores.
- The geo-spatial procedure is delegated entirely to an external blog post; no OpenG2P-specific configuration detail is captured here.
