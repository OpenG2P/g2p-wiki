# Interview guide — `backup-dr.recovery`

> **Area:** Backup & disaster recovery  ·  **Status:** partial  ·  **Priority:** 5  ·  **Tacit:** yes
> _Generated 2026-06-10 by `wiki elicit guide` (questions LLM-sharpened). Fill the answers inline, attach the artifacts, hand back for synthesis._

## What we're trying to learn

**How is recovery performed (PVC restore, cluster crash, quorum loss, PostgreSQL corruption)?**

_Why it matters:_ Backups are worthless if restore is untested.

_Varies by:_ failure-mode

## What the wiki already knows (don't re-explain this)

- **[[source-gitbook-operations-deployment-backups-restoration-full-rebuild]]** (confidence: high) — This runbook covers the end-to-end procedure for rebuilding an OpenG2P production deployment after a total node loss or region-down event. It assumes the backup host and its restic/pgbackrest repositories have survived. The process has nine steps: provision fresh AWS nodes, run the production install script to get a clean platform, re-install backup tooling pointing at the new nodes, then sequentially restore PostgreSQL data, Kubernetes/Rancher resources (via a `Restore` CR), NFS PVC data, and o
- **[[source-gitbook-deployment-deployment-guide-etcd-backup-and-restore]]** (confidence: high) — This guide covers backup and restore procedures for etcd data in RKE2 Kubernetes clusters used by OpenG2P deployments. The default RKE2 data directory is `/var/lib/rancher/rke2`, and snapshots are stored locally on each etcd node — multi-node clusters therefore have multiple local copies. Two restore scenarios are documented: restoring to existing nodes (where RKE2 is already installed) and restoring to entirely new nodes (which requires certificate backup/restore as a prerequisite for RKE2 v1.2
- **[[source-gitbook-operations-deployment-backups-restoration-etcd-in-place]]** (confidence: high) — This page describes how to restore etcd in-place on an existing RKE2 compute node from a previously taken snapshot. It is used when the control plane is broken (corrupted etcd, failed upgrade, accidental deletion of critical resources) but the compute node's disk is intact and the OS still boots. The procedure stages the snapshot onto the node, optionally restores RKE2 filesystem state (TLS certs and credentials), runs `rke2 server --cluster-reset` to rewind etcd, and then restarts the service n

> The above is the **codified** layer. We need the **experiential** layer it can't carry: rationale, thresholds, failure modes, and what varies site-to-site.

## Open questions (please answer)

**Q1. "The wiki documents the nine-step full-rebuild path and the in-place etcd reset path as two separate runbooks — what are the exact signals or conditions that make you choose one over the other, and is there a third path (e.g., PostgreSQL-only restore leaving etcd untouched) that you actually reach for more often?**

_Answer:_ 

**Q2. "Walk me through diagnosing PostgreSQL corruption specifically: what does the symptom look like in logs or application behaviour, how do you confirm it is corruption rather than a connection or config issue, and at what point do you decide to restore from pgbackrest versus attempting pg_resetwal or other in-place repairs?**

_Answer:_ 

**Q3. "When you restore etcd from a snapshot on a multi-node HA control plane and one or two nodes have died but the third is still running, what is the exact quorum-loss recovery sequence — do you bring etcd to a single-member cluster first, and what breaks in the data plane while you are doing that?**

_Answer:_ 

**Q4. "After a full restore (PostgreSQL data, Rancher CR, NFS PVCs all re-applied), what is your validation checklist before you declare the cluster healthy — which specific OpenG2P services or data checks tell you the restore was complete and consistent, not just that pods are Running?**

_Answer:_ 

**Q5. "What ordering constraints have you learned the hard way when restoring multiple PVCs — for example, does NFS data need to be in place before or after the Rancher Restore CR runs, and what happens to pods that start up against a partially-restored volume?**

_Answer:_ 

**Q6. "How does the recovery procedure change on an on-prem bare-metal deployment versus the AWS-hosted path the runbook assumes — specifically around node reprovisioning time, certificate handling, and any storage backend differences you have encountered?**

_Answer:_ 

**Q7. "What is the shortest end-to-end recovery you have actually achieved from the moment you declared an incident to the moment beneficiary-facing services were accepting transactions, and what was the single biggest time sink that a better-prepared team could eliminate?**

_Answer:_ 

## Variation to probe

For each answer above, note how it changes across: **failure-mode**.

## Artifacts to attach (worth more than memory)

- [ ] a recovery runbook validated on a real incident

## How to return this

Fill the answers and check off any artifacts you can share (attach or link them). Then hand this file back — it will be synthesised into a `lessons/proposed/` page (PII-scrubbed, confidence-scored), reviewed, and promoted into the wiki the Advisor reads.

<!-- meta: cell=backup-dr.recovery area=backup-dr priority=5 tacit=true -->
