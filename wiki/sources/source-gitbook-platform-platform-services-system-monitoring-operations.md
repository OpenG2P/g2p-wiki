---
title: System Monitoring Operations Guide
type: source
slug: source-gitbook-platform-platform-services-system-monitoring-operations
sources:
  - gitbook/platform/platform-services/system-monitoring/operations.md
related: []
tags:
  - observability
  - loki
  - alerting
  - operations
  - monitoring
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: f3944013800aaebbf9638ba095c174af44da075b66acd6c4e280320e616e5126
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/system-monitoring/operations
---
## Origin

GitBook page at `gitbook/platform/platform-services/system-monitoring/operations.md` — the how-to companion to the System Monitoring overview, covering storage, alerting, health checks, and troubleshooting for the OpenG2P observability stack.

## Summary

Logs are stored in Loki backed by a dedicated internal MinIO instance (namespace `observability`, buckets `chunks`, `ruler`, `admin`) with a default 7-day retention configurable via `loki_retention_hours` in `prod-config.yaml`. On single-compute-node deployments Loki runs in SingleBinary mode and cannot be horizontally scaled without adding compute nodes. Both log-based alerts (Loki ruler) and resource/health alerts (Prometheus) route through a shared Alertmanager; alert delivery requires channel credentials (`alert_smtp_*`, `alert_slack_webhook_url`, `alert_telegram_*`) to be set in `prod-config.yaml`, otherwise alerts are evaluated but silently dropped. The Slack webhook format is also compatible with Mattermost and Rocket.Chat.

## Key claims

- Loki log storage uses a **dedicated MinIO** in the `observability` namespace, separate from the application MinIO; default retention is **7 days**, disk default is **50Gi**.
- Retention and disk size are changed via `loki_retention_hours` and `loki_minio_size` in `prod-config.yaml`, followed by a redeploy.
- Single-compute-node deployments run Loki in **SingleBinary** mode (one pod); scaling out requires adding compute nodes.
- Four default log alert rules exist: `HighApplicationErrorRate` (warning), `ApplicationFatalOrCrash` (critical), `AuthFailureBurst` (critical), `LoggingPipelineSilent` (critical).
- Log-based alerts (Loki ruler) and resource/health alerts (Prometheus) share the same Alertmanager.
- Alert delivery is disabled until channel credentials are configured; email is the recommended default.
- The Slack webhook config also works for Mattermost and Rocket.Chat.
- The live-tail WebSocket error (`undefined`) is expected — a proxy blocks WebSockets; range queries with auto-refresh are the workaround.
- Loki `CrashLoopBackOff` is typically caused by MinIO bucket or DNS issues.

## Terminology introduced

- `loki_retention_hours` — `prod-config.yaml` parameter controlling log retention duration.
- `loki_minio_size` — `prod-config.yaml` parameter controlling the MinIO disk allocation for Loki.
- `SingleBinary` mode — Loki deployment mode used on single-compute-node clusters (one pod, no horizontal scale).
- `LoggingPipelineSilent` — alert that fires when no logs are received cluster-wide, indicating a broken pipeline.
- `AuthFailureBurst` — alert that fires on a burst of authentication failures, flagged as a potential attack.

## Cross-references

- System Monitoring overview (README.md companion page)
- Loki (log storage backend)
- MinIO (object store used internally by Loki)
- Prometheus (resource and health alerting)
- Alertmanager (shared alert routing for both Loki ruler and Prometheus alerts)
- Grafana (log query UI)
- OpenTelemetry collector agent/gateway (`otel-agent`)
- `prod-config.yaml` (cluster-level configuration file for observability parameters)

## Notes for synthesis

- The source explicitly states alerts are evaluated but **not delivered** until credentials are set — a common operator gotcha worth surfacing in any entity or playbook covering observability setup.
- The Mattermost/Rocket.Chat compatibility with the Slack webhook is a non-obvious operational fact not derivable from the Slack label in the config.
- The live-tail WebSocket limitation is a known proxy constraint, not a bug — synthesis should flag it as a "known limitation" rather than an open issue.
- No version numbers or Helm chart references are given; the entity page for the observability stack should point at the actual Helm values for sizing defaults.
