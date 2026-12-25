---
title: Set Up Slack Alerts for a Kubernetes Cluster
type: source
slug: >-
  source-gitbook-deployment-deployment-guide-set-up-slack-alerts-for-a-kubernetes-cluster
sources:
  - >-
    gitbook/deployment/deployment-guide/set-up-slack-alerts-for-a-kubernetes-cluster.md
related:
  - entity-openg2p-deployment
tags:
  - deployment
  - kubernetes
  - alerting
  - slack
  - prometheus
  - alertmanager
  - monitoring
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 2353167d4510eee86f81240339427e39869eb581b49a885a9af9c5de35871671
source_urls:
  - https://docs.openg2p.org/operations/deployment/deployment-guide/set-up-slack-alerts-for-a-kubernetes-cluster
---
## Origin

GitBook page at `gitbook/deployment/deployment-guide/set-up-slack-alerts-for-a-kubernetes-cluster.md`, part of the OpenG2P deployment guide series.

## Summary

This guide describes how to configure Slack alerting for a Kubernetes cluster using Prometheus Alertmanager. It distinguishes between the production automation path — where Prometheus, Alertmanager, and Grafana Loki are pre-installed and notification channels are activated by setting keys in `prod-config.yaml` — and a legacy manual path for self-managed deployments. The automated path supports Slack, email (SMTP), and Telegram; any channel left unconfigured stays inactive. The manual path involves creating a Slack incoming webhook, cloning the `openg2p-deployment` alerting repository, editing `alertmanager.yaml` with the webhook URL and channel, optionally adding custom alert rules, and running `install.sh` to apply the configuration.

## Key claims

- In production deployments using OpenG2P infrastructure automation, Prometheus + Alertmanager (metrics) and Grafana Loki (logs) are installed with alert rules preconfigured; operators only need to set keys in `prod-config.yaml`.
- Three notification channels are supported via `prod-config.yaml` keys: Slack (`alert_slack_webhook_url`, `alert_slack_channel`), Email/SMTP (`alert_smtp_smarthost`, `alert_smtp_from`, `alert_smtp_username`, `alert_smtp_password`, `alert_smtp_to`), and Telegram (`alert_telegram_bot_token`, `alert_telegram_chat_id`).
- Log-based alerts using Loki LogQL rules route through the same Alertmanager instance.
- The manual/legacy path requires cloning `https://github.com/OpenG2P/openg2p-deployment/tree/main/alerting`, editing `alertmanager.yaml`, and running `install.sh`.
- Prometheus and Alertmanager are included by default when `cattle-monitoring-system` is installed on the cluster.
- Custom alert rules can be found under the `custom-alerts` directory in the alerting repository.
- The `Watchdog` alert is routed to a null receiver (suppressed) in the default configuration.

## Terminology introduced

- `prod-config.yaml` — the operator-facing configuration file used to activate notification channels in the automation path; editing it and re-running the compute stage applies changes without touching `alertmanager.yaml` directly.
- `cattle-monitoring-system` — the Rancher-provided monitoring package that bundles Prometheus and Alertmanager with default alerting rules.
- `patch-cluster-name.yaml` — a configuration file in the alerting repository where the cluster name is set.
- `install.sh` — the shell script in the alerting repository that applies the Alertmanager configuration to the cluster.

## Cross-references

- Prometheus (metrics collection and alert rule evaluation)
- Alertmanager (alert routing and notification dispatch)
- Grafana Loki (log aggregation with LogQL-based alert rules)
- Rancher (`cattle-monitoring-system` monitoring package)
- OpenG2P deployment repository (`openg2p-deployment`, alerting subdirectory)

## Notes for synthesis

- The guide explicitly marks the manual procedure as the "legacy / self-managed" path, signalling that the automation path is the production norm. Entity or deployment pages should reflect this distinction.
- The three supported notification channels (Slack, Email, Telegram) and their exact `prod-config.yaml` key names are authoritative config-surface details worth surfacing in any deployment entity page.
- No version pins are given for Prometheus, Alertmanager, or Loki — synthesis passes cannot assume specific versions.

## Links in the source

- [repository](https://github.com/OpenG2P/openg2p-deployment/tree/main/alerting)
