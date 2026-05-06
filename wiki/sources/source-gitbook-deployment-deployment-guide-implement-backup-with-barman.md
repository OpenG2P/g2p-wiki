---
title: Implement Backup with Barman
type: source
slug: source-gitbook-deployment-deployment-guide-implement-backup-with-barman
sources:
  - gitbook/deployment/deployment-guide/implement-backup-with-barman.md
related: []
tags:
  - deployment
  - backup
  - postgresql
  - barman
  - disaster-recovery
  - wal-archiving
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: de0d780cacd35fe83aa8a0febc483d40ba52b6ef6f3cd4efca81029668832138
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/deployment-guide/implement-backup-with-barman
---
## Origin

GitBook page at `gitbook/deployment/deployment-guide/implement-backup-with-barman.md`, part of the OpenG2P deployment guide series.

## Summary

This source describes how to set up Barman for PostgreSQL backup and point-in-time recovery in an OpenG2P deployment context. The architecture places Barman on a dedicated backup server (server-b) with PostgreSQL running on an EC2 instance (server-a), connected via SSL and mutual SSH trust. The guide covers WAL archiving configuration, base backup creation, and a full recovery test cycle. A notable post-recovery issue is documented: restoring a PostgreSQL backup reverted credentials, causing the Odoo application (used by the registry) to fail authentication until passwords were manually re-synchronised between PostgreSQL and Kubernetes secrets.

## Key claims

- Barman is preferred over cron-based backups because it ensures data consistency, manages WAL archiving continuously, and supports point-in-time recovery.
- The reference architecture has Barman installed on a local/dedicated server-b and PostgreSQL on an Amazon EC2 instance (server-a), with SSL securing the connection.
- Mutual SSH trust is required between `postgres@server-a` and `barman@server-b` for WAL shipping and remote base backups.
- Barman is installed via `sudo apt-get install barman barman-cli`; the install creates the `barman` system user automatically.
- The `/etc/barman.conf` global section sets `backup_method = rsync`, `compression = gzip`, `reuse_backup = link`, and `archiver = on`.
- Per-server configuration defines `retention_policy = RECOVERY WINDOW OF 7 days` and `wal_retention_policy = main`.
- WAL archiving on server-a is enabled by setting `archive_mode = on` and `archive_command` (rsync to `streaming_wals_directory` on server-b) in `postgresql.conf`.
- A base backup is triggered from server-b with `barman backup server-a`; output includes backup ID, timestamp, and size.
- Recovery is performed from server-b using `barman recover server-a <BACKUP_ID> /var/lib/postgresql/18/main --remote-ssh-command "ssh postgres@server-a"`, after which PostgreSQL must be manually restarted.
- After recovery, a credential mismatch between restored PostgreSQL user passwords and Kubernetes secrets caused Odoo pod redirect loops and startup failures.
- Resolution required identifying the Odoo pod's `POSTGRES_*` env vars, running `ALTER USER ... WITH PASSWORD` on server-a to match, and rolling out the Odoo deployment restart.
- The registry Helm chart was installed in Kubernetes and connected to the Barman-managed PostgreSQL instance to validate the full backup-and-restore cycle.

## Terminology introduced

- **Barman** — PostgreSQL backup and recovery manager; manages WAL archiving and point-in-time recovery.
- **WAL (Write-Ahead Log)** — PostgreSQL's continuous change log; individual WAL files must all be intact for recovery to succeed.
- **Base backup** — full binary copy of the PostgreSQL data directory; serves as the foundation to which WAL files are applied during recovery.
- **Point-in-time recovery (PITR)** — restoring a database to an exact moment before failure or data loss using a base backup plus WAL replay.
- **streaming_wals_directory** — the directory on the Barman server where WAL files are archived, discoverable via `barman show-server`.
- **server-a / server-b** — naming convention used in the guide: server-a is the PostgreSQL host; server-b is the Barman backup host.

## Cross-references

- Registry Helm chart (installed in Kubernetes and used to generate test data and validate recovery)
- Odoo application (registry application layer whose database credentials must be re-synchronised after restore)
- Amazon EC2 (hosting platform for the PostgreSQL server in the reference architecture)
- Kubernetes secrets (store Odoo database credentials; must match restored PostgreSQL user passwords)
- PostgreSQL (`pg_hba.conf`, `postgresql.conf`, WAL archiving configuration on server-a)

## Notes for synthesis

- The post-recovery credential mismatch is a practically important operational gotcha: any backup restore will revert PostgreSQL passwords to the backup snapshot, requiring manual re-alignment with whatever credentials are stored in Kubernetes secrets. This is worth surfacing prominently in any deployment or disaster-recovery entity/playbook page.
- The guide uses PostgreSQL 18 (`/var/lib/postgresql/18/main`) in the recovery command, which is unusually new; synthesis passes should note this may be a version-specific detail or a typo for an older version.
- The source mixes setup instructions with a narrative of an actual test run (Helm chart install, user creation, intentional uninstall/reinstall); synthesis should treat the procedural steps as normative and the narrative as illustrative.
- No mention of automated monitoring or alerting for failed WAL shipping; a gap worth tracking for completeness of the disaster-recovery picture.
