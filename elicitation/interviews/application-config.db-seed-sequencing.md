# Interview guide — `application-config.db-seed-sequencing`

> **Area:** Application configuration (Helm / commons / values)  ·  **Status:** partial  ·  **Priority:** 8  ·  **Tacit:** yes
> _Generated 2026-06-10 by `wiki elicit guide` (questions LLM-sharpened). Fill the answers inline, attach the artifacts, hand back for synthesis._

## What we're trying to learn

**How does db-seed sequencing (wait-for-ping init chain) work and fail?**

_Why it matters:_ Seed ordering failures block first boot.

_Varies by:_ environment

## What the wiki already knows (don't re-explain this)

- **[[source-gitbook-products-registry-registry-design-meta-data-seeding]]** (confidence: high) — Every OpenG2P Registry deployment requires a meta data seeding step that runs after application pods start and database tables are created. The seed data is split into mandatory configuration scripts (register definitions, UI layouts, lookup attributes, data-model definitions, VC configurations, message templates) and optional sample data for testing. SQL scripts live in the `openg2p-registry-gen2-extensions` repository, organised per registry variant (farmer, family, etc.) in separate extension
- **[[source-gitbook-deployment-deployment-guide-aws-domain-mapping-on-aws-route53]]** (confidence: low) — This document is an incomplete, work-in-progress guide on mapping domain names using AWS Route53 for OpenG2P deployments. It briefly introduces Route53 as a scalable DNS web service that translates domain names to IP addresses and integrates with other AWS services. The procedural content covers only the first two steps: navigating to the Route53 console and selecting a hosted zone (creating one if it does not exist), and clicking "Create Record" to map according to the environment domain. No fu
- **[[source-gitbook-deployment-deployment-guide-nfs-migration-migrating-pvcs-to-a-new-nfs-server]]** (confidence: high) — This document is an operational runbook for migrating all Persistent Volume Claim (PVC) data from an old NFS server to a new one and reconnecting a Kubernetes cluster to the new NFS node. The procedure has seven ordered steps: prepare the new NFS server with the same export path, scale down all workloads to quiesce I/O, use `rsync` to copy data from the old node to the new one, patch all PersistentVolume objects in Kubernetes to reference the new NFS IP via a provided bash script, update the NFS

> The above is the **codified** layer. We need the **experiential** layer it can't carry: rationale, thresholds, failure modes, and what varies site-to-site.

## Open questions (please answer)

**Q1. ["At what point in the Kubernetes pod startup sequence does the wait-for-ping init container consider the database ready — what specific check does it perform (TCP port, pg_isready, a sentinel table), and what is the default timeout before it aborts?", "Walk me through a real case where the seed chain failed mid-sequence: what was the first visible symptom (pod CrashLoopBackOff, HTTP 500, a specific log line), which seed script had run and which hadn't, and exactly what you did to recover without re-running the full seed?", "Does the ORM migration (Alembic/Flyway/equivalent) run as a separate init container or inside the application container, and what breaks if seeds fire before the migration job has committed its final transaction?", "When you deploy to an environment where the database already has partial seed data — a redeployment or an upgrade — which seed scripts are safe to re-run idempotently and which will fail with a duplicate-key or constraint violation, and how do you tell the difference before running?", "How does the init chain differ between a local docker-compose bring-up and a production Helm/Kubernetes deployment — specifically, are the same wait conditions used, and where have those differences caused a bug that only appeared in one environment?", "If two registry variants (say farmer and family) are seeded into the same database, is there a required ordering between their extension scripts, and have you ever seen a cross-variant FK or lookup conflict that only surfaced at seed time?"]**

_Answer:_ 

## Variation to probe

For each answer above, note how it changes across: **environment**.

## Artifacts to attach (worth more than memory)

- [ ] db-seed logs/config from a real failure

## Why this surfaced (evidence)

- _(research-queue)_ tables-version-history

## How to return this

Fill the answers and check off any artifacts you can share (attach or link them). Then hand this file back — it will be synthesised into a `lessons/proposed/` page (PII-scrubbed, confidence-scored), reviewed, and promoted into the wiki the Advisor reads.

<!-- meta: cell=application-config.db-seed-sequencing area=application-config priority=8 tacit=true -->
