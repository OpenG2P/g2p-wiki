---
title: Alerting — Backup Health Monitoring
type: source
slug: source-gitbook-operations-deployment-backups-alerting
sources:
  - gitbook/operations/deployment/backups/alerting.md
related: []
tags:
  - operations
  - deployment
  - backups
  - alerting
  - prometheus
  - monitoring
  - smtp
  - slack
created: 2026-09-13T00:00:00.000Z
updated: 2026-09-13T00:00:00.000Z
confidence: high
source_hash: 8213c63bacfccd93816a9bebc7ec96b207a347ee51e49af789bf337a708adab8
source_urls:
  - 'https://docs.openg2p.org/latest/operations/deployment/backups/alerting'
---
## Origin

GitBook page at `gitbook/operations/deployment/backups/alerting.md`, part of the OpenG2P operations / deployment / backups section.

## Summary

This document describes the full alerting stack layered on top of OpenG2P's backup automation: Prometheus rules applied into Rancher Monitoring (`cattle-monitoring-system`), an independent WAL health probe that runs every 5 minutes, SMTP-based email reports for operators without SSH access, and Slack notifications routed through Alertmanager. The canonical state record is a JSON file at `/var/lib/openg2p-backup/.status.json` on the backup host. Email and Prometheus alerting are complementary channels — email works from the backup host alone once SMTP is configured, while Slack and cluster-level paging require the PrometheusRule and a working scrape path. Outbound TCP 25 is frequently blocked on AWS and similar clouds, so the document strongly recommends using an authenticated smarthost on port 587 over the in-cluster mail chart for backup emails.

## Key claims

- Status JSON at `/var/lib/openg2p-backup/.status.json` is the source of truth for per-component last-run and last-drill results.
- `install` applies `manifests/prometheusrule-backup.yaml.template` into `cattle-monitoring-system` automatically when `monitoring.enabled: true` and `monitoring.apply_prometheusrule: true`; no manual `kubectl apply` is required.
- Dead-man's switch: gauge `openg2p_backup_master_last_success_timestamp` advances on any `last_run_result=ok`; alert `OpenG2PBackupMissed` fires if the gauge is older than 26 hours.
- Alert `OpenG2PBackupComponentStale` fires at warning severity when a component hasn't run in more than 48 hours.
- Disk alerts trigger at <25 GiB (warning `OpenG2PBackupDiskLow`) and <10 GiB (critical `OpenG2PBackupDiskCritical`).
- `openg2p-backup-wal-health` runs every 5 minutes, independent of the nightly `pg` backup job, SSHing to the storage node to measure `pg_wal` size and `pg_stat_archiver`.
- Backup scripts do not post to Slack directly; Slack is handled entirely by Rancher Monitoring Alertmanager receiving fired PrometheusRules.
- `MAIL_SENT` in the log indicates the backup host handed the message to the SMTP relay, but does not guarantee inbox delivery — relay logs must be checked if mail is missing.
- The in-cluster OpenG2P `mail` chart exposes ClusterIP port 25 and allows relay only from the pod CIDR by default; the backup host (typically on VPC 172.x) cannot reach ClusterIP DNS and requires either a relay-network addition plus a NodePort exposure, or a 587 smarthost.
- After upgrade, re-running `install` refreshes cron wrappers and re-applies the PrometheusRule; a Rancher/rancher-backup upgrade additionally requires `install --component rancher --force` to restore CRDs and the `openg2p-resource-set`.
- `SMTP_FROM` must be quoted in `smtp.env` when it contains spaces or angle brackets, as the file is sourced by bash; unquoted `<…>` causes a syntax error.

## Terminology introduced

- **Dead-man's switch** — Prometheus alert pattern (`OpenG2PBackupMissed`) that fires when a heartbeat gauge has not advanced within a time window (here 26 hours).
- **`openg2p-backup-wal-health`** — independent 5-minute WAL health probe service, separate from the nightly `pg` backup run.
- **Textfile metrics** — Prometheus metric files written to `$backup_repo_root/metrics/` by the backup scripts and collected by `node_exporter --collector.textfile.directory`.
- **`cattle-monitoring-system`** — Kubernetes namespace where Rancher Monitoring (Prometheus + Alertmanager) runs; the target namespace for the backup PrometheusRule.
- **Pushgateway** — optional Prometheus Pushgateway path for backup hosts not scraped by node_exporter.
- **`smtp.env`** — bash-sourceable file holding SMTP credentials; installed to `/etc/openg2p-backup/smtp.env` on the backup host by `install`.
- **smarthost** — authenticated outbound SMTP relay (port 587 + STARTTLS), recommended over direct MX delivery to avoid TCP 25 blocking.
- **`openg2p-resource-set`** — Rancher Backup CRD resource set restored by `install --component rancher --force` after a Rancher upgrade.

## Cross-references

- Rancher Monitoring stack (`cattle-monitoring-system` namespace, Prometheus, Alertmanager)
- OpenG2P backup automation (`openg2p-backup.sh`, nightly `pg` job, `openg2p-backup-run`)
- OpenG2P `mail` chart (`openg2p/smtp`) — in-cluster Exim SMTP service
- Rancher Backup operator and CRDs
- RKE2 (version reference: 1.35+ for `rancher_backup_chart` version `110.0.1+up11.0.2` or newer)
- Node exporter (textfile collector)
- Prometheus Pushgateway

## Notes for synthesis

- The document covers only the alerting layer; the backup scripts, schedule configuration, and drill procedures are described in sibling pages not included here — synthesis of the broader backup entity should draw those in.
- The SMTP smarthost guidance (port 587 preferred) is a practical operational constraint driven by cloud provider TCP 25 blocking, not an OpenG2P architectural decision — worth noting in any operator-facing entity or playbook page for deployments.
- Slack alerting is entirely delegated to Alertmanager; the backup config keys (`alert_slack_webhook_url`, `alert_slack_channel`) appear in `prod-config.yaml`, not `backup-config.yaml` — this split between configs may be a source of confusion for operators.
