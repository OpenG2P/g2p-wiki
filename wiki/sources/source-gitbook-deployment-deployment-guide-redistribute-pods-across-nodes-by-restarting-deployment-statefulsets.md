---
title: Restart Deployment or StatefulSets to Redistribute Pods across Nodes
type: source
slug: >-
  source-gitbook-deployment-deployment-guide-redistribute-pods-across-nodes-by-restarting-deployment-statefulsets
sources:
  - >-
    gitbook/deployment/deployment-guide/redistribute-pods-across-nodes-by-restarting-deployment-statefulsets.md
related:
  - entity-openg2p-deployment
tags:
  - deployment
  - kubernetes
  - operations
  - pods
  - scheduling
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: d67d1c7352a5bf4a06e8df3627ab6272815cc6c18b9d4666e1937dab3d884c0b
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/deployment-guide/redistribute-pods-across-nodes-by-restarting-deployment-statefulsets
---
## Origin

GitBook page at `gitbook/deployment/deployment-guide/redistribute-pods-across-nodes-by-restarting-deployment-statefulsets.md`, part of the OpenG2P deployment guide series.

## Summary

This document is a concise operational how-to for redistributing Kubernetes pods across nodes by restarting Deployments or StatefulSets. It explains the motivation (load balancing, applying updates, resource management) and provides the specific `kubectl` commands for each resource type. The procedure for Deployments uses `kubectl rollout restart`, while StatefulSets require a `kubectl patch` to update an annotation that triggers a restart. Post-restart verification is done via `kubectl get pods`.

## Key claims

- `kubectl rollout restart deployment <name> -n <namespace>` is the recommended command to restart a Deployment and trigger pod rescheduling.
- StatefulSets do not support `rollout restart` the same way; a `kubectl patch` updating the pod template annotation (e.g., a `date` annotation) is required to trigger a restart.
- Restarting terminates existing pods and creates new ones, causing Kubernetes to reschedule them across available nodes.
- Prerequisites are `kubectl` access to the cluster and sufficient RBAC permissions to manage Deployments and StatefulSets in the target namespace.

## Terminology introduced

- **rollout restart** — `kubectl` subcommand that triggers a rolling restart of a Deployment's pods.
- **StatefulSet patch** — technique of updating a pod template annotation to force a StatefulSet restart, since `rollout restart` behaves differently for StatefulSets.

## Cross-references

- Kubernetes (external dependency for all OpenG2P deployments)
- OpenG2P deployment guide

## Notes for synthesis

This is a generic Kubernetes operational procedure with no OpenG2P-specific logic. It applies to any namespace or workload in an OpenG2P cluster. No ambiguities or contradictions with other sources.
