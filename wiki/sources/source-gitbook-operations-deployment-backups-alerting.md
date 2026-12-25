---
title: Alerting — Backup Health Monitoring
type: source
slug: source-gitbook-operations-deployment-backups-alerting
sources:
  - gitbook/operations/deployment/backups/alerting.md
related: []
tags:
  - backup
  - alerting
  - prometheus
  - monitoring
  - operations
  - deployment
  - wal
  - smtp
  - slack
created: 2026-12-25T00:00:00.000Z
updated: 2026-12-25T00:00:00.000Z
confidence: high
source_hash: a1be6850ce7db45b34f7a916f392209eaaf5b670b512e644181a4ba62dc6f922
source_urls:
  - >-
    https://docs.openg2p.org/operations/deployment/infrastructure-setup/backups/alerting
---
## Origin

GitBook page at `gitbook/operations/deployment/backups/alerting.md` — part of the OpenG2P operations / deployment / backups section.

## Summary

This source describes the full alerting stack for OpenG2P backup health monitoring. Prometheus metrics are emitted via textfile collector on the backup host (or optional Pushgateway), and a `PrometheusRule` manifest is applied into Rancher Monitoring (`cattle-monitoring-system`) during `install`. A dead-man's switch alert (`OpenG2PBackupMissed`) fires if no successful backup is recorded in over 26 hours. An independent WAL health probe runs every 5 minutes outside the nightly PostgreSQL backup job. Operator email (SMTP) and Slack (via Alertmanager) are complementary channels: email is configured on the backup host in `smtp.env` and covers daily summaries and script failures; Slack is configured on the platform Alertmanager and covers Prometheus-fired alerts. The source also details configuration pitfalls such as unquoted `SMTP_FROM`, blocked outbound TCP port 25 on AWS, and the distinction between ClusterIP SMTP and an external smarthost.

## Key claims

- Status JSON at `/var/lib/openg2p-backup/.status.json` is the source of truth for per-component last-run / last-drill results.
- Eight distinct alert events are defined, ranging from critical (failed run, missed dead-man, WAL stalled) to warning (stale component, low disk, metrics absent) to informational (daily summary email).
- The `install` command applies `manifests/prometheusrule-backup.yaml.template` into `cattle-monitoring-system` automatically when `monitoring.enabled: true` and `apply_prometheusrule: true`; no manual `kubectl apply` is required.
- Textfile metrics are written under `$backup_repo_root/metrics/` (default `/var/lib/openg2p-backup/metrics/`) and require node_exporter configured with `--collector.textfile.directory` on the backup host.
- The dead-man's switch uses gauge `openg2p_backup_master_last_success_timestamp`; `OpenG2PBackupMissed` fires if the gauge is older than 26 hours.
- `openg2p-backup-wal-health` runs every 5 minutes, SSH-ing to the storage node to measure `pg_wal` size and `pg_stat_archiver`, writing three WAL gauges.
- Email alerting requires `alerting.email_enabled: true` and an `smtp.env` file (mode 0600); `SMTP_FROM` must be quoted when it contains spaces or angle brackets, or bash will raise a syntax error.
- Outbound TCP port 25 is blocked on AWS and many clouds; authenticated smarthost on port 587 is the recommended SMTP path.
- The in-cluster `mail` chart (Exim) uses ClusterIP port 25, which is unreachable from a backup host in a different VPC subnet (172.29.x); a NodePort exposure plus VPC CIDR relay is required to use it for backup emails.
- Slack alerting is not done by backup scripts; it is configured on Rancher Monitoring Alertmanager via `alert_slack_webhook_url` / `alert_slack_channel` in `prod-config.yaml`.
- After a Rancher / rancher-backup upgrade, `install --component rancher --force` must be re-run to restore CRDs, the operator, and `openg2p-resource-set`.
- `MAIL_SENT` in the log confirms handoff to `SMTP_HOST` only — it does not guarantee inbox delivery.
- Cluster / Slack alerts require both a PrometheusRule and a working scrape path; email works from the backup host alone.

## Terminology introduced

- **Dead-man's switch** — alert pattern where `OpenG2PBackupMissed` fires if the success timestamp gauge has not advanced within 26 hours.
- **`openg2p-backup-wal-health`** — independent 5-minute WAL health probe, separate from the nightly `pg` backup job.
- **`cattle-monitoring-system`** — Kubernetes namespace used by Rancher Monitoring where the `PrometheusRule` is applied.
- **PrometheusRule** — Kubernetes CRD (from Rancher Monitoring) that declares alerting rules; applied by `install` from a template.
- **Pushgateway** — optional Prometheus push endpoint for environments where node_exporter cannot scrape the backup host directly.
- **`smtp.env`** — bash-sourced file (mode 0600) holding SMTP credentials; must quote `SMTP_FROM` values containing angle brackets.
- **smarthost** — authenticated SMTP relay (port 587) recommended over direct MX delivery on port 25.
- **`openg2p/smtp` / `mail` chart** — in-cluster Exim-based SMTP chart exposed as ClusterIP port 25.
- **`openg2p_backup_master_last_success_timestamp`** — Prometheus gauge advanced whenever any backup component reports `last_run_result=ok`; anchors the dead-man's switch.
- **`daily-report` cron** — scheduled SMTP summary job (`schedules.daily_report`, default `0 7 * * *`) run on the backup host.

## Cross-references

- Rancher Monitoring (`cattle-monitoring-system`) — receives PrometheusRule manifests and routes alerts to Alertmanager.
- Alertmanager — platform-level component that routes fired Prometheus alerts to Slack and other receivers.
- OpenG2P deployment repository (`openg2p-deployment`) — hosts [`automation/backups/roles/backup-host/smtp.env.example`](https://github.com/OpenG2P/openg2p-deployment/blob/main/automation/backups/roles/backup-host/smtp.env.example) and `alerting/` Alertmanager secret patching patterns.
- PostgreSQL WAL archiving (`pg_stat_archiver`, `pg_wal`) — monitored by the independent WAL health probe.
- RKE2 / Rancher — referenced in operator checklist for Rancher 2.15 / RKE2 1.35 and `rancher-backup` chart version (`110.0.1+up11.0.2`).
- Node exporter — must be configured with `--collector.textfile.directory` on the backup host to expose textfile metrics to Prometheus.

## Notes for synthesis

- The document conflates two separate configuration files (`backup-config.yaml` for email/SMTP and `prod-config.yaml` for Slack/Alertmanager) without clearly stating the relationship between them or where `prod-config.yaml` is managed. Future synthesis should clarify this split.
- The `versions.rancher_backup_chart` key mentioned in the upgrade checklist (`110.0.1+up11.0.2`) is version-specific and may become stale; entity pages should not hard-code it.
- The `alerting/` directory in the deployment repo is referenced for Alertmanager secret patching patterns but not linked directly; synthesis should locate that path in `raw/` and cross-reference.
- No information is given about how the WAL health probe's SSH credentials are managed or rotated — a gap worth flagging in the research queue.
