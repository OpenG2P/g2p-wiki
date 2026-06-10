# Interview guide — `data-layer.postgres-placement`

> **Area:** Data layer (PostgreSQL, OpenSearch, Kafka, Redis)  ·  **Status:** partial  ·  **Priority:** 5  ·  **Tacit:** yes
> _Generated 2026-06-10 by `wiki elicit guide` (questions LLM-sharpened). Fill the answers inline, attach the artifacts, hand back for synthesis._

## What we're trying to learn

**In-cluster vs external/standalone PostgreSQL — when, and how is it set up?**

_Why it matters:_ The single most important stateful component.

_Varies by:_ scale, ha, environment

## What the wiki already knows (don't re-explain this)

- **[[source-gitbook-deployment-deployment-guide-transitioning-postgresql-from-docker-on-k8s-to-standalone-postgresql]]** (confidence: high) — This guide describes a six-step process for migrating a PostgreSQL database from a Kubernetes-hosted Docker container (backed by NFS storage) to an external standalone PostgreSQL instance. It covers pre-migration planning (downtime, networking, capacity), standing up the external instance (including optional HA cluster setup), taking a `pg_dump` backup from the in-cluster database, restoring that dump into the new instance with `psql`, reconfiguring OpenG2P Helm chart values in Rancher to point 
- **[[source-gitbook-deployment-deployment-guide-troubleshooting-postgresql-database-not-starting-due-to-replication-checkpoint-error]]** (confidence: high) — This source documents a specific PostgreSQL startup failure caused by a corrupted `replorigin_checkpoint` file in the `pg_logical` directory. It identifies two root causes — hardware failures (disk malfunctions) and software issues (improper shutdowns, crashes, or incomplete writes) — and provides a four-step remediation: connecting to the NFS node hosting PostgreSQL data, navigating to the PVC's `pg_logical` directory, renaming the corrupted checkpoint file, and restarting PostgreSQL so it rege
- **[[source-gitbook-deployment-deployment-guide-configure-external-database-to-connect-openg2p-environment]]** (confidence: high) — This guide describes how to install and configure an external PostgreSQL database node for use with OpenG2P deployments, replacing the default bundled PostgreSQL. It covers OS-level PostgreSQL installation, server configuration (listen addresses, max connections, WAL level, host-based auth), creation of dedicated roles and databases for Social Registry and ODK, and the Rancher UI YAML parameters needed to point deployed services at the external database instead of their built-in PostgreSQL insta

> The above is the **codified** layer. We need the **experiential** layer it can't carry: rationale, thresholds, failure modes, and what varies site-to-site.

## Open questions (please answer)

**Q1. "What specific thresholds — record count, active-user load, number of application pods, or environment type (pilot vs. national) — actually flip your decision from keeping Postgres in-cluster to moving it external? Give us the rule you use in the field.**

_Answer:_ 

**Q2. "When you set up an external Postgres for HA, what exact topology do you deploy — streaming replication with a hot standby, Patroni + etcd, something else — and what does a failover look like operationally: who or what detects the primary is down, how long until the standby is writable, and what do application pods do during that window?**

_Answer:_ 

**Q3. "At what connection count or pod count do you add a connection pooler like pgBouncer in front of external Postgres, and what pool_mode and pool_size do you configure relative to max_connections on the server?**

_Answer:_ 

**Q4. "When Postgres stays in-cluster, what storage backend do you actually use — NFS-backed PV, local-path, cloud-managed volume — and which failure modes have driven you away from each option on real deployments?**

_Answer:_ 

**Q5. "The documented migration uses pg_dump then psql restore. What is the real downtime window in practice for a registry of, say, 500k records? Have you ever cut over with near-zero downtime using logical replication or another technique, and if so, what was the exact procedure and where did it almost go wrong?**

_Answer:_ 

**Q6. "After the Rancher YAML is updated to point services at the external database, what specific checks do you run to confirm every service actually reconnected cleanly — and what silent failures have you seen where a service appeared healthy but was still using the old connection string?**

_Answer:_ 

**Q7. "Beyond max_connections and WAL level (already in the docs), which postgres.conf parameters do you change at scale — shared_buffers, work_mem, checkpoint_completion_target, effective_cache_size, or others — and what observable symptoms or thresholds trigger each change?**

_Answer:_ 

## Variation to probe

For each answer above, note how it changes across: **scale, ha, environment**.

## Artifacts to attach (worth more than memory)

- [ ] Postgres config (postgresql.conf/HBA) from a real prod site

## How to return this

Fill the answers and check off any artifacts you can share (attach or link them). Then hand this file back — it will be synthesised into a `lessons/proposed/` page (PII-scrubbed, confidence-scored), reviewed, and promoted into the wiki the Advisor reads.

<!-- meta: cell=data-layer.postgres-placement area=data-layer priority=5 tacit=true -->
