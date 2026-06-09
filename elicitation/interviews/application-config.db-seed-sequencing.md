# Interview guide — `application-config.db-seed-sequencing`

> **Area:** Application configuration (Helm / commons / values)  ·  **Status:** partial  ·  **Priority:** 20  ·  **Tacit:** yes
> _Generated 2026-06-09 by `wiki elicit guide`. Fill the answers inline, attach the artifacts, hand back for synthesis._

## What we're trying to learn

**How does db-seed sequencing (wait-for-ping init chain) work and fail?**

_Why it matters:_ Seed ordering failures block first boot.

_Varies by:_ environment

## What the wiki already knows (don't re-explain this)

- **[[source-gitbook-deployment-deployment-guide-nfs-migration-migrating-pvcs-to-a-new-nfs-server]]** (confidence: high) — This document provides a step-by-step procedure for migrating all Persistent Volume Claim (PVC) data from an existing NFS server to a new NFS server and updating a Kubernetes cluster to use the new NFS node. The migration requires stopping all workloads that use the PVCs before copying data to prevent corruption. Data transfer is performed via `rsync` over SSH. After copying, all Kubernetes PersistentVolumes (PVs) are patched using a provided bash script that updates the NFS server IP references
- **[[source-gitbook-products-registry-registry-design-meta-data-seeding]]** (confidence: high) — Every OpenG2P Registry deployment requires meta data to be loaded into the database before it is operational. This meta data — register definitions, UI layouts, lookup attributes, data-model definitions, verifiable-credential configs, and message templates — lives in the `openg2p-registry-gen2-extensions` repository, organised per registry variant (farmer, family, etc.). A lightweight Docker image is built from these scripts and executed as a Helm post-install/post-upgrade Job that runs after ap
- **[[entity-openg2p-registry-gen2-deployment]]** (confidence: high) — This repository is the Kubernetes deployment artefact for OpenG2P Registry Gen2. It contains a single Helm umbrella chart (`openg2p-registry`) that coordinates the full Registry stack — Staff Portal API, Staff Portal UI, Partner API, Beneficiary Portal API, Celery Beat Producer, and Celery Worker — as one installable unit. Operators configure and install one chart to get the entire Registry; each component is independently toggleable. The chart is listed in the Rancher catalog (`catalog.cattle.i

> The above is the **codified** layer. We need the **experiential** layer it can't carry: rationale, thresholds, failure modes, and what varies site-to-site.

## Open questions (please answer)

**Q1. What db-seed / ORM-migrate ordering issues have you debugged?**

_Answer:_ 

## Variation to probe

For each answer above, note how it changes across: **environment**.

## Artifacts to attach (worth more than memory)

- [ ] db-seed logs/config from a real failure

## Why this surfaced (evidence)

- _(research-queue)_ tables-version-history
- _(contradictions)_ registry-service-count-5-vs-6-bene-portal
- _(contradictions)_ staff-portal-api-all-post-vs-ping-get-exception
- _(contradictions)_ farmer-extension-repo-location

## How to return this

Fill the answers and check off any artifacts you can share (attach or link them). Then hand this file back — it will be synthesised into a `lessons/proposed/` page (PII-scrubbed, confidence-scored), reviewed, and promoted into the wiki the Advisor reads.

<!-- meta: cell=application-config.db-seed-sequencing area=application-config priority=20 tacit=true -->
