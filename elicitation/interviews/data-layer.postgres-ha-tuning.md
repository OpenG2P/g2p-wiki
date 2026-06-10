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

**Q1. ["At what registry population or concurrent-user count do you switch from a shared single-PostgreSQL instance to a dedicated standalone instance, and what specific symptoms or metrics trigger that decision?", "Walk me through the postgresql.conf parameters you always override on a production OpenG2P deployment — shared_buffers, work_mem, max_connections, checkpoint_completion_target, or anything else — and give the formula or rule-of-thumb you use to set each value relative to the host's RAM and expected workload.", "Do you run PgBouncer or any other connection pooler in front of PostgreSQL? At what connection count or what symptom does pooling become mandatory, and what pool_mode and pool_size do you land on?", "When you set up HA for PostgreSQL — Patroni, replication slots, or something else — what is the minimum replica count and what synchronous-commit setting do you use? At what deployment scale is HA optional versus mandatory?", "Beyond the replorigin_checkpoint corruption, what are the two or three PostgreSQL failure modes you have actually hit in OpenG2P deployments — what was the symptom visible to operators, and what was the fastest recovery path?", "What backup tool and schedule do you use (pg_dump, pgBackRest, Barman, WAL-G), what are your target RPO and RTO, and how do you verify a backup is actually restorable before an incident?", "How do you size storage for the PostgreSQL PVC — what per-registrant data growth rate do you use, and what threshold of disk utilisation triggers an expansion before it becomes an emergency?"]**

_Answer:_ 

## Variation to probe

For each answer above, note how it changes across: **scale, ha**.

## Artifacts to attach (worth more than memory)

- [ ] a tuned postgresql.conf + HA topology from production

## How to return this

Fill the answers and check off any artifacts you can share (attach or link them). Then hand this file back — it will be synthesised into a `lessons/proposed/` page (PII-scrubbed, confidence-scored), reviewed, and promoted into the wiki the Advisor reads.

<!-- meta: cell=data-layer.postgres-ha-tuning area=data-layer priority=5 tacit=true -->
