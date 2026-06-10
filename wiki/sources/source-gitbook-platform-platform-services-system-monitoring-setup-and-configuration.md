---
title: 'System Monitoring: Setup & Configuration'
type: source
slug: >-
  source-gitbook-platform-platform-services-system-monitoring-setup-and-configuration
sources:
  - >-
    gitbook/platform/platform-services/system-monitoring/setup-and-configuration.md
related: []
tags:
  - monitoring
  - observability
  - grafana
  - loki
  - alerting
  - deployment
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 9a9bf3d2011e1d217a3a92c4160259aa21f45c54cc7e0965e78230d53f23c983
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/system-monitoring/setup-and-configuration
---
## Origin

GitBook page at `gitbook/platform/platform-services/system-monitoring/setup-and-configuration.md` — the how-to companion to the System Monitoring overview.

## Summary

The monitoring stack (OTel collectors, Loki, MinIO for Loki, Grafana datasource, alert rules, and a ready-made dashboard) is deployed automatically as part of the 3-node `openg2p-prod` production install into an `observability` namespace via an infra Helmfile — no manual installation steps are required. Pre-install settings are supplied in `prod-config.yaml`; all keys have sensible defaults. Alert channels (email, Slack/Mattermost/Rocket.Chat, Telegram) are configured through `alert_smtp_*`, `alert_slack_webhook_url`, and `alert_telegram_bot_token`/`_chat_id` keys but remain inert until credentials are provided. Grafana is accessed via the Rancher UI (not a standalone hostname) and signs users in automatically as Editor-role using their Rancher session.

## Key claims

- The monitoring stack is installed automatically by the 3-node `openg2p-prod` production deployment automation; no separate manual installation is needed.
- The Helmfile creates the `observability` namespace and deploys OTel collectors, Loki, MinIO, the Grafana Loki datasource, alert rules, and a pre-built dashboard.
- Configuration is done via `prod-config.yaml` before install; all settings have defaults.
- Default log retention is 168 hours (7 days); default MinIO disk allocation for Loki is 50 Gi.
- Three alert channel types are supported: SMTP email (`alert_smtp_*`), Slack/Mattermost/Rocket.Chat (`alert_slack_webhook_url`), and Telegram (`alert_telegram_bot_token` / `alert_telegram_chat_id`); all are disabled (blank) by default.
- An optional AI layer is available and is off by default (`ai_enabled: false`).
- Grafana is not exposed on its own hostname; it is reached through Rancher UI → cluster → Monitoring → Grafana.
- Grafana authentication is federated through the Rancher session; users are automatically signed in as Editor — no separate Grafana credentials needed.
- The correct Grafana URL path must include the Rancher cluster prefix (under `cattle-monitoring-system` namespace); bookmarked direct URLs may break if the prefix is missing.

## Terminology introduced

- `observability` namespace — the Kubernetes namespace created by the Helmfile to house all monitoring stack components.
- `prod-config.yaml` — the pre-install configuration file where monitoring settings are supplied.
- `loki_retention_hours` — config key controlling how long logs are retained (default 168 h).
- `loki_minio_size` — config key controlling the persistent disk allocated to Loki's MinIO instance.
- `ai_enabled` — config toggle for an optional AI layer on top of the monitoring stack; off by default.

## Cross-references

- System Monitoring overview (README.md companion page referenced inline)
- OpenG2P production deployment automation (`openg2p-prod` 3-node install)
- Operations Guide → Alerting section (for filling in alert channel credentials)
- Rancher UI (access point for Grafana)
- Loki (log aggregation backend)
- MinIO (object store used by Loki)
- OpenTelemetry (OTel) collectors
- Grafana (visualisation and alerting frontend)

## Notes for synthesis

- The page explicitly defers installation detail to the deployment documentation at `https://docs.openg2p.org/operations/deployment`; entity pages covering the monitoring stack should point there rather than re-describing install steps.
- The Rancher-federated Grafana access pattern (no standalone hostname, automatic Editor role) is a non-obvious operational detail worth capturing in any entity page on the monitoring stack.
- The `ai_enabled` flag is mentioned but not explained here; the overview page (README.md) likely has more detail — synthesis should cross-check.
