---
title: 'MOWSA: Kube-Proxy Authentication Errors Causing PostgreSQL ClusterIP Timeouts'
type: source
slug: >-
  source-gitbook-deployment-deployment-guide-troubleshooting-section-mowsa-kube-proxy-authentication-errors
sources:
  - >-
    gitbook/deployment/deployment-guide/troubleshooting-section/mowsa-kube-proxy-authentication-errors.md
related: []
tags:
  - deployment
  - troubleshooting
  - kubernetes
  - kube-proxy
  - postgresql
  - keycloak
  - rke2
  - mowsa
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 72bdca41815e90b3b23b4cd131348ef004b0d4414d98855e5c2560c644d9219e
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/deployment-guide/troubleshooting-section/mowsa-kube-proxy-authentication-errors
---
## Origin

GitBook page at `gitbook/deployment/deployment-guide/troubleshooting-section/mowsa-kube-proxy-authentication-errors.md`, documenting a specific incident in the MOWSA deployment environment.

## Summary

In the MOWSA environment, pods in the `nsr-v2` namespace (specifically `commons-keycloak` and PostgreSQL initialization jobs) experienced repeated connection timeouts to PostgreSQL via the `commons-postgresql:5432` ClusterIP Service. Investigation revealed that `kube-proxy` on worker node `kubernet2` was logging repeated Kubernetes API authentication errors (`Unauthorized`) when trying to list/watch Services, EndpointSlices, and Nodes — preventing it from maintaining accurate iptables routing rules. Restarting the RKE2 agent on `kubernet2` resolved the authentication failures, restored `kube-proxy` cache synchronization, and allowed workloads to reconnect to PostgreSQL normally. The root cause of the initial `kube-proxy` authentication failure is not definitively established in this document.

## Key claims

- Keycloak pod `commons-keycloak-0` in namespace `nsr-v2` showed repeated `timeout reached before the port went into state "inuse"` errors connecting to `commons-postgresql:5432`.
- `kube-proxy` on node `kubernet2` logged `Unauthorized` errors when listing and watching `v1.Service`, `v1.EndpointSlice`, and `v1.Node` resources from the Kubernetes API server.
- Because `kube-proxy` could not synchronize these resources, Kubernetes ClusterIP Service routing was broken, causing the PostgreSQL connection timeouts observed in application pods.
- Restarting the RKE2 agent (`sudo systemctl restart rke2-agent`) on the affected node resolved the `kube-proxy` authentication errors.
- After the restart, `kube-proxy` logs confirmed successful iptables initialization and cache synchronization for Service, Node, and EndpointSlice configs.
- The document explicitly notes that the underlying cause of the `kube-proxy` authentication failures was not conclusively established from available logs.
- Namespace, pod, and node names are specific to the MOWSA environment and will differ in other OpenG2P deployments.

## Terminology introduced

- **MOWSA** — a named OpenG2P deployment environment (specific country/instance not elaborated in this document).
- **nsr-v2** — the Kubernetes namespace used for the Social Registry v2 workloads in the MOWSA environment.
- **RKE2 agent** — the Rancher Kubernetes Engine 2 node agent running on worker nodes; manages node registration and kubelet/kube-proxy lifecycle.
- **kube-proxy** — the Kubernetes component responsible for maintaining iptables/IPVS rules that implement ClusterIP Service routing.

## Cross-references

- Kubernetes (kube-proxy, ClusterIP Services, RKE2)
- PostgreSQL (commons-postgresql service)
- Keycloak (commons-keycloak, identity/auth component)
- OpenG2P Commons deployment (the Helm release providing `commons-postgresql` and `commons-keycloak`)

## Notes for synthesis

- This is an environment-specific incident report rather than a general architectural document; it should inform any entity page for OpenG2P Commons deployment about known Keycloak/PostgreSQL connectivity failure modes in RKE2-based clusters.
- The root cause of the kube-proxy authentication failure is unresolved — the fix (RKE2 agent restart) is a recovery action, not a root-cause fix. This gap is worth flagging in a research queue entry if similar incidents recur.
- The document is scoped entirely to MOWSA; synthesis passes should not generalise MOWSA-specific names (`nsr-v2`, `kubernet2`) as universal OpenG2P conventions.
