# Interview guide — `requirements-elicitation.brownfield-migration`

> **Area:** Requirements elicitation (pre-deployment discovery)  ·  **Status:** partial  ·  **Priority:** 8  ·  **Tacit:** yes
> _Generated 2026-06-09 by `wiki elicit guide`. Fill the answers inline, attach the artifacts, hand back for synthesis._

## What we're trying to learn

**How is existing beneficiary data assessed and migrated (greenfield vs brownfield)?**

_Why it matters:_ Brownfield adds an ETL/cutover track that dominates timelines.

_Varies by:_ existing-system, data-form

## What the wiki already knows (don't re-explain this)

- **[[source-gitbook-deployment-deployment-guide-nfs-migration-migrating-pvcs-to-a-new-nfs-server]]** (confidence: high) — This document provides a step-by-step procedure for migrating all Persistent Volume Claim (PVC) data from an existing NFS server to a new NFS server and updating a Kubernetes cluster to use the new NFS node. The migration requires stopping all workloads that use the PVCs before copying data to prevent corruption. Data transfer is performed via `rsync` over SSH. After copying, all Kubernetes PersistentVolumes (PVs) are patched using a provided bash script that updates the NFS server IP references
- **[[source-gitbook-deployment-deployment-guide-importing-dashboards-on-the-superset-ui-for-openg2p-applications]]** (confidence: high) — This source describes the step-by-step procedure for importing dashboards into an Apache Superset instance for use with OpenG2P applications. Dashboard files are sourced from the `openg2p-superset-reports` GitHub repository and packaged as a ZIP file for upload. The import flow requires the user to first configure a database connection in Superset settings, then upload the ZIP via the Import Dashboards UI, supplying a database password. Post-import verification involves checking the Dashboards t
- **[[source-gitbook-deployment-deployment-guide-transitioning-postgresql-from-docker-on-k8s-to-standalone-postgresql]]** (confidence: high) — This guide describes a six-step procedure for migrating a PostgreSQL database from a Kubernetes-hosted Docker container (using NFS storage) to an external standalone PostgreSQL instance. The migration follows a backup-and-restore strategy using `pg_dump` and `psql`. After restoring data, the Helm chart values for the affected service must be updated to disable the bundled PostgreSQL and point to the external database host. A known post-migration issue exists where Odoo-based services fail to rec

> The above is the **codified** layer. We need the **experiential** layer it can't carry: rationale, thresholds, failure modes, and what varies site-to-site.

## Open questions (please answer)

**Q1. Walk through a real brownfield import — source system, ETL approach, what broke, cutover strategy.**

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
