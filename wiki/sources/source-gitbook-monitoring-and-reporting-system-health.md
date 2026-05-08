---
title: System Health Monitoring in OpenG2P
type: source
slug: source-gitbook-monitoring-and-reporting-system-health
sources:
  - gitbook/monitoring-and-reporting/system-health.md
related:
  - concept-monitoring-reporting
tags:
  - monitoring
  - observability
  - prometheus
  - grafana
  - system-health
created: 2026-05-07T00:00:00.000Z
updated: 2026-05-07T00:00:00.000Z
confidence: low
source_hash: bed1164d50e3869c3b61a0a501a697d81c940483a09b9658d1dcfc3d420748df
source_urls:
  - 'https://docs.openg2p.org/latest/monitoring-and-reporting/system-health'
---
## Origin

GitBook page at `gitbook/monitoring-and-reporting/system-health.md`, part of the OpenG2P documentation under the Monitoring and Reporting section.

## Summary

This source is a brief stub page recommending Prometheus and Grafana for monitoring the state and performance of all servers in an OpenG2P deployment. It directs readers to the deployment guide for installation instructions, specifically noting that these tools may be installed via the Rancher admin console. The page contains no configuration details, metrics descriptions, or alerting guidance beyond the tool recommendation and the installation pointer.

## Key claims

- OpenG2P recommends Prometheus and Grafana for server state and performance monitoring.
- Prometheus and Grafana can be installed using the Rancher admin console.
- Installation details are deferred to the deployment guide at `deployment/scaling/base-infrastructure/openg2p-cluster/prometheus-and-grafana.md`.

## Terminology introduced

- **Prometheus** — open-source metrics collection and alerting system, recommended for OpenG2P system health monitoring.
- **Grafana** — open-source observability and dashboarding tool, recommended alongside Prometheus.
- **Rancher admin console** — the cluster management interface used to install monitoring tooling in OpenG2P deployments.

## Cross-references

- OpenG2P deployment guide (Prometheus and Grafana section under base infrastructure / OpenG2P cluster)
- Rancher (cluster management platform)

## Notes for synthesis

The page is a near-empty stub — one sentence of guidance and a screenshot reference. It provides no detail on what metrics are collected, what dashboards exist, what alert thresholds are recommended, or how Prometheus/Grafana integrate with other OpenG2P components. Any entity or concept page covering observability will need to draw from the deployment guide source rather than this page. Confidence set to `low` due to minimal content.
