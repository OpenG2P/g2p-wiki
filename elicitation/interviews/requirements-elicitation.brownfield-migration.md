# Interview guide — `requirements-elicitation.brownfield-migration`

> **Area:** Requirements elicitation (pre-deployment discovery)  ·  **Status:** partial  ·  **Priority:** 8  ·  **Tacit:** yes
> _Generated 2026-06-10 by `wiki elicit guide` (questions LLM-sharpened). Fill the answers inline, attach the artifacts, hand back for synthesis._

## What we're trying to learn

**How is existing beneficiary data assessed and migrated (greenfield vs brownfield)?**

_Why it matters:_ Brownfield adds an ETL/cutover track that dominates timelines.

_Varies by:_ existing-system, data-form

## What the wiki already knows (don't re-explain this)

- **[[source-gitbook-deployment-deployment-guide-nfs-migration-migrating-pvcs-to-a-new-nfs-server]]** (confidence: high) — This document is an operational runbook for migrating all Persistent Volume Claim (PVC) data from an old NFS server to a new one and reconnecting a Kubernetes cluster to the new NFS node. The procedure has seven ordered steps: prepare the new NFS server with the same export path, scale down all workloads to quiesce I/O, use `rsync` to copy data from the old node to the new one, patch all PersistentVolume objects in Kubernetes to reference the new NFS IP via a provided bash script, update the NFS
- **[[source-gitbook-deployment-deployment-guide-transitioning-postgresql-from-docker-on-k8s-to-standalone-postgresql]]** (confidence: high) — This guide describes a six-step process for migrating a PostgreSQL database from a Kubernetes-hosted Docker container (backed by NFS storage) to an external standalone PostgreSQL instance. It covers pre-migration planning (downtime, networking, capacity), standing up the external instance (including optional HA cluster setup), taking a `pg_dump` backup from the in-cluster database, restoring that dump into the new instance with `psql`, reconfiguring OpenG2P Helm chart values in Rancher to point 
- **[[source-gitbook-deployment-deployment-guide-importing-dashboards-on-the-superset-ui-for-openg2p-applications]]** (confidence: high) — This source is a step-by-step operational guide for importing dashboards into Apache Superset for OpenG2P applications. It describes a five-step process: cloning the `openg2p-superset-reports` GitHub repository to obtain dashboard ZIP files, logging into the Superset UI, adding the relevant database connection via Settings → Database Connections, importing the ZIP file through the Superset dashboard import feature, and verifying the imported dashboard is functional. The guide is procedural and d

> The above is the **codified** layer. We need the **experiential** layer it can't carry: rationale, thresholds, failure modes, and what varies site-to-site.

## Open questions (please answer)

**Q1. ["When you first encounter a site with existing beneficiary data, what specific measurements do you take during assessment — completeness rates, duplicate rates, mandatory-field coverage, encoding — and at what thresholds does the assessment tip your recommendation from greenfield to brownfield migration?", "Walk through the actual ETL pipeline you use for a brownfield beneficiary import: what tools or scripts, what intermediate staging schema, and how do you handle structural mismatches between the legacy schema and OpenG2P's data model?", "When legacy beneficiary IDs don't map cleanly to national IDs or MOSIP tokens, what is your resolution procedure — probabilistic matching, a manual review queue, or something else — and what false-match rate is acceptable before you halt the load?", "How do you manage the cutover window when the legacy system is still transactionally live: do you freeze it, run parallel registries for a period, or accept a delta gap, and what is the typical reconciliation burden in person-hours for each approach?", "What are the most common ways a brownfield beneficiary data load fails silently in OpenG2P — which symptom in the UI or database first tells you that a batch of records did not load correctly, and what is the fix?", "What post-load validation checks do you run to confirm migration completeness — record counts, spot audits, referential integrity, downstream system smoke tests — and at what discrepancy threshold do you declare the migration failed and roll back?", "How does the brownfield track change your overall project timeline estimate, and which factor — data quality, legacy-system access, stakeholder sign-off on a cutover window, or something else — most often causes that estimate to slip?"]**

_Answer:_ 

## Variation to probe

For each answer above, note how it changes across: **existing-system, data-form**.

## Artifacts to attach (worth more than memory)

- [ ] migration runbook / ETL scripts from a real brownfield site

## Why this surfaced (evidence)

- _(research-queue)_ tables-version-history

## How to return this

Fill the answers and check off any artifacts you can share (attach or link them). Then hand this file back — it will be synthesised into a `lessons/proposed/` page (PII-scrubbed, confidence-scored), reviewed, and promoted into the wiki the Advisor reads.

<!-- meta: cell=requirements-elicitation.brownfield-migration area=requirements-elicitation priority=8 tacit=true -->
