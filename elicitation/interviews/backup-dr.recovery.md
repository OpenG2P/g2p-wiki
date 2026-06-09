# Interview guide — `backup-dr.recovery`

> **Area:** Backup & disaster recovery  ·  **Status:** partial  ·  **Priority:** 5  ·  **Tacit:** yes
> _Generated 2026-06-07 by `wiki elicit guide`. Fill the answers inline, attach the artifacts, hand back for synthesis._

## What we're trying to learn

**How is recovery performed (PVC restore, cluster crash, quorum loss, PostgreSQL corruption)?**

_Why it matters:_ Backups are worthless if restore is untested.

_Varies by:_ failure-mode

## What the wiki already knows (don't re-explain this)

- **[[source-gitbook-operations-deployment-automation-backups-restoration-postgres-pitr]]** (confidence: high) — This source documents the step-by-step procedure for restoring a PostgreSQL database to a specific point in time using pgBackRest within an OpenG2P deployment. It covers a four-stage workflow: dry-run validation, staged restore to an isolated data directory, verification against a temporary Postgres instance on a non-standard port, and final cutover to replace the live database. Two cutover strategies are offered — a full datadir replacement (simpler, more downtime) and a selective table restore
- **[[source-gitbook-operations-deployment-automation-backups-restoration]]** (confidence: high) — This source is an index and orientation guide for the four restore scenarios supported by the OpenG2P backup/restore tooling: Postgres PITR, single PVC restore, etcd in-place control-plane recovery, and full cluster rebuild. It establishes the general principles that all restores share — staging before cutover, mandatory `--dry-run`, passphrase dependency, and serialised (non-parallel) execution. The page also prescribes the correct restore ordering for partial-loss and full-rebuild cases and ex
- **[[source-gitbook-deployment-deployment-guide-restore-a-pvc-from-an-nfs-folder-and-attach-it-to-a-pod]]** (confidence: high) — This guide describes how to reconnect Kubernetes pods to their existing NFS-backed data after a complete cluster crash requiring StatefulSet or Deployment recreation. The approach creates a new PersistentVolume (PV) that explicitly references the original NFS subdirectory, then binds a PersistentVolumeClaim (PVC) to it so that redeployed pods attach to the same underlying data. The guide covers verifying NFS data availability, constructing the PV YAML with the correct NFS server IP, share path, 

> The above is the **codified** layer. We need the **experiential** layer it can't carry: rationale, thresholds, failure modes, and what varies site-to-site.

## Open questions (please answer)

**Q1. Describe a real recovery you performed end-to-end and what you wish you'd known.**

_Answer:_ 

## Variation to probe

For each answer above, note how it changes across: **failure-mode**.

## Artifacts to attach (worth more than memory)

- [ ] a recovery runbook validated on a real incident

## How to return this

Fill the answers and check off any artifacts you can share (attach or link them). Then hand this file back — it will be synthesised into a `lessons/proposed/` page (PII-scrubbed, confidence-scored), reviewed, and promoted into the wiki the Advisor reads.

<!-- meta: cell=backup-dr.recovery area=backup-dr priority=5 tacit=true -->
