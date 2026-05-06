---
title: Set Up Slack Alerts for a Standalone Node using Netdata
type: source
slug: >-
  source-gitbook-deployment-deployment-guide-set-up-slack-alerts-for-a-standalone-node-using-netdata
sources:
  - >-
    gitbook/deployment/deployment-guide/set-up-slack-alerts-for-a-standalone-node-using-netdata.md
related: []
tags:
  - deployment
  - monitoring
  - netdata
  - slack
  - alerts
  - standalone-node
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: f9b2db1e963988b8d801c77a2e3447aebfbfbb8c95cc8d63761fa5363d951418
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/deployment-guide/set-up-slack-alerts-for-a-standalone-node-using-netdata
---
## Origin

GitBook deployment guide at `gitbook/deployment/deployment-guide/set-up-slack-alerts-for-a-standalone-node-using-netdata.md`.

## Summary

This guide provides a step-by-step procedure to install and configure Netdata on a standalone VM and wire it to send health alerts to a Slack channel. Netdata is installed via a kickstart shell script, then configured to use a Slack incoming webhook URL for notifications. A disk usage alarm template is provided as a concrete example, with warn/crit thresholds at 90% and 95% respectively. The guide covers installation, Slack notification configuration, disk alert customisation, service restart, alert testing, and uninstallation.

## Key claims

- Netdata is installed using `wget -O /tmp/netdata-kickstart.sh https://get.netdata.cloud/kickstart.sh && sh /tmp/netdata-kickstart.sh`.
- Slack notifications are enabled by setting `SEND_SLACK="YES"`, `SLACK_WEBHOOK_URL`, and `DEFAULT_RECIPIENT_SLACK` in `/etc/netdata/health_alarm_notify.conf` (edited via `sudo ./edit-config health_alarm_notify.conf`).
- The config directory is `/etc/netdata` or `/opt/netdata/etc/netdata` depending on install method.
- Disk usage alarms are configured in `health.d/disk_usage.conf`; the example template warns at >90% and raises critical at >95% disk utilisation, checked every 1 minute.
- Alert delivery can be tested by running `/usr/libexec/netdata/plugins.d/alarm-notify.sh test`.
- Netdata is uninstalled by re-running the kickstart script with the `--uninstall` flag.
- Further Netdata documentation is available at `https://learn.netdata.cloud/docs/netdata-agent/installation/linux/`.

## Terminology introduced

- **Netdata** — open-source real-time monitoring tool used here for system health alerting on standalone VMs.
- **health_alarm_notify.conf** — Netdata configuration file controlling notification channels including Slack.
- **health.d/disk_usage.conf** — Netdata alarm definition file for disk space utilisation thresholds.
- **Slack Incoming Webhook** — Slack integration mechanism used to receive Netdata alarm notifications.

## Cross-references

- Slack webhook creation is cross-referenced to a separate guide for Kubernetes cluster Slack alerts (distinct from this standalone-node guide).

## Notes for synthesis

- The link provided for creating a Slack webhook points to the Kubernetes cluster Slack alert guide (`set-up-slack-alerts-for-a-kubernetes-cluster`), not an external Slack documentation page — the webhook creation steps are not reproduced here.
- The disk alert example includes `ENV: sandbox` in the info field, which appears to be a placeholder specific to a sandbox environment rather than a production-ready default.
- No mention of Netdata Cloud integration or authentication tokens; this covers only the self-hosted agent with local config.
