---
title: Rerun Jobs in Kubernetes Cluster
type: source
slug: source-gitbook-deployment-deployment-guide-rerun-jobs-in-kubernetes-cluster
sources:
  - gitbook/deployment/deployment-guide/rerun-jobs-in-kubernetes-cluster.md
related:
  - entity-openg2p-deployment
tags:
  - kubernetes
  - deployment
  - operations
  - jobs
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 6f80ebadb75935d7707fd439af645b6efa1859b8031a60ee3a3997c50cdea249
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/deployment-guide/rerun-jobs-in-kubernetes-cluster
---
## Origin

GitBook page at `gitbook/deployment/deployment-guide/rerun-jobs-in-kubernetes-cluster.md`, part of the OpenG2P deployment guide.

## Summary

This guide explains how to rerun Kubernetes Jobs — workloads designed to terminate upon completion. The procedure involves three steps: delete the existing job (which also removes associated pods), recreate it from the original YAML definition, and verify it is running. The guide assumes `kubectl` is installed and configured with sufficient namespace-level permissions to manage jobs.

## Key claims

- Kubernetes Jobs are used for tasks expected to terminate; rerunning is needed when a job fails or must execute again.
- The rerun procedure requires deleting the existing job first (`kubectl delete job -n <namespace>`), which also deletes associated pods.
- Recreation uses the original job definition: `kubectl apply -f <job-definition-file>.yaml -n <namespace>`.
- Job status after recreation can be confirmed with `kubectl get jobs -n <namespace>`.
- Pod logs can be monitored via `kubectl logs -f job/<job-name> -n <namespace>`.

## Terminology introduced

- **Job** — a Kubernetes workload type for tasks expected to run to completion and terminate, as distinct from long-running Deployments or DaemonSets.

## Cross-references

- Kubernetes (external platform)
- kubectl (CLI tool for Kubernetes cluster management)

## Notes for synthesis

Source is a short, self-contained operational how-to with no OpenG2P-specific context — it applies generically to any Kubernetes cluster. No module names, services, or OpenG2P-specific jobs are mentioned. Synthesis passes should treat this as background operational knowledge rather than OpenG2P-specific architecture.
