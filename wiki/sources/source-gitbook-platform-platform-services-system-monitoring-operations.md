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
  - monitoring
  - alerting
  - operations
  - storage
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: 700b50996b510acda694738c0e2702ffbd751803c7415844e1467955c427e598
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/system-monitoring/operations
---
## Origin

GitBook page at `gitbook/platform/platform-services/system-monitoring/operations.md` — the operational how-to companion to the System Monitoring README.

## Summary

This guide covers day-to-day operations for the OpenG2P observability stack. Logs are stored in Loki backed by a dedicated internal MinIO instance (namespace `observability`), with the `loki-minio` PVC being the primary storage to watch. Retention is hard-capped at 7 days (168 hours) by default via Loki's compactor, but because the PVC uses `nfs-csi` with `allowVolumeExpansion: false`, operators must watch disk usage manually — if daily log volume exceeds PVC capacity within the retention window, the PVC fills before compaction can help. Alerts flow from both Loki ruler (log-based) and Prometheus (resource/health) into a single Alertmanager; four default alert rules are defined. Alert delivery requires channel credentials to be set in `prod-config.yaml`; without them, alerts are evaluated but not delivered.

## Key claims

- Loki stores log chunks in a dedicated MinIO instance in the `observability` namespace — separate from the application MinIO; buckets are `chunks`, `ruler`, and `admin`.
- The `loki-minio` PVC defaults to `loki_minio_size` (default `50Gi`) and holds all log chunks; `storage-loki-0` (10 Gi) holds only Loki WAL and index cache.
- Retention is enabled by default at 7 days (`retention_period: 168h`, `retention_enabled: true`); configurable via `loki_retention_hours` in `prod-config.yaml` or `single-node-config.yaml`.
- Retention deletes by age, not size; if daily log volume is high enough that 7 days exceeds PVC capacity, the PVC fills before retention can act — operators should alert on `kubelet_volume_stats_used_bytes` and act if `loki-minio` exceeds ~70–80%.
- The `nfs-csi` StorageClass has `allowVolumeExpansion: false`, so the PVC cannot be grown in place; the only recourse is reducing retention hours or reprovisioning a larger PVC.
- Loki runs in SingleBinary mode (one pod), appropriate for the single-compute-node-per-environment topology.
- Four default log alert rules: `HighApplicationErrorRate` (warning), `ApplicationFatalOrCrash` (critical), `AuthFailureBurst` (critical), `LoggingPipelineSilent` (critical).
- Alertmanager supports Email, Slack webhook, Mattermost, and Rocket.Chat (latter two share Slack webhook format).
- Grafana must query Loki at `http://loki.observability.svc:3100` directly, not via the nginx gateway; using the gateway causes "No data" errors on Loki panels while Prometheus panels remain healthy.
- Live tail in Grafana produces `undefined` errors because the proxy blocks WebSockets; range queries with auto-refresh are the recommended workaround.

## Terminology introduced

- **SingleBinary mode** — Loki deployment mode where all components run in one pod; used because each OpenG2P environment has a single compute node.
- **loki-minio** — the internal MinIO PVC (not the application MinIO) that stores Loki log chunks; the primary storage resource to monitor.
- **compactor** — Loki component responsible for enforcing retention by deleting chunks older than `retention_period`.
- **loki_retention_hours** — config key (default `168`) that controls how long logs are kept; set in `prod-config.yaml` or `single-node-config.yaml`.
- **LoggingPipelineSilent** — alert that fires when no logs are received cluster-wide, indicating a broken pipeline rather than a quiet system.

## Cross-references

- System Monitoring overview (README) — concepts companion to this operations guide
- Loki (log storage and retention engine)
- MinIO (object store for Loki chunks, internal to observability namespace)
- OpenTelemetry Collector agent (`otel-agent-opentelemetry-collector-agent` DaemonSet)
- Alertmanager (receives alerts from both Loki ruler and Prometheus)
- Grafana (visualization layer; must use direct Loki service URL)
- Prometheus (resource and health alert source)
- `prod-config.yaml` / `single-node-config.yaml` (deployment configuration files for retention and alert channel settings)
- `nfs-csi` StorageClass (used for Loki PVCs; does not support volume expansion)

## Notes for synthesis

- The warning about `allowVolumeExpansion: false` is operationally critical and easy to miss — it means PVC fills can only be resolved by reducing retention or reprovisioning, not by resizing in place. Entity or concept pages covering observability should surface this constraint.
- The Grafana datasource URL caveat (direct Loki URL vs nginx gateway) is a known footgun; it should appear in any entity page covering Grafana or the observability stack.
- Live tail being broken due to WebSocket proxying is a known limitation worth noting in any operator-facing docs.
- No version numbers are given for Loki, MinIO, or OTel; confidence is high for operational procedures but any version-specific claims would need cross-referencing with deployment manifests.
