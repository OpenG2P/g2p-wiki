---
title: System Monitoring — Architecture Overview
type: source
slug: source-gitbook-platform-platform-services-system-monitoring-readme
sources:
  - gitbook/platform/platform-services/system-monitoring/README.md
related:
  - entity-openg2p-deployment
tags:
  - observability
  - logging
  - monitoring
  - grafana
  - loki
  - opentelemetry
  - alerting
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 56c91a841ae3ee0b2993f6aea1ff10ca027c7376efd0f19f395fa95604ce7558
source_urls:
  - 'https://docs.openg2p.org/latest/platform/platform-services/system-monitoring'
---
## Origin

GitBook page at `gitbook/platform/platform-services/system-monitoring/README.md`, part of the OpenG2P platform documentation.

## Summary

OpenG2P ships a built-in observability stack for logs and alerting across the cluster, built on OpenTelemetry Collector (in a DaemonSet agent + gateway Deployment topology), Grafana Loki as the log store, and the existing platform Grafana for dashboards and queries. Logs are collected from all pod stdout/stderr across all namespaces, enriched with Kubernetes metadata, and PII-redacted before leaving the node. Loki stores log chunks in a dedicated internal MinIO object store with a default 7-day retention window. Alerting for both log-based rules (via Loki's ruler) and resource/health metrics (via Prometheus) routes through a shared Alertmanager instance. This stack replaces a previous Fluentd + OpenSearch setup; OpenSearch is no longer used for logs.

## Key claims

- The observability stack is based on OpenTelemetry + Grafana Loki, viewed through the existing platform Grafana instance.
- An OTel Collector agent runs as a DaemonSet on every node; it tails pod logs, enriches them with Kubernetes metadata (`k8s_namespace_name`, `k8s_pod_name`, `k8s_container_name`, `service_name`), and redacts PII before forwarding.
- The OTel Collector gateway (Deployment) batches and pushes logs to Loki.
- Loki is the log store and query backend; its chunks are kept in a dedicated internal MinIO object store.
- Default log retention is 7 days.
- Scope covers all pods in all namespaces — broader than the previous setup.
- Loki ruler (log-based alerts) and Prometheus (resource/health alerts) both route through the same Alertmanager instance.
- Alertmanager supports email, chat, and webhook notification channels.
- All components except Grafana and Alertmanager run in the `observability` namespace; Grafana and Alertmanager run in `cattle-monitoring-system`.
- This stack replaces the older Fluentd + OpenSearch logging setup; OpenSearch is no longer used for logs.

## Terminology introduced

- **OTel Collector agent** — DaemonSet-mode OpenTelemetry Collector that collects, enriches, and PII-redacts per-node pod logs.
- **OTel Collector gateway** — Deployment-mode OpenTelemetry Collector that batches and forwards logs to Loki.
- **Grafana Loki** — log storage and query engine used as the backend for the observability stack.
- **Loki ruler** — Loki component that evaluates log-based alerting rules and sends alerts to Alertmanager.
- **MinIO (logging)** — dedicated internal MinIO instance used exclusively for Loki chunk storage; distinct from any other MinIO deployment.

## Cross-references

- Grafana (existing platform Grafana instance, in `cattle-monitoring-system`)
- Prometheus (existing metrics stack, feeds Alertmanager alongside Loki)
- Alertmanager (shared between Loki ruler and Prometheus)
- OpenG2P platform services (this stack is a platform-level service)
- Fluentd + OpenSearch (replaced predecessor logging stack)

## Notes for synthesis

- The page is architecture-only; setup, dashboard, and operations details live in sibling pages (`setup-and-configuration.md`, `dashboards.md`, `operations.md`) not yet ingested — those should be ingested to complete the picture.
- The MinIO instance here is described as dedicated to logging and internal-only; synthesis should verify whether other OpenG2P components also deploy MinIO and whether they share or separate instances.
- The `cattle-monitoring-system` namespace suggests Rancher/RKE-based cluster management; worth noting for deployment context.
