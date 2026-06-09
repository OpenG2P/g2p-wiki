# Interview guide — `data-layer.postgres-ha-tuning`

> **Area:** Data layer (PostgreSQL, OpenSearch, Kafka, Redis)  ·  **Status:** partial  ·  **Priority:** 5  ·  **Tacit:** yes
> _Generated 2026-06-07 by `wiki elicit guide`. Fill the answers inline, attach the artifacts, hand back for synthesis._

## What we're trying to learn

**How is PostgreSQL sized, tuned, and made highly available?**

_Why it matters:_ Performance + uptime of the whole platform depend on it.

_Varies by:_ scale, ha

## What the wiki already knows (don't re-explain this)

- **[[source-gitbook-deployment-deployment-guide-troubleshooting-postgresql-database-not-starting-due-to-replication-checkpoint-error]]** (confidence: high) — This source describes how to resolve a PostgreSQL startup failure caused by a corrupted `replorigin_checkpoint` file. The error is attributed to hardware failures or improper shutdowns that leave the replication checkpoint file in a corrupted state. The fix involves navigating to the PostgreSQL PVC data directory on the NFS node, renaming or deleting the corrupted file, and restarting the PostgreSQL service so it regenerates the file automatically.
- **[[source-gitbook-deployment-deployment-guide-transitioning-postgresql-from-docker-on-k8s-to-standalone-postgresql]]** (confidence: high) — This guide describes a six-step procedure for migrating a PostgreSQL database from a Kubernetes-hosted Docker container (using NFS storage) to an external standalone PostgreSQL instance. The migration follows a backup-and-restore strategy using `pg_dump` and `psql`. After restoring data, the Helm chart values for the affected service must be updated to disable the bundled PostgreSQL and point to the external database host. A known post-migration issue exists where Odoo-based services fail to rec
- **[[source-gitbook-deployment-deployment-guide-postgres-init-helm-chart]]** (confidence: high) — The `postgres-init` Helm chart provides a standardised, idempotent mechanism for creating databases on an existing PostgreSQL server within an OpenG2P deployment. It was created in response to the new OpenG2P deployment model, which uses a single shared PostgreSQL instance per sandbox/namespace rather than per-module Postgres pods. The chart supports creating one or more databases, a DB user, a Kubernetes secret for the user's credentials, and optional Postgres extensions such as `pg_trgm`. Secr

> The above is the **codified** layer. We need the **experiential** layer it can't carry: rationale, thresholds, failure modes, and what varies site-to-site.

## Open questions (please answer)

**Q1. What Postgres tuning params / HA setup do you always apply that aren't documented?**

_Answer:_ 

## Variation to probe

For each answer above, note how it changes across: **scale, ha**.

## Artifacts to attach (worth more than memory)

- [ ] a tuned postgresql.conf + HA topology from production

## How to return this

Fill the answers and check off any artifacts you can share (attach or link them). Then hand this file back — it will be synthesised into a `lessons/proposed/` page (PII-scrubbed, confidence-scored), reviewed, and promoted into the wiki the Advisor reads.

<!-- meta: cell=data-layer.postgres-ha-tuning area=data-layer priority=5 tacit=true -->
