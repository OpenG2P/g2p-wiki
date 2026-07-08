---
title: Automating Cache Cleanup on K8s Cluster Nodes with Cron Job
type: source
slug: >-
  source-gitbook-deployment-deployment-guide-automating-cache-cleanup-on-k8s-cluster-nodes-with-cron-job
sources:
  - >-
    gitbook/deployment/deployment-guide/automating-cache-cleanup-on-k8s-cluster-nodes-with-cron-job.md
related:
  - entity-openg2p-deployment
tags:
  - deployment
  - kubernetes
  - rke2
  - operations
  - memory-management
  - cron
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: d67940af95baf88b519edd8241b76f92666a1107e16e243a8660da696ce2799c
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/deployment-guide/automating-cache-cleanup-on-k8s-cluster-nodes-with-cron-job
---
## Origin

GitBook page at `gitbook/deployment/deployment-guide/automating-cache-cleanup-on-k8s-cluster-nodes-with-cron-job.md`, part of the OpenG2P deployment guide.

## Summary

This document describes how to configure a weekly cron job on RKE2 cluster nodes (Ubuntu) to periodically clear the Linux RAM cache. Linux caches page data, dentries, and inodes in memory to improve performance, but excessive accumulation can cause high memory usage on cluster nodes. The prescribed remedy is to run `sync; echo 3 > /proc/sys/vm/drop_caches` as root on a weekly schedule (every Saturday at midnight) via crontab. The procedure covers opening crontab as root, adding the cron expression, saving, and verifying the entry.

## Key claims

- Linux memory caching can lead to high RAM usage on RKE2 cluster nodes over time.
- The command `sync; echo 3 > /proc/sys/vm/drop_caches` clears page cache, dentries, and inodes.
- `sync` must run first to ensure all pending writes are flushed to disk before cache is dropped.
- The recommended cron schedule is `0 0 * * 6` — every Saturday at 12:00 AM.
- The cron job must be added as the root user via `crontab -e`.

## Terminology introduced

- **drop_caches** — Linux kernel interface (`/proc/sys/vm/drop_caches`) for triggering manual cache eviction; value `3` clears page cache, dentries, and inodes simultaneously.
- **RKE2** — the Kubernetes distribution used for OpenG2P cluster deployments (referenced as the target environment for this procedure).

## Cross-references

- RKE2 cluster nodes (the target infrastructure for this cron job)
- OpenG2P deployment guide (parent section)

## Notes for synthesis

The document is a narrow operational runbook with no ambiguity. It targets Ubuntu nodes specifically and assumes root access. No mention of whether this procedure is applied uniformly across all node roles (control-plane vs. worker) or only specific node types — a gap worth noting for any entity page covering OpenG2P deployment infrastructure.
