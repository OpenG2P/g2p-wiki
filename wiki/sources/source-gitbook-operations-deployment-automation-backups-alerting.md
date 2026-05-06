---
title: Alerting on Backup Health (Phase 2)
type: source
slug: source-gitbook-operations-deployment-automation-backups-alerting
sources:
  - gitbook/operations/deployment/automation/backups/alerting.md
related: []
tags:
  - backup
  - alerting
  - monitoring
  - prometheus
  - air-gapped
  - operations
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: db46f3aacb880218ebe7121047c7e42fc3e61615d09bd2e3b894d7111dfe7101
source_urls:
  - >-
    https://docs.openg2p.org/latest/operations/deployment/automation/backups/alerting
---
## Origin

GitBook page at `gitbook/operations/deployment/automation/backups/alerting.md`, part of the OpenG2P operations/deployment/automation/backups section.

## Summary

The v1 backup automation has no built-in alerting; operators must manually inspect `/var/lib/openg2p-backup/.status.json` or run `./openg2p-backup.sh status` and `./openg2p-backup.sh drill`. This page catalogues five candidate alerting mechanisms for Phase 2, targeting on-prem and air-gapped government deployments. The recommended default is the Prometheus textfile collector because it reuses existing cluster infrastructure and works offline. The page advises deferring Phase 2 until the platform has been in production for at least a quarter, to avoid building alerts before failure modes are understood. An interim manual inspection practice is prescribed for the gap period.

## Key claims

- v1 backup automation writes status to `/var/lib/openg2p-backup/.status.json` and `/var/log/openg2p-backup.log`; no automated alerting exists.
- Six distinct alert conditions are identified: `run_result` failure, two consecutive run failures for the same component, `drill_result` failure, drill not run for >10 days, backup repo disk usage >85%, and pgBackRest WAL archive lag >15 min.
- The first four alert conditions can be read directly from `.status.json`; disk usage and WAL-lag alerts require separate probes.
- Prometheus textfile collector (via `node_exporter --collector.textfile.directory`) is the recommended default because it piggybacks on existing infra and works air-gapped.
- Two PrometheusRule alert definitions are provided: `BackupRunFailed` (expr: `openg2p_backup_run_status == 0`, for 5m, severity warning) and `BackupRunStale` (expr: `time() - openg2p_backup_run_timestamp_seconds > 86400 * 2`, severity warning).
- Healthchecks.io (self-hostable, sqlite-backed) can catch both job failures and missed executions via UUID ping URLs.
- `msmtp + cron MAILTO` is the simplest option but is noisy and prone to alert fatigue.
- Slack/Teams webhook alerting depends on outbound HTTPS and is typically not permitted in air-gapped government deployments.
- Rancher Alerting v2 reuses existing cluster notifier config but cannot alert when the cluster itself is down.
- Phase 2 alerting should land only after at least one quarter of production operation to avoid premature alert design.
- Interim manual practice: run `./openg2p-backup.sh status` every Monday, review logs after production deploys, and run `./openg2p-backup.sh drill` after major upgrades.
- If a customer mandates day-one alerting, Prometheus textfile collector (option 1) is the recommended starting point.

## Terminology introduced

- `run_result` — field in `.status.json` recording the outcome of the most recent backup run for a component.
- `drill_result` — field in `.status.json` recording the outcome of the most recent restore drill for a component.
- `openg2p_backup_run_status` — Prometheus gauge metric (1=ok, 0=fail) written per backup component by the textfile collector approach.
- `openg2p_backup_run_timestamp_seconds` — Prometheus gauge metric recording the Unix timestamp of the last successful backup run per component.
- `BackupRunFailed` / `BackupRunStale` — proposed PrometheusRule alert names for Phase 2.
- Textfile collector — `node_exporter` feature that scrapes `.prom` files from a nominated directory, enabling custom metrics without a push gateway.

## Cross-references

- OpenG2P backup automation script (`openg2p-backup.sh`) — the v1 tool whose alerting gap this page addresses.
- pgBackRest — used for PostgreSQL WAL archiving; WAL archive lag is one of the six alert conditions.
- Prometheus + Grafana — existing cluster monitoring stack; recommended foundation for Phase 2 alerting.
- Rancher — cluster management layer; Rancher Alerting v2 is one of the five candidate mechanisms.
- Healthchecks.io — self-hostable liveness-check service proposed as an alternative mechanism.
- node_exporter — Prometheus component to be deployed on the backup host for textfile collection.

## Notes for synthesis

- This page is explicitly scoped to Phase 2 (not yet implemented); no alerting is live in v1. Entity pages for backup automation should note the absence of built-in alerting until Phase 2 ships.
- The air-gapped constraint rules out Slack/Teams webhook for the primary government use case; synthesis passes covering air-gapped deployments should flag this.
- The `.prom` metric format and PrometheusRule YAML are illustrative examples from the source, not shipped configuration — treat them as design proposals, not implemented artefacts.
