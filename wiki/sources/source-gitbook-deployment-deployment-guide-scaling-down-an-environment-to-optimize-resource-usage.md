---
title: Scaling Down an Environment to Optimize Resource Usage
type: source
slug: >-
  source-gitbook-deployment-deployment-guide-scaling-down-an-environment-to-optimize-resource-usage
sources:
  - >-
    gitbook/deployment/deployment-guide/scaling-down-an-environment-to-optimize-resource-usage.md
related:
  - entity-openg2p-deployment
tags:
  - deployment
  - kubernetes
  - resource-optimization
  - scaling
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 326f66141cd8ae6dac6dc0905397c646fde9d3c01668ff305fc7c88e87979abc
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/deployment-guide/scaling-down-an-environment-to-optimize-resource-usage
---
## Origin

GitBook page at `gitbook/deployment/deployment-guide/scaling-down-an-environment-to-optimize-resource-usage.md` in the OpenG2P documentation repository.

## Summary

This source describes a Kubernetes resource optimization technique for OpenG2P environments where idle or unused namespaces (e.g., dev, staging) can have all their Deployments and StatefulSets scaled to 0 replicas to free CPU, memory, and storage. Two shell scripts are provided: one that scales all workloads in a given namespace down to 0 replicas, and a complementary script that scales them back up to 1 replica. The process uses `kubectl scale` iterated over all Deployments and StatefulSets in a namespace. The approach is intended for non-production environments during inactive periods, not for production workloads.

## Key claims

- Scaling Deployments and StatefulSets to 0 replicas stops all workloads in a namespace and frees CPU, memory, and storage without permanently removing any resources.
- A bash script iterating `kubectl -n $NAMESPACE get deployments -o name` and `kubectl -n $NAMESPACE get statefulsets -o name` can automate namespace-wide scale-down.
- Scale-up restores replicas to 1 (not the original replica count); the scripts do not preserve pre-scale-down replica counts.
- The scripts accept a namespace argument and default to `default` if none is supplied.
- `kubectl` must be installed and configured with sufficient cluster permissions before running the scripts.
- The intended use cases are testing, staging, and development environments — not production.

## Terminology introduced

- **Scaling down** — setting replica count to 0 for all Deployments and StatefulSets in a namespace to halt workloads and reclaim resources.
- **Scaling up** — restoring replica count to 1 for all Deployments and StatefulSets in a namespace to resume operation.

## Cross-references

- Kubernetes Deployments and StatefulSets (Kubernetes concepts, not OpenG2P-specific)
- OpenG2P deployment guide (parent section in GitBook)

## Notes for synthesis

- The scale-up script restores to exactly 1 replica regardless of the original count. This is a lossy operation for any workload originally running more than 1 replica; synthesis passes covering the deployment entity should flag this limitation.
- No mention of Horizontal Pod Autoscalers (HPAs) — if HPAs are present, scaling to 0 may conflict with HPA minimum replica settings. This is a gap worth noting in any deployment entity page.
- Source is narrowly procedural; it contributes no information about OpenG2P module architecture, data models, or business logic.
