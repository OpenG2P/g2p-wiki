---
title: 'Kubernetes Cluster Deployment Guide: Master Node Count and HA'
type: source
slug: source-gitbook-deployment-deployment-guide-kubernetes-master-nodes
sources:
  - gitbook/deployment/deployment-guide/kubernetes-master-nodes.md
related:
  - entity-openg2p-deployment
tags:
  - deployment
  - kubernetes
  - high-availability
  - etcd
  - rke2
  - infrastructure
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: b23e91ac0791e458b596de9a3754350c527358c5939cc539874f5ef20e7969eb
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/deployment-guide/kubernetes-master-nodes
---
## Origin

GitBook page at `gitbook/deployment/deployment-guide/kubernetes-master-nodes.md`, part of the OpenG2P deployment guide series.

## Summary

This document explains how Kubernetes control-plane (master) node count affects high availability for OpenG2P deployments. It grounds the explanation in etcd quorum theory — odd node counts prevent split-brain, and fault tolerance scales as floor((n-1)/2). Two named OpenG2P production configurations are defined: Production — Minimum uses a single RKE2 control-plane (acceptable for pilots and small-scale deployments where brief recovery windows are tolerable) and Production — High-Availability uses 3+ control-plane nodes for zero-downtime failover. The single control-plane model is explicitly endorsed as a legitimate production choice, with the key caveat that resilience comes from backup automation (etcd snapshots, pgBackRest, rancher-backup, restic) rather than live redundancy.

## Key claims

- OpenG2P **Production — Minimum** runs a single RKE2 control-plane node; this is provisioned automatically by the current deployment automation.
- OpenG2P **Production — High-Availability** requires 3+ control-plane nodes (odd count); this is a manual extension step, not yet automated.
- etcd requires a quorum (majority vote) for leader election; an even number of masters raises split-brain risk and two masters are explicitly not recommended.
- Fault tolerance: 3 nodes tolerate 1 failure; 5 nodes tolerate 2 failures.
- A single control-plane is a supported production model when brief downtime during node failure is acceptable and backup automation is in place.
- Resilience in the single control-plane model depends on etcd snapshots and backup tooling being configured before go-live, not on live redundancy.
- Each control-plane node runs etcd, the API server, scheduler, and controllers.
- 5+ control-plane nodes suit large-scale deployments that must tolerate two simultaneous failures.

## Terminology introduced

- **Production — Minimum** — OpenG2P's single-control-plane production configuration; default provisioned by the automation today.
- **Production — High-Availability** — OpenG2P's 3+-control-plane production configuration for near-zero-downtime requirements.
- **etcd quorum** — the majority-vote mechanism etcd uses for leader election and decision-making; requires an odd node count to remain deterministic.
- **split-brain** — the failure mode where an even-node etcd cluster cannot reach a majority, leaving the cluster unstable or unavailable.
- **RKE2** — the Kubernetes distribution used by OpenG2P's control-plane nodes.

## Cross-references

- etcd backup and restore automation (referenced as a companion to the single-control-plane model)
- pgBackRest (Postgres backup tool referenced alongside etcd snapshots)
- rancher-backup and restic (additional backup components in the OpenG2P backup stack)
- OpenG2P deployment guide — broader deployment guide series this page belongs to

## Notes for synthesis

- The document explicitly states that HA (3+ nodes) is a **manual/extension step today, not yet automated** — entity or playbook pages covering deployment should flag this gap.
- The framing that single control-plane is a "legitimate production model" for pilots is a deliberate design stance worth capturing in any deployment entity page's Rationale section.
- No specific helm chart, Dockerfile, or infrastructure-as-code file is cited; the source is purely conceptual/explanatory.
