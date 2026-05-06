---
title: Automating Cache Cleanup on K8s Cluster Nodes with Cron Job
type: source
slug: >-
  source-gitbook-deployment-deployment-guide-automating-cache-cleanup-on-k8s-cluster-nodes-with-cron-job
sources:
  - >-
    gitbook/deployment/deployment-guide/automating-cache-cleanup-on-k8s-cluster-nodes-with-cron-job.md
related: []
tags:
  - deployment
  - kubernetes
  - rke2
  - memory
  - cron
  - operations
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: d67940af95baf88b519edd8241b76f92666a1107e16e243a8660da696ce2799c
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/deployment-guide/automating-cache-cleanup-on-k8s-cluster-nodes-with-cron-job
---
## Origin

GitBook page at `gitbook/deployment/deployment-guide/automating-cache-cleanup-on-k8s-cluster-nodes-with-cron-job.md`, part of the OpenG2P deployment guide.

## Summary

This document describes how to schedule a cron job on RKE2 Kubernetes cluster nodes (Ubuntu) to periodically clear the Linux RAM cache. Linux caches data in memory to improve performance, but over time excessive caching can lead to high memory usage. The solution uses the kernel command `sync; echo 3 > /proc/sys/vm/drop_caches` to flush page cache, dentries, and inodes. The cron job is configured as a root-user crontab entry running every Saturday at midnight.

## Key claims

- Linux memory caching can over time cause high RAM usage on cluster nodes, making periodic cache clearing beneficial.
- The command `sync; echo 3 > /proc/sys/vm/drop_caches` clears page cache, dentries, and inodes; `sync` ensures data is written to disk first.
- The cron expression `0 0 * * 6` schedules the cache clear weekly every Saturday at 12:00 AM.
- The cron job must be added under the root user's crontab (`crontab -e` as root).
- The procedure is specifically targeted at RKE2 cluster nodes running Ubuntu.

## Terminology introduced

- **drop_caches** — Linux kernel virtual file at `/proc/sys/vm/drop_caches`; writing `3` to it clears page cache, dentries, and inodes.
- **RKE2** — the Kubernetes distribution used for OpenG2P cluster nodes in this context.

## Cross-references

- RKE2 cluster nodes (OpenG2P deployment infrastructure)
- Deployment guide (broader OpenG2P deployment operations)

## Notes for synthesis

The document is a short operational runbook with no ambiguity. It does not discuss whether this cron job is applied cluster-wide via a DaemonSet or manually on each node — that detail is absent and may be worth clarifying in a synthesis pass covering deployment operations.
