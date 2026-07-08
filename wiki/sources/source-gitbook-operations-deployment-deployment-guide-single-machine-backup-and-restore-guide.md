---
title: Single Machine Backup & Restore Guide
type: source
slug: >-
  source-gitbook-operations-deployment-deployment-guide-single-machine-backup-and-restore-guide
sources:
  - >-
    gitbook/operations/deployment/deployment-guide/single-machine-backup-and-restore-guide.md
related:
  - entity-openg2p-deployment
tags:
  - backup
  - restore
  - postgresql
  - minio
  - keycloak
  - operations
  - deployment
  - single-machine
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: b856f51be0dd43f7cd4ab3d37a3835cbf8012d8ff6ddfa5e33ab985383683914
source_urls:
  - >-
    https://docs.openg2p.org/latest/operations/deployment/deployment-guide/single-machine-backup-and-restore-guide
---
## Origin

GitBook page at `gitbook/operations/deployment/deployment-guide/single-machine-backup-and-restore-guide.md`, part of the OpenG2P deployment operations guide for single-machine installations.

## Summary

This guide covers backup and restore procedures for the three stateful components of an OpenG2P single-machine Kubernetes deployment: PostgreSQL (two instances — one for application databases, one for Keycloak), MinIO (file/object storage), and Keycloak (realm configuration). It details prerequisites (SSH access, directory setup, MinIO client installation, credential retrieval), step-by-step backup commands using `pg_dumpall`, `mc mirror`, and the Keycloak Admin API partial-export endpoint, and an equivalent set of restore commands. It also provides a cron-based daily automation script and specifies a mandatory restore ordering (PostgreSQL before Keycloak) to respect the dependency chain.

## Key claims

- Only PostgreSQL, MinIO, and Keycloak require backup; stateless pods (application frontends, Redis) are excluded because Kubernetes restarts them automatically.
- PostgreSQL backup uses `pg_dumpall` piped through `gzip`, producing a single compressed SQL file that recreates all databases, tables, users, and permissions.
- The cluster runs two separate PostgreSQL instances: one for application databases (odkdb, commons\_services\_iam, commons\_services\_master\_data, and others) and one dedicated to Keycloak's database.
- MinIO backup uses `mc mirror --preserve` to copy all buckets and contents to a local directory on the node.
- Keycloak backup uses the Admin API `partial-export` endpoint (with `exportClients=true&exportGroupsAndRoles=true`) to produce a JSON file per realm; the cluster has two realms: `staff` and `master`.
- Restore order is: (1) main PostgreSQL, (2) Keycloak PostgreSQL, (3) MinIO, (4) Keycloak realms, (5) restart all pods — restoring Keycloak realm before its database is running will fail.
- During PostgreSQL restore, "role already exists" errors are expected and safe to ignore.
- The recommended automated backup schedule runs at 2 AM daily via cron, retaining backups for 7 days before deleting older files.
- Expected backup file sizes: main PostgreSQL ~150–200 KB, Keycloak PostgreSQL ~30–50 KB, Keycloak staff realm ~80 KB, Keycloak master realm ~52 KB; files under 1 KB indicate a failed export.

## Terminology introduced

- **mc** — MinIO client CLI tool used for mirroring bucket data to and from a MinIO instance.
- **pg_dumpall** — PostgreSQL utility that exports all databases, roles, and tablespaces into a single SQL script.
- **partial-export** — Keycloak Admin API operation that exports a realm's clients, groups, roles, and optionally users as a JSON file without requiring server restart.
- **realm** — Keycloak organisational unit encapsulating users, clients, roles, and SSO settings; OpenG2P single-machine uses `staff` and `master` realms.

## Cross-references

- PostgreSQL (two instances: application databases and Keycloak database)
- MinIO (object/file storage for uploaded documents and form attachments)
- Keycloak (identity and access management, realm configuration)
- Kubernetes (`kubectl exec`, `kubectl cp` used throughout)
- OpenG2P commons services (commons\_services\_iam, commons\_services\_master\_data databases)

## Notes for synthesis

- Pod names, namespace values, secret names, passwords, and IP addresses are all represented as placeholders (e.g., `<postgresql-pod>`, `<namespace>`, `<postgres-password>`); the guide is intentionally generic and operators must substitute real values from their deployment.
- The cron automation script shown in Section 4 does not export the `master` Keycloak realm — it only scripts the `staff` realm export, which may be an omission in the source document.
- The guide does not address off-node storage (e.g., S3, NFS) for the backup files beyond the `scp` copy-to-laptop step; long-term backup retention strategy is not covered.
- No mention of backup encryption or access controls around `/opt/backups/`, which may be a security gap worth flagging in operator guidance.
- The restore section for Keycloak (Section 5.3) omits the step to copy and import the `master` realm JSON despite the backup section exporting it; a synthesis pass covering disaster recovery should note this asymmetry.
