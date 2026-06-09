# Interview guide — `infra-topology.hardware-sizing`

> **Area:** Infrastructure topology & sizing  ·  **Status:** partial  ·  **Priority:** 10  ·  **Tacit:** yes
> _Generated 2026-06-09 by `wiki elicit guide`. Fill the answers inline, attach the artifacts, hand back for synthesis._

## What we're trying to learn

**What concrete CPU/RAM/disk does each node/service need at a given scale?**

_Why it matters:_ Under-provisioning fails; over-provisioning wastes scarce gov budget.

_Varies by:_ scale, service

## What the wiki already knows (don't re-explain this)

- **[[source-gitbook-deployment-resource-requirements]]** (confidence: high) — This source specifies the hardware and infrastructure prerequisites for a full OpenG2P deployment across three tiers: single-node, three-node, and full-scale (multi-node Kubernetes). Each tier lists machine purposes, CPU/RAM/disk specifications, and OS requirements (Ubuntu Server 24.04 throughout). Beyond compute, the source defines a domain naming convention, explains DNS mapping requirements (A records to load balancer, wildcard CNAME records for modules), and notes that at least one wildcard 
- **[[source-gitbook-deployment-scaling-hardware-requirements]]** (confidence: high) — This source specifies the infrastructure provisioning requirements for a production-grade, scaled-up OpenG2P Kubernetes deployment. It enumerates VM sizing for each infrastructure role (Wireguard Bastion, NFS Server, Rancher cluster, OpenG2P cluster, Nginx, PostgreSQL, MinIO, and Backups), with compute, memory, and storage minimums. Networking requirements call for all machines to share a single network with a public IP on the Wireguard node. Domain naming follows a `<module>.<environment>.<orga
- **[[source-gitbook-deployment-deployment-guide-resizing-persistent-volume-claim-in-kubernetes-cluster]]** (confidence: high) — This guide provides step-by-step instructions for resizing a Persistent Volume Claim (PVC) in a Kubernetes cluster when additional storage is required. The process requires the StorageClass to have `allowVolumeExpansion: true` and appropriate user permissions. Because resizing may involve downtime, the guide recommends scaling down the associated workload to zero replicas before editing the PVC's storage request, then scaling back up after confirming the resize succeeded. The Rancher UI is noted

> The above is the **codified** layer. We need the **experiential** layer it can't carry: rationale, thresholds, failure modes, and what varies site-to-site.

## Open questions (please answer)

**Q1. Give real per-service resource numbers that worked (and ones that didn't) at a named scale.**

_Answer:_ 

## Variation to probe

For each answer above, note how it changes across: **scale, service**.

## Artifacts to attach (worth more than memory)

- [ ] actual resources.requests/limits from a production values.yaml

## Why this surfaced (evidence)

- _(contradictions)_ celery-broker-redis-vs-rabbitmq

## How to return this

Fill the answers and check off any artifacts you can share (attach or link them). Then hand this file back — it will be synthesised into a `lessons/proposed/` page (PII-scrubbed, confidence-scored), reviewed, and promoted into the wiki the Advisor reads.

<!-- meta: cell=infra-topology.hardware-sizing area=infra-topology priority=10 tacit=true -->
