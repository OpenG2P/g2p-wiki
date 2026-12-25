---
title: PostgreSQL Database not Starting due to Replication Checkpoint Error
type: source
slug: >-
  source-gitbook-deployment-deployment-guide-troubleshooting-postgresql-database-not-starting-due-to-replication-checkpoint-error
sources:
  - >-
    gitbook/deployment/deployment-guide/troubleshooting/postgresql-database-not-starting-due-to-replication-checkpoint-error..md
related:
  - entity-openg2p-deployment
tags:
  - postgresql
  - deployment
  - troubleshooting
  - replication
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 31d1f26684a6ba8a8ad7a98e88f33e459084fee8af96960535073667204f07f0
source_urls:
  - https://docs.openg2p.org/operations/deployment/deployment-guide/troubleshooting-section/postgresql-database-not-starting-due-to-replication-checkpoint-error.
---
## Origin

GitBook page at `gitbook/deployment/deployment-guide/troubleshooting/postgresql-database-not-starting-due-to-replication-checkpoint-error..md`, part of the OpenG2P deployment troubleshooting guide.

## Summary

This source documents a specific PostgreSQL startup failure caused by a corrupted `replorigin_checkpoint` file in the `pg_logical` directory. It identifies two root causes — hardware failures (disk malfunctions) and software issues (improper shutdowns, crashes, or incomplete writes) — and provides a four-step remediation: connecting to the NFS node hosting PostgreSQL data, navigating to the PVC's `pg_logical` directory, renaming the corrupted checkpoint file, and restarting PostgreSQL so it regenerates the file automatically.

## Key claims

- The error is caused by a corrupted `replorigin_checkpoint` file under the `pg_logical` directory of the PostgreSQL data volume.
- Root causes include hardware issues (disk failure) and software issues (improper shutdown, crash, incomplete writes).
- The fix is to rename (not delete) the corrupted file and restart PostgreSQL, which then regenerates a fresh `replorigin_checkpoint`.
- PostgreSQL data is stored on an NFS node accessed via a PVC in the OpenG2P deployment topology.

## Terminology introduced

- **replorigin_checkpoint** — a file in the `pg_logical/` directory that PostgreSQL uses to track replication origins; corruption of this file prevents PostgreSQL from starting.
- **NFS node** — the network-attached storage node where PostgreSQL's persistent volume claim (PVC) data resides in the OpenG2P Kubernetes deployment.

## Cross-references

- PostgreSQL (database engine used across OpenG2P deployments)
- Kubernetes PVC / NFS storage layer

## Notes for synthesis

None. The guide is narrow and self-contained; no ambiguities or contradictions with other known sources.
