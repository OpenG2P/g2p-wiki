---
title: PostgreSQL Database not Starting due to Replication Checkpoint Error
type: source
slug: >-
  source-gitbook-deployment-deployment-guide-troubleshooting-postgresql-database-not-starting-due-to-replication-checkpoint-error
sources:
  - >-
    gitbook/deployment/deployment-guide/troubleshooting/postgresql-database-not-starting-due-to-replication-checkpoint-error..md
related: []
tags:
  - postgresql
  - troubleshooting
  - deployment
  - replication
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: 31d1f26684a6ba8a8ad7a98e88f33e459084fee8af96960535073667204f07f0
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/deployment-guide/troubleshooting/postgresql-database-not-starting-due-to-replication-checkpoint-error.
---
## Origin

GitBook page at `gitbook/deployment/deployment-guide/troubleshooting/postgresql-database-not-starting-due-to-replication-checkpoint-error..md`, part of the OpenG2P deployment troubleshooting guide.

## Summary

This source describes how to resolve a PostgreSQL startup failure caused by a corrupted `replorigin_checkpoint` file. The error is attributed to hardware failures or improper shutdowns that leave the replication checkpoint file in a corrupted state. The fix involves navigating to the PostgreSQL PVC data directory on the NFS node, renaming or deleting the corrupted file, and restarting the PostgreSQL service so it regenerates the file automatically.

## Key claims

- A corrupted `replorigin_checkpoint` file can prevent PostgreSQL from starting.
- Common causes are disk/hardware failures and improper shutdowns or incomplete write operations.
- PostgreSQL data is stored on an NFS node under a PVC path; the affected file lives at `<pvc-path>/pg_logical/replorigin_checkpoint`.
- The resolution is to rename (or delete) the corrupted file (`sudo mv replorigin_checkpoint replorigin_checkpoint_corrupted`) and restart PostgreSQL, which will regenerate the file.

## Terminology introduced

- `replorigin_checkpoint` — a file within PostgreSQL's `pg_logical/` directory that tracks replication origin state; corruption of this file prevents the database from starting.
- PVC (Persistent Volume Claim) — the Kubernetes storage volume where PostgreSQL data is persisted in the OpenG2P deployment.

## Cross-references

- PostgreSQL (database engine used by OpenG2P services)
- NFS node (network file system node hosting the PostgreSQL PVC)
- Kubernetes PVC (Persistent Volume Claim for PostgreSQL storage)

## Notes for synthesis

The guide is minimal — it covers only this single error scenario. It does not mention which OpenG2P component's PostgreSQL instance is affected, so this applies generically across any PostgreSQL-backed service in the deployment. No version-specific information is provided.
