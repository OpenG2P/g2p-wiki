---
title: 'Troubleshooting: fsnotify Watcher Warning During Helm Install'
type: source
slug: >-
  source-gitbook-deployment-deployment-guide-troubleshooting-fsnotify-watcher-warning
sources:
  - >-
    gitbook/deployment/deployment-guide/troubleshooting-fsnotify-watcher-warning.md
related: []
tags:
  - deployment
  - kubernetes
  - helm
  - troubleshooting
  - fsnotify
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: 1329b3ca1a1c793d1e626db5be2f8896b44f7dbba358dec0693f235235119839
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/deployment-guide/troubleshooting-fsnotify-watcher-warning
---
## Origin

GitBook page at `gitbook/deployment/deployment-guide/troubleshooting-fsnotify-watcher-warning.md`, part of the OpenG2P deployment guide series.

## Summary

This source is a short operational guide for resolving the "fsnotify watcher: too many open files" warning encountered during Helm installation on Kubernetes. The warning is not a fatal error but causes incomplete log visibility. The fix involves raising Linux kernel inotify limits on every K8s node by writing a sysctl configuration file and applying it with `sysctl --system`.

## Key claims

- The "fsnotify watcher: too many open files" message is a warning, not an error, but it prevents full log output from being visible.
- The fix requires logging into each K8s node and creating `/etc/sysctl.d/90-fs-inotify.conf`.
- The configuration file must set `fs.inotify.max_user_watches`, `fs.inotify.max_user_instances`, and `fs.inotify.max_queued_events` each to `2099999999`.
- `sysctl --system` must be run as root to apply the new limits.
- The fix must be repeated on every node in the Kubernetes cluster.

## Terminology introduced

- `fsnotify watcher` — a file system notification watcher used internally by Helm/Kubernetes tooling; hitting OS inotify limits produces this warning.
- `fs.inotify.max_user_watches` / `fs.inotify.max_user_instances` / `fs.inotify.max_queued_events` — Linux kernel parameters controlling the maximum number of inotify resources available per user.

## Cross-references

- Helm (the package manager whose install process surfaces this warning)
- Kubernetes (the cluster nodes where the sysctl fix must be applied)

## Notes for synthesis

None. The source is unambiguous and self-contained.
