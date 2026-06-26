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

**Q1. When you first see a brownfield beneficiary dataset, what specific signals — field counts, null rates, duplicate ID ratios, encoding issues — tell you whether you can load it with a bulk SQL import versus needing a custom transformation pipeline, and where is the threshold where you have recommended starting greenfield instead?**

_Answer:_ 

**Q2. What is your step-by-step process for mapping a legacy identifier (national ID, voter card, ration card) to MOSIP UIN during a brownfield load — which identity fields are the minimum viable match key, what do you do with records that fail deduplication, and how do you handle the backlog of unmatched records post-cutover?**

_Answer:_ 

**Q3. Describe a brownfield migration where data in the source system turned out to be structurally incompatible with the OpenG2P registry schema (e.g., multi-value fields, denormalised hierarchies, missing mandatory fields) — what did the incompatibility look like, what transform logic bridged it, and what did you have to leave behind or flag as needing manual correction?**

_Answer:_ 

**Q4. How do you decide on the cutover window length and downtime strategy when the source system is still receiving live registrations during migration — have you done parallel-write or CDC-based approaches, and what broke or proved impractical?**

_Answer:_ 

**Q5. What data-quality acceptance thresholds do you apply before declaring a brownfield load production-ready — specifically, what percentage of records with missing biometrics, invalid document references, or unresolvable program-enrolment links is tolerable, and who signs off on records that fall below the bar?**

_Answer:_ 

**Q6. Walk through how program-enrolment history — past benefit cycles, payment records, grievance cases — is handled during a registry migration: is it loaded into OpenG2P, kept in a read-only archive, or discarded, and what drives that decision at each site?**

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
