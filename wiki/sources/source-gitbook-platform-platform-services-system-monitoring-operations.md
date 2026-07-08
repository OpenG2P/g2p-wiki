---
title: System Monitoring Operations Guide
type: source
slug: source-gitbook-platform-platform-services-system-monitoring-operations
sources:
  - gitbook/platform/platform-services/system-monitoring/operations.md
related:
  - entity-openg2p-deployment
tags:
  - monitoring
  - observability
  - loki
  - minio
  - alerting
  - operations
  - kubernetes
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 3b211536578fde61c09f9be79dde9e16d212846a83027665638ccf61180f1df2
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/system-monitoring/operations
---
## Origin

GitBook page at `gitbook/platform/platform-services/system-monitoring/operations.md` — the operational how-to companion to the System Monitoring overview.

## Summary

This guide covers day-to-day operations for the OpenG2P observability stack running in the `observability` Kubernetes namespace. Logs are stored in Loki backed by a dedicated MinIO instance (not the application MinIO), with retention capped at 7 days by default via Loki's compactor. The primary operational risk is the `loki-minio` PVC filling before retention can reclaim space, since the storage class does not support in-place volume expansion. Alerts from both Loki ruler (log-based) and Prometheus (resource/health) converge into a single Alertmanager, but delivery requires credentials to be explicitly set in config. Loki runs in SingleBinary mode reflecting the single-compute-node-per-environment cluster topology.

## Key claims

- Loki uses a **dedicated MinIO** in the `observability` namespace with three buckets: `chunks`, `ruler`, `admin` — distinct from the application MinIO.
- The PVC to watch is `loki-minio` (default `50Gi`); it holds all log chunks.
- Retention is **enabled at 7 days (168h)** by default; controlled by `loki_retention_hours` in `prod-config.yaml` / `infra-config.yaml`.
- Retention deletes by **age, not size**: if daily log volume × 7 days exceeds PVC size, the PVC fills before retention reclaims space.
- The `nfs-csi` StorageClass has `allowVolumeExpansion: false` — PVCs cannot be grown in place; the only mitigation is reducing retention hours or provisioning a new PVC.
- Recommended threshold: alert or intervene when `loki-minio` passes ~70–80% usage; best practice is a PrometheusRule on `kubelet_volume_stats_used_bytes`.
- Loki runs in **SingleBinary** mode (one pod) because each environment has a single compute node.
- Four default log alert rules: `HighApplicationErrorRate` (warning), `ApplicationFatalOrCrash` (critical), `AuthFailureBurst` (critical), `LoggingPipelineSilent` (critical).
- Alerts are evaluated but **not delivered** until channel credentials (`alert_smtp_*`, `alert_slack_webhook_url`, `alert_telegram_*`) are set in `prod-config.yaml`.
- The Slack webhook config is compatible with **Mattermost** and **Rocket.Chat** (same webhook format).
- Live tail in Grafana produces an `undefined` error because the proxy blocks WebSockets; workaround is range queries with auto-refresh.

## Terminology introduced

- **Loki compactor** — Loki component responsible for deleting log chunks older than the configured retention period.
- **SingleBinary mode** — Loki deployment mode where all components run in a single pod; used when cluster has one compute node per environment.
- **`loki_retention_hours`** — configuration key (default `168`) controlling the log retention window, set in `prod-config.yaml` or `infra-config.yaml`.
- **`loki-minio`** — the PVC holding all Loki log chunks; the primary storage resource to monitor.
- **`LoggingPipelineSilent`** — alert that fires when no logs are received cluster-wide, indicating a broken pipeline.

## Cross-references

- System Monitoring overview (README.md in the same directory) — referenced as the concepts companion to this operations how-to.
- Loki (log aggregation backend)
- MinIO (object storage for Loki chunks)
- OpenTelemetry Collector (OTel agent/gateway forwarding logs to Loki)
- Grafana (log querying and dashboard UI)
- Alertmanager (alert routing for both Prometheus and Loki ruler alerts)
- Prometheus (resource and health alerting)
- `prod-config.yaml` / `infra-config.yaml` (deployment configuration files)

## Notes for synthesis

- The constraint that `nfs-csi` StorageClass has `allowVolumeExpansion: false` is operationally significant and non-obvious — entity pages covering deployment or storage should surface this limitation.
- The SingleBinary mode constraint is tied to cluster topology (one compute node per environment), not a permanent architectural choice; this may change if multi-node environments are introduced.
- Alert delivery being opt-in (credentials must be configured) is a common operational gap worth flagging in any observability entity page.
- The Mattermost/Rocket.Chat compatibility note for the Slack webhook is useful for implementations using self-hosted chat.
