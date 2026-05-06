---
title: Prometheus & Grafana Deployment on OpenG2P Cluster
type: source
slug: >-
  source-gitbook-deployment-scaling-base-infrastructure-openg2p-cluster-prometheus-and-grafana
sources:
  - >-
    gitbook/deployment/scaling/base-infrastructure/openg2p-cluster/prometheus-and-grafana.md
related: []
tags:
  - deployment
  - monitoring
  - prometheus
  - grafana
  - rancher
  - infrastructure
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: 35606da706a2f1f83139be0f50d9314c8f850f62c59c1505ccc6baf0a9a2e45b
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/scaling/base-infrastructure/openg2p-cluster/prometheus-and-grafana
---
## Origin

GitBook page at `gitbook/deployment/scaling/base-infrastructure/openg2p-cluster/prometheus-and-grafana.md`, part of the OpenG2P deployment documentation for cluster base infrastructure.

## Summary

This source describes how to deploy Prometheus and Grafana as monitoring tools on an OpenG2P Kubernetes cluster via Rancher's admin console. Both tools are installed cluster-wide — only once per cluster — and collect metrics from across all namespaces. Installation is performed through Rancher's "Monitoring" app. After installation, operators are directed to verify that all Prometheus scrape targets show an "Up" status, and to check firewall/port accessibility if any targets are down.

## Key claims

- Prometheus and Grafana together provide system health monitoring and visualisation for OpenG2P deployments.
- Both tools need to be installed **only once** per cluster; they collect metrics from all namespaces cluster-wide.
- Installation is done via Rancher admin console by selecting the cluster and installing the "Monitoring" app.
- Post-installation verification requires checking Prometheus Targets to confirm all scrape URLs have status "Up".
- If scrape targets are not "Up", operators should verify that the ports listed in the scrape URLs are accessible across nodes.
- Port accessibility requirements are documented under Firewall Requirements in the cluster-setup section.

## Terminology introduced

- **Prometheus Targets** — the list of scrape endpoints Prometheus polls for metrics; each should show status "Up" after a healthy install.
- **Monitoring app** — the Rancher-managed Helm application that deploys Prometheus and Grafana together on the cluster.

## Cross-references

- System health monitoring (referenced via `monitoring-and-reporting/system-health.md`)
- Cluster setup / Firewall Requirements (referenced for port accessibility guidance)
- Rancher admin console (the deployment mechanism)

## Notes for synthesis

The source is brief and procedural with no architecture detail beyond the Rancher-based install flow. It does not specify Helm chart names, versions, or configuration parameters. The reference to `system-health.md` suggests a related monitoring-and-reporting concept page exists in the GitBook that may carry more depth.
