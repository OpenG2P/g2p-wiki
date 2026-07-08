---
title: Uninstalling Applications from Rancher UI
type: source
slug: >-
  source-gitbook-deployment-deployment-guide-uninstalling-applications-from-rancher-ui
sources:
  - >-
    gitbook/deployment/deployment-guide/uninstalling-applications-from-rancher-ui.md
related:
  - entity-openg2p-deployment
tags:
  - deployment
  - rancher
  - kubernetes
  - operations
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: b9e2b4db33d54fdf55fe3ff991e5d2a64c806a274cf408fba0611d40b992e505
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/deployment-guide/uninstalling-applications-from-rancher-ui
---
## Origin

GitBook page at `gitbook/deployment/deployment-guide/uninstalling-applications-from-rancher-ui.md` in the OpenG2P documentation repo.

## Summary

This source is a procedural guide for uninstalling applications from the Rancher UI. It covers the full teardown sequence: deleting the application via the Apps tab, verifying it no longer appears in Pods and Deployments, clearing completed jobs, deleting associated Persistent Volume Claims (PVCs), and deleting any Released Persistent Volumes (PVs). An optional step covers deleting PVCs from NFS storage if applicable.

## Key claims

- Applications are deleted through the Rancher UI **Apps** tab; successful deletion means the application no longer appears in Pods or Deployments.
- After deleting an application, completed jobs associated with it must be manually removed from the Pods and Jobs sections.
- PVCs associated with the deleted application must be explicitly deleted via the PVC tab (filtered by application name).
- PVs in the **Released** state must also be deleted manually from the PV section after PVC deletion is confirmed.
- Deleting PVCs from NFS storage is optional and situational.

## Terminology introduced

- **PVC (Persistent Volume Claim)** — Kubernetes storage request bound to a specific application; must be explicitly deleted during uninstall.
- **PV (Persistent Volume)** — Kubernetes storage resource; enters **Released** state after its bound PVC is deleted and must be manually cleaned up.
- **Released state** — PV lifecycle state indicating the previously bound PVC has been deleted but the PV has not yet been reclaimed.

## Cross-references

- Rancher UI (the deployment management platform used for OpenG2P application lifecycle)
- NFS storage (optional backend for persistent volumes)

## Notes for synthesis

The guide is purely procedural and operator-facing. It implies that OpenG2P applications are deployed on Kubernetes via Rancher and use persistent storage (PVCs/PVs), but does not identify which specific applications require NFS-backed storage or which have stateful data worth backing up before deletion. Entity pages for deployed components should note whether they use persistent storage that requires this teardown sequence.
