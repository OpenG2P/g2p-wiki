# Interview guide — `data-layer.postgres-placement`

> **Area:** Data layer (PostgreSQL, OpenSearch, Kafka, Redis)  ·  **Status:** partial  ·  **Priority:** 15  ·  **Tacit:** yes
> _Generated 2026-06-09 by `wiki elicit guide`. Fill the answers inline, attach the artifacts, hand back for synthesis._

## What we're trying to learn

**In-cluster vs external/standalone PostgreSQL — when, and how is it set up?**

_Why it matters:_ The single most important stateful component.

_Varies by:_ scale, ha, environment

## What the wiki already knows (don't re-explain this)

- **[[source-gitbook-deployment-deployment-guide-transitioning-postgresql-from-docker-on-k8s-to-standalone-postgresql]]** (confidence: high) — This guide describes a six-step procedure for migrating a PostgreSQL database from a Kubernetes-hosted Docker container (using NFS storage) to an external standalone PostgreSQL instance. The migration follows a backup-and-restore strategy using `pg_dump` and `psql`. After restoring data, the Helm chart values for the affected service must be updated to disable the bundled PostgreSQL and point to the external database host. A known post-migration issue exists where Odoo-based services fail to rec
- **[[source-gitbook-deployment-deployment-guide-troubleshooting-postgresql-database-not-starting-due-to-replication-checkpoint-error]]** (confidence: high) — This source describes how to resolve a PostgreSQL startup failure caused by a corrupted `replorigin_checkpoint` file. The error is attributed to hardware failures or improper shutdowns that leave the replication checkpoint file in a corrupted state. The fix involves navigating to the PostgreSQL PVC data directory on the NFS node, renaming or deleting the corrupted file, and restarting the PostgreSQL service so it regenerates the file automatically.
- **[[source-gitbook-deployment-deployment-guide-configure-external-database-to-connect-openg2p-environment]]** (confidence: high) — This guide describes how to install and configure an external PostgreSQL database for use with an OpenG2P environment. It covers installing PostgreSQL on a dedicated node, configuring it to accept remote connections, and creating the required databases and roles for Social Registry and ODK. It also documents how to wire these external databases into OpenG2P services during deployment via the Rancher UI by editing Helm chart YAML to disable the bundled PostgreSQL and point services at the externa

> The above is the **codified** layer. We need the **experiential** layer it can't carry: rationale, thresholds, failure modes, and what varies site-to-site.

## Open questions (please answer)

**Q1. At what point do you move Postgres out of the cluster, and how do you migrate it live?**

_Answer:_ 

## Variation to probe

For each answer above, note how it changes across: **scale, ha, environment**.

## Artifacts to attach (worth more than memory)

- [ ] Postgres config (postgresql.conf/HBA) from a real prod site

## Why this surfaced (evidence)

- _(contradictions)_ gen2-core-deployed-service-vs-library
- _(contradictions)_ partner-api-owning-repo-gen2-core-vs-gen2-apis

## How to return this

Fill the answers and check off any artifacts you can share (attach or link them). Then hand this file back — it will be synthesised into a `lessons/proposed/` page (PII-scrubbed, confidence-scored), reviewed, and promoted into the wiki the Advisor reads.

<!-- meta: cell=data-layer.postgres-placement area=data-layer priority=15 tacit=true -->
