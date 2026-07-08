---
title: 'Source: Alerting for Backup Health (Phase 2)'
type: source
slug: source-gitbook-operations-deployment-backups-alerting
sources:
  - gitbook/operations/deployment/backups/alerting.md
related:
  - entity-openg2p-deployment
tags:
  - backup
  - alerting
  - operations
  - deployment
  - prometheus
  - on-prem
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: db46f3aacb880218ebe7121047c7e42fc3e61615d09bd2e3b894d7111dfe7101
source_urls:
  - 'https://docs.openg2p.org/latest/operations/deployment/backups/alerting'
---
## Origin

GitBook page at `gitbook/operations/deployment/backups/alerting.md`, part of the OpenG2P operations / deployment / backups section.

## Summary

The v1 OpenG2P backup automation has no built-in alerting; operators must manually inspect `.status.json` or run `openg2p-backup.sh status`. This page defines what events require alerting and catalogues five candidate mechanisms for adding alerting in a future Phase 2, targeting on-prem and air-gapped government deployments. The recommended default is a Prometheus textfile collector integrated with the cluster's existing Prometheus + Grafana stack. Simpler alternatives (msmtp/cron MAILTO, webhook) and more capable ones (Healthchecks.io, Rancher Alerting v2) are described with their trade-offs. The document explicitly advises deferring Phase 2 until the platform has been in production for at least a quarter, to avoid alert fatigue from poorly scoped rules.

## Key claims

- v1 backup automation writes run status to `/var/lib/openg2p-backup/.status.json` and `/var/log/openg2p-backup.log`; no automated alerting is implemented.
- Six alert conditions are defined: run failure, two consecutive run failures (same component), drill failure, drill not run in >10 days, backup repo disk usage >85%, and pgBackRest WAL archive lag >15 minutes.
- The first four conditions can be derived from `.status.json`; disk usage and WAL-lag require separate probes.
- Prometheus textfile collector (via `node_exporter --collector.textfile.directory`) is the recommended default because it piggybacks on existing cluster infra, works air-gapped, and requires no external services.
- Two PrometheusRule alerts are provided: `BackupRunFailed` (status == 0 for 5m) and `BackupRunStale` (no success in 48h).
- Healthchecks.io (self-hosted) covers both job-failed and job-didn't-run liveness scenarios but adds a web service to maintain.
- msmtp + cron `MAILTO` requires zero new infrastructure when a mail relay exists but is noisy and easy to ignore.
- Slack/Teams webhook alerting is typically unsuitable for air-gapped government deployments due to outbound internet dependency.
- Rancher Alerting v2 is only useful for backup-health warnings, not "cluster is gone" scenarios.
- Interim recommended practice until Phase 2: manual `status` check every Monday, log review after deploys, `drill` run after major upgrades.

## Terminology introduced

- `run_result` — per-component field in `.status.json` indicating last backup run outcome.
- `drill_result` — per-component field in `.status.json` indicating last restore-drill outcome.
- Prometheus textfile collector — `node_exporter` mechanism to expose custom metrics from `.prom` files on disk.
- `BackupRunFailed` / `BackupRunStale` — named PrometheusRule alert identifiers defined in this document.
- Phase 2 — the planned future iteration of backup automation that adds alerting.

## Cross-references

- OpenG2P backup automation script (`openg2p-backup.sh`)
- pgBackRest (WAL archiving component)
- Prometheus + Grafana (cluster monitoring stack)
- Rancher Alerting v2
- Healthchecks.io (self-hostable ping-based alerting)
- node_exporter (Prometheus community exporter)

## Notes for synthesis

The document is framed as future work (Phase 2) and contains no code merged into the backup script itself — the PrometheusRule YAML and wrapper scripts are illustrative samples, not deployed artefacts. Any entity page covering the backup subsystem should note that alerting is unimplemented in v1 and point here for the candidate designs. The advice to defer alerting until after a production quarter reflects an operational philosophy worth capturing in any deployment playbook.
