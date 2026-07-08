---
title: Implement Backup with Barman
type: source
slug: source-gitbook-deployment-deployment-guide-implement-backup-with-barman
sources:
  - gitbook/deployment/deployment-guide/implement-backup-with-barman.md
related:
  - entity-openg2p-deployment
tags:
  - deployment
  - backup
  - postgresql
  - barman
  - disaster-recovery
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: de0d780cacd35fe83aa8a0febc483d40ba52b6ef6f3cd4efca81029668832138
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/deployment-guide/implement-backup-with-barman
---
## Origin

GitBook page at `gitbook/deployment/deployment-guide/implement-backup-with-barman.md`, part of the OpenG2P deployment guide series.

## Summary

This guide documents how to set up Barman for PostgreSQL backup and recovery in an OpenG2P deployment context. The architecture places Barman on a dedicated server (server-b) with PostgreSQL running on a separate host (server-a, an EC2 instance), connected via SSL and bidirectional SSH trust. The guide covers WAL archiving configuration, base backup creation, and a full recovery test cycle. A notable operational lesson emerges from the recovery test: restoring a database reverts PostgreSQL credentials to the backup snapshot state, causing a credential mismatch with application Kubernetes secrets that must be manually resolved after recovery.

## Key claims

- Barman provides WAL archiving, point-in-time recovery, and data consistency guarantees that simple cron-based backup solutions do not.
- The reference architecture uses `backup_method = rsync` with `archiver = on` and gzip compression, with a 7-day recovery window retention policy.
- Bidirectional SSH trust must be established between `postgres@server-a` and `barman@server-b` for WAL shipping and base backup triggering.
- WAL archiving uses `rsync` via PostgreSQL's `archive_command` parameter; a single missing or corrupted WAL file will cause recovery to fail.
- A registry Helm chart was deployed to Kubernetes connected to the Barman-managed PostgreSQL instance as the test application.
- After database recovery, PostgreSQL credentials revert to the backup-time state, causing credential mismatch with application Kubernetes secrets (Odoo in this case); the fix is to update the PostgreSQL user password to match the value in Kubernetes secrets and restart application pods.
- Recovery is initiated from server-b using `barman recover server-a <BACKUP_ID> /var/lib/postgresql/18/main --remote-ssh-command "ssh postgres@server-a"`; PostgreSQL must be manually restarted after recovery completes.

## Terminology introduced

- **Barman** — PostgreSQL backup and recovery manager; runs on a dedicated backup server.
- **WAL archiving** — continuous shipping of Write-Ahead Log files from PostgreSQL to the Barman server; foundation for point-in-time recovery.
- **Base backup** — full binary copy of the PostgreSQL data directory; WAL files are applied on top during restore.
- **Recovery window** — Barman retention policy unit; `RECOVERY WINDOW OF 7 days` retains enough backups to restore to any point in the last 7 days.
- **server-a / server-b** — guide's naming convention for PostgreSQL host and Barman host respectively.

## Cross-references

- OpenG2P registry Helm chart (used as the test application deployed against the backed-up PostgreSQL instance)
- Odoo application (the application layer whose Kubernetes secrets must be synchronised with PostgreSQL credentials after recovery)
- Kubernetes (cluster where the registry Helm chart is deployed; `kubectl` commands used for credential synchronisation and pod management)
- Amazon EC2 (hosting the PostgreSQL server in the reference architecture)

## Notes for synthesis

- The credential mismatch problem after recovery is a concrete operational pitfall specific to Kubernetes-deployed applications backed by external PostgreSQL — worth surfacing in any deployment or operations playbook.
- The guide uses PostgreSQL 18 in the recovery path (`/var/lib/postgresql/18/main`) which is noteworthy given PostgreSQL 18 is not yet GA as of the knowledge cutoff; this may be a typo for an earlier version.
- No mention of monitoring, alerting, or scheduled backup verification — gap for an operations-focused synthesis pass.
- The guide conflates Barman setup instructions (generic) with OpenG2P-specific deployment observations; synthesis should separate the two when building an operations playbook.
