---
title: 'Troubleshooting: fsnotify watcher warning during Helm install'
type: source
slug: >-
  source-gitbook-deployment-deployment-guide-troubleshooting-fsnotify-watcher-warning
sources:
  - >-
    gitbook/deployment/deployment-guide/troubleshooting-fsnotify-watcher-warning.md
related:
  - entity-openg2p-deployment
tags:
  - deployment
  - kubernetes
  - helm
  - troubleshooting
  - operations
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 1329b3ca1a1c793d1e626db5be2f8896b44f7dbba358dec0693f235235119839
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/deployment-guide/troubleshooting-fsnotify-watcher-warning
---
## Origin

GitBook page at `gitbook/deployment/deployment-guide/troubleshooting-fsnotify-watcher-warning.md` in the OpenG2P documentation repo.

## Summary

This source describes how to resolve the "fsnotify watcher: too many open files" warning encountered when installing Helm on Kubernetes nodes. The warning is not a hard error but prevents viewing full logs. The fix involves setting three `fs.inotify` kernel parameters to large values via a sysctl configuration file on every node in the cluster, then reloading the kernel parameters with `sysctl --system` as root.

## Key claims

- The `fsnotify watcher: too many open files` message is a warning, not an error, but it causes log visibility to be impaired.
- The fix requires creating `/etc/sysctl.d/90-fs-inotify.conf` on each Kubernetes node with `fs.inotify.max_user_watches`, `fs.inotify.max_user_instances`, and `fs.inotify.max_queued_events` all set to `2099999999`.
- After writing the config file, `sysctl --system` must be run as root to apply the new limits.
- The procedure must be repeated on every K8s node in the cluster, not just the control plane.

## Terminology introduced

- `fsnotify watcher` — Linux inotify-based filesystem event watcher used by Helm/Kubernetes tooling that exhausts the default per-user inotify limits on nodes with many watched files.

## Cross-references

- Helm (Kubernetes package manager used for OpenG2P deployments)
- Kubernetes cluster nodes

## Notes for synthesis

No ambiguities. This is a narrow operational runbook with no dependency on OpenG2P-specific configuration beyond the Kubernetes deployment environment.
