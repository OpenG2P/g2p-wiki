# Interview guide — `data-layer.postgres-ha-tuning`

> **Area:** Data layer (PostgreSQL, OpenSearch, Kafka, Redis)  ·  **Status:** partial  ·  **Priority:** 5  ·  **Tacit:** yes
> _Generated 2026-06-10 by `wiki elicit guide` (questions LLM-sharpened). Fill the answers inline, attach the artifacts, hand back for synthesis._

## What we're trying to learn

**How is PostgreSQL sized, tuned, and made highly available?**

_Why it matters:_ Performance + uptime of the whole platform depend on it.

_Varies by:_ scale, ha

## What the wiki already knows (don't re-explain this)

- **[[source-gitbook-deployment-deployment-guide-troubleshooting-postgresql-database-not-starting-due-to-replication-checkpoint-error]]** (confidence: high) — This source documents a specific PostgreSQL startup failure caused by a corrupted `replorigin_checkpoint` file in the `pg_logical` directory. It identifies two root causes — hardware failures (disk malfunctions) and software issues (improper shutdowns, crashes, or incomplete writes) — and provides a four-step remediation: connecting to the NFS node hosting PostgreSQL data, navigating to the PVC's `pg_logical` directory, renaming the corrupted checkpoint file, and restarting PostgreSQL so it rege
- **[[source-gitbook-deployment-deployment-guide-postgres-init-helm-chart]]** (confidence: high) — The `postgres-init` Helm chart was created to provision databases on an existing PostgreSQL server as a prerequisite step before installing OpenG2P modules. It was motivated by a shift in the OpenG2P deployment model where a single shared PostgreSQL instance serves an entire namespace/sandbox, replacing the older pattern of each module (Registry, PBMS via Odoo) spinning up its own PostgreSQL pod. The chart handles database creation, user creation, Kubernetes secret creation, and optional extensi
- **[[source-gitbook-deployment-deployment-guide-transitioning-postgresql-from-docker-on-k8s-to-standalone-postgresql]]** (confidence: high) — This guide describes a six-step process for migrating a PostgreSQL database from a Kubernetes-hosted Docker container (backed by NFS storage) to an external standalone PostgreSQL instance. It covers pre-migration planning (downtime, networking, capacity), standing up the external instance (including optional HA cluster setup), taking a `pg_dump` backup from the in-cluster database, restoring that dump into the new instance with `psql`, reconfiguring OpenG2P Helm chart values in Rancher to point 

> The above is the **codified** layer. We need the **experiential** layer it can't carry: rationale, thresholds, failure modes, and what varies site-to-site.

## Open questions (please answer)

**Q1. At what registry record count, concurrent user count, or batch-job row-throughput do you stop using a shared PostgreSQL instance and provision a dedicated one — and what symptoms told you the shared instance was the bottleneck?**

_Answer:_ 

**Q2. Which postgresql.conf parameters do you always change from stock defaults for an OpenG2P deployment (e.g., shared_buffers, work_mem, max_connections, checkpoint_completion_target, wal_buffers), what values do you actually set them to at small vs. large scale, and what observable failure or degradation prompted each change?**

_Answer:_ 

**Q3. Do you run a connection pooler such as pgBouncer in front of PostgreSQL? If yes, at what connection count or which symptom makes the platform visibly degrade without one, and how do you size the pool?**

_Answer:_ 

**Q4. Walk me through an HA failover you have actually observed in an OpenG2P deployment: what triggered it, how long did the switchover take, which OpenG2P services required a manual restart or connection flush afterward, and what would you do differently next time?**

_Answer:_ 

**Q5. Beyond the replorigin_checkpoint corruption, what other PostgreSQL failure modes have you hit in production? For each: what was the first symptom visible to operators, what was the root cause, and what was the exact recovery sequence?**

_Answer:_ 

**Q6. How does PostgreSQL sizing and tuning differ between a deployment backed by NFS-mounted PVC storage versus one on local SSDs or cloud block storage — and which storage type has caused more incidents in your experience?**

_Answer:_ 

**Q7. What is your actual backup and point-in-time recovery setup — tool, schedule, retention period, and storage location — and how do you verify a backup is usable before you need it in an emergency?**

_Answer:_ 

## Variation to probe

For each answer above, note how it changes across: **scale, ha**.

## Artifacts to attach (worth more than memory)

- [ ] a tuned postgresql.conf + HA topology from production

## How to return this

Fill the answers and check off any artifacts you can share (attach or link them). Then hand this file back — it will be synthesised into a `lessons/proposed/` page (PII-scrubbed, confidence-scored), reviewed, and promoted into the wiki the Advisor reads.

<!-- meta: cell=data-layer.postgres-ha-tuning area=data-layer priority=5 tacit=true -->
