---
title: View System Logs in Grafana (Loki)
type: source
slug: source-gitbook-deployment-deployment-guide-view-system-logs-in-grafana-loki
sources:
  - gitbook/deployment/deployment-guide/view-system-logs-in-grafana-loki.md
related: []
tags:
  - deployment
  - logging
  - grafana
  - loki
  - observability
  - opentelemetry
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: 1fc89f0069c9e5163cd5e214fa6ac566bf1a4f93a646852ffbb56527240092ad
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/deployment-guide/view-system-logs-in-grafana-loki
---
## Origin

GitBook page at `gitbook/deployment/deployment-guide/view-system-logs-in-grafana-loki.md`, part of the OpenG2P deployment guide.

## Summary

The OpenG2P cluster logging stack uses OpenTelemetry and Grafana Loki — not OpenSearch. An OTel DaemonSet agent tails pod logs, ships them through an OTel gateway to Loki (backed by a dedicated MinIO object store), and PII is redacted in the pipeline before storage. Operators query logs in Grafana's Explore view using LogQL with label selectors and pipeline filters. Loki's ruler evaluates LogQL alert rules and forwards alerts to the Alertmanager bundled with Rancher monitoring. The entire pipeline is installed automatically as part of the infrastructure stage.

## Key claims

- The current logging stack is OpenTelemetry + Grafana Loki; OpenSearch and the Fluentd-based pipeline have been removed entirely.
- An OTel DaemonSet agent tails every pod's logs and ships them through an OTel gateway to Grafana Loki.
- Loki uses its own dedicated MinIO object store as the backend.
- PII is redacted in the OTel pipeline before logs are stored in Loki.
- Grafana is accessed through the Rancher UI (Cluster Explorer → Monitoring → Grafana) or via `kubectl port-forward`; it has no public hostname of its own.
- Logs are queried in Grafana Explore using LogQL; available labels include `k8s_namespace_name`, `k8s_pod_name`, `k8s_container_name`, and `service_name`.
- Loki's ruler evaluates LogQL alert rules (high error rate, fatals/panics/OOM, auth-failure bursts, dead-man's-switch) and forwards alerts to Alertmanager.
- The full pipeline (OTel agent → gateway → Loki + MinIO → Grafana datasource) is installed automatically at the infrastructure stage — no manual setup required.

## Terminology introduced

- **LogQL** — Loki's query language, used to select log streams by label and apply pipeline filters (include/exclude, regex, etc.).
- **OTel gateway** — the OpenTelemetry collector gateway that receives logs from DaemonSet agents and forwards to Loki; also where PII redaction occurs.
- **Dead-man's-switch alert** — a Loki alert rule that fires if the logging pipeline goes silent, indicating a pipeline failure rather than a quiet system.
- **Loki ruler** — the Loki component that evaluates LogQL alerting rules on ingested log streams.

## Cross-references

- Grafana (monitoring UI, accessed via Rancher)
- Grafana Loki (log storage backend)
- OpenTelemetry (OTel agent DaemonSet and gateway)
- MinIO (object storage backing Loki)
- Alertmanager (alert routing, bundled with Rancher monitoring)
- Rancher (cluster management UI, the access path to Grafana)
- Production automation / infrastructure stage (installs the pipeline)

## Notes for synthesis

- This page explicitly calls out that OpenSearch and Fluentd have been removed; any entity or deployment pages referencing OpenSearch for logging are outdated and should be corrected.
- The PII-redaction step in the OTel pipeline is mentioned but not detailed — thresholds, rules, and the redaction mechanism are not described here.
- Alert rule thresholds are said to be tunable per environment, but the alerting configuration is only referenced as existing "in the production automation" — no file path or repo is given.
