---
title: View System Logs in Grafana (Loki)
type: source
slug: source-gitbook-deployment-deployment-guide-view-system-logs-in-grafana-loki
sources:
  - gitbook/deployment/deployment-guide/view-system-logs-in-grafana-loki.md
related:
  - entity-openg2p-deployment
tags:
  - deployment
  - observability
  - logging
  - grafana
  - loki
  - opentelemetry
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: af9b5583d1b531ce05bfb2166185e5771751b6a87a685fe779311c8cd3acf6c7
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/deployment-guide/view-system-logs-in-grafana-loki
---
## Origin

GitBook page at `gitbook/deployment/deployment-guide/view-system-logs-in-grafana-loki.md`, part of the OpenG2P deployment guide.

## Summary

Cluster-wide logging in OpenG2P deployments uses an OpenTelemetry + Grafana Loki stack, replacing the former OpenSearch/Fluentd pipeline. An OTel DaemonSet tails pod logs, ships them through an OTel gateway to Grafana Loki (backed by a dedicated MinIO object store), and PII is redacted in the pipeline before storage. Operators query logs in Grafana's Explore view using LogQL, filtering by namespace, pod, container, and app labels. Loki's ruler also evaluates LogQL alert rules that forward to Alertmanager. The entire pipeline is installed automatically as part of the infrastructure provisioning stage.

## Key claims

- The current logging stack is OpenTelemetry + Grafana Loki; OpenSearch and Fluentd have been removed.
- An OTel DaemonSet tails every pod's logs and ships them through an OTel gateway to Loki.
- Loki uses a dedicated MinIO object store (separate from any other MinIO deployment in the cluster).
- PII is redacted in the OTel pipeline before logs reach storage.
- Grafana is accessed via the Rancher UI (Cluster Explorer → Monitoring → Grafana) or via `kubectl port-forward`; it has no standalone public hostname.
- Log queries use LogQL with labels: `namespace`, `pod`, `container`, `app`.
- LogQL pipeline filters support substring match (`|=`), exclusion (`!=`), and case-insensitive regex (`|~`).
- Loki's ruler evaluates alert rules for high error rate, fatals/panics/OOM, auth-failure bursts, and a dead-man's-switch; alerts fire into the same Alertmanager used by Rancher monitoring.
- The full pipeline (OTel agent → gateway → Loki + MinIO → Grafana datasource) is provisioned automatically at the infrastructure stage — no manual setup required.

## Terminology introduced

- **LogQL** — Loki's query language; used to select and filter log streams by label and content.
- **OTel DaemonSet** — the per-node OpenTelemetry agent that tails pod logs across the cluster.
- **OTel gateway** — the intermediate OpenTelemetry collector through which the DaemonSet ships logs before they reach Loki.
- **Dead-man's-switch** — an alert rule that fires when the logging pipeline itself goes silent, confirming the pipeline is live.
- **Loki ruler** — the Loki component that evaluates LogQL-based alerting rules on a schedule.

## Cross-references

- Grafana (monitoring stack shipped with Rancher monitoring)
- Rancher (cluster management UI through which Grafana is accessed)
- Alertmanager (receives forwarded alerts from Loki ruler)
- MinIO (object storage backing Loki)
- OpenTelemetry (replaces Fluentd in the logging pipeline)
- OpenSearch / Fluentd (removed; referenced as the prior pipeline)

## Notes for synthesis

- The page explicitly states OpenSearch and Fluentd have been removed; any entity or deployment pages that reference OpenSearch-based logging should be updated or flagged as stale.
- The dedicated MinIO for Loki is worth distinguishing from any other MinIO instance in the stack when synthesising storage topology.
- No version numbers are given for Loki, OTel, or Grafana; confidence in exact versions is low.
