---
title: Rerun Jobs in Kubernetes Cluster
type: source
slug: source-gitbook-deployment-deployment-guide-rerun-jobs-in-kubernetes-cluster
sources:
  - gitbook/deployment/deployment-guide/rerun-jobs-in-kubernetes-cluster.md
related: []
tags:
  - kubernetes
  - deployment
  - jobs
  - kubectl
  - operations
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: 6f80ebadb75935d7707fd439af645b6efa1859b8031a60ee3a3997c50cdea249
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/deployment-guide/rerun-jobs-in-kubernetes-cluster
---
## Origin

GitBook deployment guide at `gitbook/deployment/deployment-guide/rerun-jobs-in-kubernetes-cluster.md`.

## Summary

This guide describes the procedure for rerunning Kubernetes Jobs within an OpenG2P cluster. Kubernetes Jobs are designed for tasks expected to terminate, and occasionally need to be rerun due to failure or operational need. The process requires deleting the existing Job (and its associated pods) and then recreating it from the original YAML definition. The guide covers listing jobs, deletion, recreation, verification, and log monitoring using `kubectl`.

## Key claims

- Kubernetes Jobs are used for tasks expected to terminate; rerunning requires deleting the existing job and recreating it.
- Deleting a job with `kubectl delete job -n <namespace>` also deletes the associated pods.
- Jobs are recreated by applying the original job definition file: `kubectl apply -f <job-definition-file>.yaml -n <namespace>`.
- After recreation, job status can be verified with `kubectl get jobs -n <namespace>`.
- Job pod logs can be monitored with `kubectl logs -f job/<job-name> -n <namespace>`.
- Prerequisites are `kubectl` installed and configured, and sufficient permissions to manage jobs in the target namespace.

## Terminology introduced

- **Job** — a Kubernetes workload type for tasks expected to run to completion and terminate, used in OpenG2P cluster operations.

## Cross-references

- Kubernetes cluster (the target deployment environment for OpenG2P components)
- kubectl (command-line tool used to manage cluster resources)

## Notes for synthesis

None. The source is a concise, unambiguous operational how-to with no contradictions or gaps.
