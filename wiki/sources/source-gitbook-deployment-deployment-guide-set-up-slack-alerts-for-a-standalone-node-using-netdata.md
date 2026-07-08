---
title: Set Up Slack Alerts for a Standalone Node using Netdata
type: source
slug: >-
  source-gitbook-deployment-deployment-guide-set-up-slack-alerts-for-a-standalone-node-using-netdata
sources:
  - >-
    gitbook/deployment/deployment-guide/set-up-slack-alerts-for-a-standalone-node-using-netdata.md
related:
  - entity-openg2p-deployment
tags:
  - deployment
  - monitoring
  - netdata
  - slack
  - alerts
  - standalone
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: f9b2db1e963988b8d801c77a2e3447aebfbfbb8c95cc8d63761fa5363d951418
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/deployment-guide/set-up-slack-alerts-for-a-standalone-node-using-netdata
---
## Origin

GitBook page at `gitbook/deployment/deployment-guide/set-up-slack-alerts-for-a-standalone-node-using-netdata.md`, part of the OpenG2P deployment guide series.

## Summary

This source is a step-by-step operational guide for installing and configuring Netdata on a standalone VM to send Slack alerts. It covers the full lifecycle: installing Netdata via its kickstart script, configuring Slack webhook-based notifications, defining a disk usage alarm threshold, restarting the service to apply changes, and testing alert delivery. An uninstall procedure is also provided. The guide is procedural and environment-specific, targeting sysadmins managing individual nodes rather than Kubernetes clusters.

## Key claims

- Netdata is installed via a single `wget`-piped kickstart script from `get.netdata.cloud`.
- Slack notifications are enabled by setting `SEND_SLACK="YES"` and a `SLACK_WEBHOOK_URL` in `/etc/netdata/health_alarm_notify.conf` (or `/opt/netdata/etc/netdata/health_alarm_notify.conf`).
- The default Slack recipient channel is configured via `DEFAULT_RECIPIENT_SLACK`.
- The example disk usage alarm warns at >90% and raises a critical at >95% utilization, checked every 1 minute.
- Alert delivery can be tested with `/usr/libexec/netdata/plugins.d/alarm-notify.sh test`.
- Netdata is managed as a `systemd` service (`systemctl restart netdata`).
- Uninstall uses the same kickstart script with the `--uninstall` flag.

## Terminology introduced

- **Netdata** — open-source real-time monitoring tool used for system/application performance metrics and health alarms.
- **kickstart script** — Netdata's official installer script fetched from `get.netdata.cloud`.
- **health_alarm_notify.conf** — Netdata configuration file controlling notification channels including Slack.
- **health.d/disk_usage.conf** — Netdata alarm definition file for disk space utilization.
- **SEND_SLACK / SLACK_WEBHOOK_URL / DEFAULT_RECIPIENT_SLACK** — the three config keys required to enable Slack notifications in Netdata.

## Cross-references

- The guide cross-links to a companion page for setting up Slack alerts on a Kubernetes cluster (referenced as a separate deployment guide).
- Relates to the broader OpenG2P deployment guide series covering standalone node operations.

## Notes for synthesis

- This guide is purely operational/procedural; it does not describe any OpenG2P-specific business logic or data model. It belongs to the deployment operations layer.
- The companion Kubernetes cluster alert guide is referenced by URL but not ingested here; synthesis should note the gap if a Kubernetes equivalent source page is absent.
- The example disk alarm config contains a literal environment label (`ENV: sandbox`) which is environment-specific and should not be treated as a production default.
