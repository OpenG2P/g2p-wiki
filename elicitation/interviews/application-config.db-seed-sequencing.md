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

**Q1. Walk me through the exact init-container chain that gates the seed job: which containers run in which order, what each one waits for (TCP ping, HTTP health endpoint, table existence check, or something else), and what the timeout or retry parameters are — and where in the Helm chart or manifest those values live.**

_Answer:_ 

**Q2. When the seed job fails silently — exits 0 but leaves the DB half-populated — what symptom do you see first in the running application, and what SQL query or log grep confirms it?**

_Answer:_ 

**Q3. At what point in the sequence do ORM migrations (Alembic/Flyway) run relative to the seed scripts, and what breaks if the seed job fires before migrations have finished creating the target tables?**

_Answer:_ 

**Q4. Describe a real first-boot failure you've debugged where the wait-for-ping chain passed but the seed still failed — what was the root cause and what was the recovery procedure?**

_Answer:_ 

**Q5. How does the sequencing differ across environments — for example, does a cloud-managed RDS instance require a longer or different readiness check than an in-cluster Postgres pod, and have you ever had to tune the init-container backoff specifically for a slow environment?**

_Answer:_ 

**Q6. If you need to re-run only part of the seed (e.g., a single registry variant's SQL scripts) on a live cluster without dropping and recreating tables, what is the safe procedure and what idempotency guarantees do the scripts actually provide?**

_Answer:_ 

**Q7. What is the ordering dependency between the mandatory seed scripts themselves — is there a sequence within them (e.g., register definitions before data-model definitions), and what happens if that order is violated?**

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
