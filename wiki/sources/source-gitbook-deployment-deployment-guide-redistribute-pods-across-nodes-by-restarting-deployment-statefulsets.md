---
title: Restart Deployment or StatefulSets to Redistribute Pods across Nodes
type: source
slug: >-
  source-gitbook-deployment-deployment-guide-redistribute-pods-across-nodes-by-restarting-deployment-statefulsets
sources:
  - >-
    gitbook/deployment/deployment-guide/redistribute-pods-across-nodes-by-restarting-deployment-statefulsets.md
related: []
tags:
  - kubernetes
  - deployment
  - statefulset
  - pod-scheduling
  - operations
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: d67d1c7352a5bf4a06e8df3627ab6272815cc6c18b9d4666e1937dab3d884c0b
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/deployment-guide/redistribute-pods-across-nodes-by-restarting-deployment-statefulsets
---
## Origin

GitBook deployment guide at `gitbook/deployment/deployment-guide/redistribute-pods-across-nodes-by-restarting-deployment-statefulsets.md`.

## Summary

This source explains how to redistribute Kubernetes pods across cluster nodes by restarting deployments or StatefulSets. Restarting causes current pods to be terminated and rescheduled onto available nodes, which helps balance load, apply updates, or manage resource usage. Deployments are restarted via `kubectl rollout restart`, while StatefulSets require patching an annotation to trigger rescheduling. The guide also covers verification steps to confirm pods are running on different nodes after the restart.

## Key claims

- Restarting a deployment or StatefulSet terminates current pods and reschedules them across available nodes.
- `kubectl rollout restart deployment <deployment-name> -n <namespace>` is the command to restart a Deployment.
- StatefulSets do not support `kubectl rollout restart` directly; instead, a metadata annotation patch is used: `kubectl patch statefulset <statefulset-name> -p '{"spec":{"template":{"metadata":{"annotations":{"date":"..."}}}}}' -n <namespace>`.
- Post-restart verification is done with `kubectl get pods -n <namespace>` to confirm pods are running and distributed across nodes.
- Prerequisites are `kubectl` installed and configured, plus sufficient permissions to manage deployments and StatefulSets.

## Terminology introduced

- **rollout restart** — `kubectl` subcommand that triggers a rolling restart of all pods in a Deployment.
- **annotation patch** — technique used to force a StatefulSet restart by updating pod template metadata, causing the StatefulSet controller to recreate pods.

## Cross-references

- Kubernetes Deployments
- Kubernetes StatefulSets
- kubectl CLI

## Notes for synthesis

None. The source is a concise, self-contained operational how-to with no ambiguities or contradictions.
