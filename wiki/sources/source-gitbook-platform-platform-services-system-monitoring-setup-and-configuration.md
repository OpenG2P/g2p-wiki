---
title: 'System Monitoring: Setup & Configuration'
type: source
slug: >-
  source-gitbook-platform-platform-services-system-monitoring-setup-and-configuration
sources:
  - >-
    gitbook/platform/platform-services/system-monitoring/setup-and-configuration.md
related:
  - entity-openg2p-deployment
tags:
  - monitoring
  - observability
  - grafana
  - loki
  - deployment
  - configuration
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 039bafe053b012b49664ce114067fffcec1bfd7d2dc84b2ece27a4f62381efb9
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/system-monitoring/setup-and-configuration
---
## Origin

GitBook page at `gitbook/platform/platform-services/system-monitoring/setup-and-configuration.md` — the how-to complement to the System Monitoring README overview.

## Summary

The monitoring stack (OTel collectors, Loki, MinIO, Grafana, alert rules, and dashboards) is installed automatically as part of the `openg2p-prod` Helmfile deployment into an `observability` namespace — no manual installation steps are needed. Pre-install configuration is done via `prod-config.yaml`, with sensible defaults for log retention (7 days), MinIO storage size (50 GiB), and object-store credentials. Alert channels (SMTP email, Slack/Mattermost/Rocket.Chat webhook, Telegram) are included in the stack but remain inert until credentials are explicitly provided. Grafana is accessed through the Rancher UI rather than a direct hostname, and users are authenticated automatically via their Rancher session as Editors.

## Key claims

- The monitoring stack is deployed automatically by the `openg2p-prod` Helmfile; no manual installation is required.
- The Helmfile creates an `observability` namespace and deploys OTel collectors, Loki, MinIO (as Loki's object store), a Grafana Loki datasource, alert rules, and a ready-made dashboard.
- Configuration is provided in `prod-config.yaml` before install; all keys have sensible defaults.
- Default log retention is 168 hours (7 days); default MinIO disk allocation is 50 GiB.
- Alert channels (SMTP, Slack/Mattermost/Rocket.Chat webhook, Telegram) are configured via `prod-config.yaml` but are inert until credentials are filled in.
- An optional AI layer exists (`ai_enabled`, default `false`).
- Grafana is accessed via Rancher UI → cluster → Monitoring → Grafana, not via a standalone hostname.
- Rancher SSO grants automatic Editor access to Grafana — no separate Grafana login is required.
- Bookmarked Grafana URLs must include the full Rancher cluster proxy prefix to resolve correctly.

## Terminology introduced

- `openg2p-prod` — the production Helmfile installation that deploys the full OpenG2P stack including the monitoring sub-stack.
- `observability` namespace — the Kubernetes namespace created by the Helmfile for the monitoring components.
- `prod-config.yaml` — the pre-install configuration file where operators override monitoring defaults.
- `loki_retention_hours` — config key controlling how long logs are retained in Loki (default 168 h).
- `loki_minio_size` — config key for the MinIO PVC size backing Loki object storage (default 50 GiB).
- `ai_enabled` — optional config flag that activates an AI layer on top of the monitoring stack (off by default).

## Cross-references

- System Monitoring overview (README) — this how-to page explicitly defers concepts to that companion page.
- Operations Guide → Alerting section — referenced for filling in alert channel credentials post-install.
- Deployment documentation at docs.openg2p.org/operations/deployment — referenced for the overall production install procedure.
- Rancher UI — the access gateway for Grafana; Rancher session provides SSO into Grafana.
- Loki — log aggregation backend deployed as part of the stack.
- MinIO — object storage backend for Loki, deployed within the same Helmfile.
- Grafana — visualisation and alerting frontend, deployed under `cattle-monitoring-system` namespace.
- OpenTelemetry (OTel) collectors — deployed as part of the observability namespace.

## Notes for synthesis

- The page implies two separate namespaces are involved: `observability` (for Loki/OTel/MinIO) and `cattle-monitoring-system` (for Grafana, inferred from the Rancher proxy URL). Synthesis of an entity or comparison page should clarify whether these are truly separate namespaces or whether the proxy URL is misleading.
- The `ai_enabled` flag is mentioned without any description of what the AI layer does or where it is documented — this is a gap worth tracking.
- No version pins or chart versions are cited; synthesis cannot determine compatibility constraints from this source alone.
