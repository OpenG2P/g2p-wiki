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
  - configuration
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: b4d0fbe9eab0e69636c2c293377ccd5fd559d776877c0ad4c434340bcc5ca2d7
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/system-monitoring/setup-and-configuration
---
## Origin

GitBook page at `gitbook/platform/platform-services/system-monitoring/setup-and-configuration.md`, the how-to companion to the System Monitoring overview README.

## Summary

The monitoring stack (OTel collectors, Loki, MinIO, Grafana, alert rules, and dashboards) is deployed automatically into the `observability` namespace by the infrastructure Helmfile — no manual installation steps are required for either single-node (`openg2p-single-node.sh`) or multi-node production (`openg2p-prod`) installs. Configuration is provided pre-install via `prod-config.yaml` (multi-node) or `single-node-config.yaml` (sandbox), with sensible defaults for all keys. Alert channels (SMTP, Slack/Mattermost/Rocket.Chat webhook, Telegram) are declared in config but remain inert until credentials are supplied. Grafana is accessed through the Rancher UI proxy path — not on its own hostname — and authenticates automatically via the Rancher session as an Editor role.

## Key claims

- The monitoring stack is installed automatically as part of infrastructure deployment; no manual steps are needed.
- Both single-node and multi-node production installs provision the full observability stack via Helmfile into the `observability` namespace.
- Log retention defaults to 168 hours (7 days) via `loki_retention_hours`.
- Loki object storage (MinIO) defaults to 50 GiB (`loki_minio_size`).
- Three alert channels are supported: SMTP email (`alert_smtp_*`), Slack/Mattermost/Rocket.Chat (`alert_slack_webhook_url`), and Telegram (`alert_telegram_bot_token` / `alert_telegram_chat_id`); all are blank by default and inert until credentials are filled.
- An optional AI layer exists (`ai_enabled`) and is off by default.
- Grafana is accessed via Rancher UI → cluster → Monitoring → Grafana; it is not exposed on its own hostname.
- Authentication into Grafana is automatic via the Rancher session; users are granted Editor role with no separate Grafana login.
- The Rancher proxy path for this stack is `…/api/v1/namespaces/cattle-monitoring-system/services/http:rancher-monitoring-grafana:80/proxy/`; appending `/k8s/clusters/local` is explicitly called out as incorrect.

## Terminology introduced

- `observability` namespace — the Kubernetes namespace created by the infra Helmfile to host the monitoring stack.
- `prod-config.yaml` — pre-install configuration file for multi-node production deployments.
- `single-node-config.yaml` — pre-install configuration file for sandbox/single-node deployments.
- `loki_retention_hours` — config key controlling how long logs are retained in Loki.
- `loki_minio_size` — config key controlling the disk allocation for Loki's MinIO object store.
- `ai_enabled` — config flag to enable an optional AI layer on top of the monitoring stack.

## Cross-references

- System Monitoring overview (README) — the conceptual companion document this page defers to for concepts.
- OpenG2P infrastructure deployment (`openg2p-single-node.sh`, `openg2p-prod`) — the install scripts that trigger automatic monitoring stack provisioning.
- Operations Guide → Alerting — where alert channel credential configuration is documented.
- Loki — the log aggregation backend deployed as part of the stack.
- MinIO — the object store backing Loki log retention.
- Grafana — the dashboarding and alerting UI, accessed via Rancher proxy.
- OTel (OpenTelemetry) collectors — the telemetry collection layer deployed alongside Loki and Grafana.
- Rancher — the cluster management platform through which Grafana is accessed and which provides SSO into Grafana.

## Notes for synthesis

- The `ai_enabled` flag is mentioned without any description of what the AI layer does — this is a gap worth flagging in the research queue or in a synthesis note for the monitoring entity page.
- Grafana access being gated behind Rancher UI (no standalone hostname) is a notable operator UX constraint that could surprise implementers; worth surfacing in any entity or playbook page covering observability.
- The auto-generated `loki_minio_root_password` implies some infrastructure secret management mechanism but the source does not describe where or how generated secrets are stored — gap for the entity synthesis pass.
