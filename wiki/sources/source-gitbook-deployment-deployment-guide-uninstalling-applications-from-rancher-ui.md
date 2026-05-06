---
title: Uninstalling Applications from Rancher UI
type: source
slug: >-
  source-gitbook-deployment-deployment-guide-uninstalling-applications-from-rancher-ui
sources:
  - >-
    gitbook/deployment/deployment-guide/uninstalling-applications-from-rancher-ui.md
related: []
tags:
  - deployment
  - rancher
  - kubernetes
  - operations
  - uninstall
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: b9e2b4db33d54fdf55fe3ff991e5d2a64c806a274cf408fba0611d40b992e505
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/deployment-guide/uninstalling-applications-from-rancher-ui
---
## Origin

GitBook deployment guide at `gitbook/deployment/deployment-guide/uninstalling-applications-from-rancher-ui.md`.

## Summary

This document provides a step-by-step procedure for uninstalling applications from the Rancher UI in an OpenG2P Kubernetes environment. The process covers deleting the application via the Apps tab, verifying it is removed from Pods and Deployments, clearing completed jobs, and cleaning up all associated Persistent Volume Claims (PVCs) and Persistent Volumes (PVs) in the Released state. An optional step covers deleting PVCs from NFS storage if applicable.

## Key claims

- Applications are uninstalled by navigating to the Rancher UI **Apps** tab and selecting the target application for deletion.
- Successful deletion means the application no longer appears in the **Pods** or **Deployments** sections (verifiable via filter search).
- Completed jobs belonging to the deleted application must be manually removed from the **Pods** and **Jobs** sections.
- PVCs associated with the deleted application must be explicitly deleted via the **PVC** tab (filter by application name).
- PVs in the **Released** state must be deleted from the **PV** section after all PVCs are removed.
- Deleting PVCs from NFS storage is optional and situational.

## Terminology introduced

- **PVC (Persistent Volume Claim)** — a Kubernetes resource representing a request for storage, associated with an application; must be deleted explicitly during uninstall.
- **PV (Persistent Volume)** — the underlying storage resource; PVs in the "Released" state after PVC deletion should be deleted to reclaim storage.
- **Released state** — a PV state indicating its bound PVC has been deleted but the PV has not yet been reclaimed or deleted.

## Cross-references

- Rancher UI — the web-based cluster management interface used to manage OpenG2P Kubernetes deployments.
- NFS storage — optional network file system storage backend whose PVCs may need separate cleanup.

## Notes for synthesis

The procedure is entirely UI-driven with no CLI commands provided; a complementary CLI-based uninstall guide (e.g., using `helm uninstall` or `kubectl delete`) is not referenced here. The document does not address namespace-level cleanup or secrets/configmaps left behind after deletion — synthesis should flag this gap if a more comprehensive teardown guide is needed.
