---
title: 'Backup Alerting — Prometheus, WAL Probe, Email, and Slack'
type: source
slug: source-gitbook-operations-deployment-backups-alerting
sources:
  - gitbook/operations/deployment/backups/alerting.md
related: []
tags:
  - backups
  - alerting
  - prometheus
  - monitoring
  - smtp
  - slack
  - wal
  - operations
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: high
source_hash: 9a3571ab1d700de9459062b591a504a758e78f09ae44b6772003d8a54affdbbe
source_urls:
  - 'https://docs.openg2p.org/latest/operations/deployment/backups/alerting'
---
## Origin

GitBook page at `gitbook/operations/deployment/backups/alerting.md`, part of the OpenG2P operations / deployment / backups section.

## Summary

This page documents how the OpenG2P backup automation emits health signals and notifies operators. It covers four complementary channels: Prometheus metrics written as textfiles on the backup host (consumed by node_exporter or Pushgateway), a PrometheusRule applied into Rancher Monitoring's `cattle-monitoring-system` namespace, an independent WAL health probe that runs every five minutes outside the nightly backup job, and SMTP-based email reports for operators without cluster access. Slack notifications are delivered via Alertmanager routing the same PrometheusRules — the backup scripts themselves do not post to Slack. A `.status.json` file at `/var/lib/openg2p-backup/.status.json` is the authoritative record of per-component last-run and last-drill results. The page also covers SMTP configuration pitfalls (especially outbound TCP 25 being blocked on AWS) and provides a test checklist for verifying each channel end-to-end.

## Key claims

- Alert names for the seven monitored conditions are: `OpenG2PBackupRunFailed`, `OpenG2PBackupMissed`, `OpenG2PBackupComponentStale`, `OpenG2PBackupDiskLow`, `OpenG2PBackupDiskCritical`, `OpenG2PBackupMetricsAbsent`, and `OpenG2PWAL*` variants.
- The dead-man's switch is implemented via the `openg2p_backup_master_last_success_timestamp` gauge; `OpenG2PBackupMissed` fires if the gauge is older than 26 hours.
- `install` automatically applies `manifests/prometheusrule-backup.yaml.template` into `cattle-monitoring-system` when `monitoring.enabled: true` and `apply_prometheusrule: true`; no manual `kubectl apply` is required.
- Prometheus metrics are written as textfiles under `$backup_repo_root/metrics/` (default `/var/lib/openg2p-backup/metrics/`) and require node_exporter's `--collector.textfile.directory` to be pointed at that path, or a Pushgateway URL configured as `monitoring.pushgateway_url`.
- `openg2p-backup-wal-health` runs every 5 minutes independently of `pg` backup runs, SSHes to the storage node, and writes three gauges: `openg2p_pg_wal_size_bytes`, `openg2p_pg_archiver_failed_count`, `openg2p_pg_archiver_last_archive_age_seconds`.
- SMTP configuration lives in `~/.openg2p/keystore/smtp.env` (sourced by bash); `SMTP_FROM` must be quoted when it contains angle brackets to avoid a shell syntax error.
- On AWS and many clouds, outbound TCP 25 is blocked; the recommended approach is an authenticated smarthost on port 587 (`SMTP_STARTTLS=true`).
- The in-cluster `mail` chart (Exim, `openg2p/smtp`) listens on ClusterIP port 25 and by default relays only from the pod CIDR; the backup host on the VPC cannot reach ClusterIP DNS and requires a NodePort exposure plus explicit relay-network inclusion.
- Slack alerting is configured on Rancher Monitoring Alertmanager via `alert_slack_webhook_url` and `alert_slack_channel` in `prod-config.yaml`; the backup scripts themselves never post to Slack.
- Email alerts fire from backup host SMTP alone; Prometheus/Slack alerts require both the PrometheusRule and an active scrape path.
- `MAIL_SENT` in logs means the backup host handed the message to `SMTP_HOST`, not that the recipient inbox received it.

## Terminology introduced

- **Dead-man's switch** — alert pattern (`OpenG2PBackupMissed`) that fires when a success heartbeat gauge has not advanced within a threshold window (26 h).
- **`openg2p-backup-wal-health`** — independent systemd unit / cron running WAL archive health checks every 5 minutes.
- **PrometheusRule** — Kubernetes CRD in `cattle-monitoring-system` that encodes all `OpenG2PBackup*` and `OpenG2PWAL*` alert expressions.
- **Textfile metrics** — Prometheus exposition format files written by the backup script and read by node_exporter's `--collector.textfile.directory`.
- **`smtp.env`** — bash-sourced environment file holding SMTP credentials; kept at `~/.openg2p/keystore/smtp.env` (mode 0600).
- **`cattle-monitoring-system`** — Rancher Monitoring namespace where backup PrometheusRules and Alertmanager are deployed.
- **`daily-report` cron** — scheduled SMTP summary of `.status.json` sent to operators (default `0 7 * * *`).

## Cross-references

- Rancher Monitoring / Prometheus (platform monitoring stack)
- Alertmanager (for Slack receiver routing)
- node_exporter (textfile collector on backup host)
- Pushgateway (optional alternative to node_exporter scrape)
- OpenG2P `mail` chart (`openg2p/smtp`, Exim-based in-cluster SMTP)
- `backup-config.yaml` (backup automation configuration)
- `prod-config.yaml` (production automation configuration with Slack webhook)
- `manifests/prometheusrule-backup.yaml.template` (PrometheusRule template applied by `install`)
- `automation/backups/roles/backup-host/smtp.env.example` (SMTP credential template)

## Notes for synthesis

- The alerting page deliberately splits alert channels by topology: email works from the backup host alone; Slack/Prometheus alerts require cluster-side scrape. This distinction is operationally significant and should be surfaced in any entity or playbook covering backup operations.
- The in-cluster `mail` chart workaround (NodePort + relay-network expansion) is a known operational complexity; a synthesis pass covering backup deployment should flag it as a common pitfall.
- No entity page currently exists for the backup automation system itself; this source (along with other `backups/` pages) warrants creating one.
