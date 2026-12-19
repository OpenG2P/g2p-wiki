---
title: 'RKE2 Control Plane Flap: kube-system Restarts and Rancher UI 504'
type: source
slug: >-
  source-gitbook-deployment-deployment-guide-troubleshooting-section-rke2-control-plane-flap-kube-system-restarts-and-rancher-ui
sources:
  - >-
    gitbook/deployment/deployment-guide/troubleshooting-section/rke2-control-plane-flap-kube-system-restarts-and-rancher-ui.md
related: []
tags:
  - rke2
  - kubernetes
  - troubleshooting
  - deployment
  - infrastructure
  - rancher
  - nfs
  - control-plane
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 579ae2754603ef76b1c3612e8eb37fec774c4f4f8819e6354a68c7a4afbe441e
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/deployment-guide/troubleshooting-section/rke2-control-plane-flap-kube-system-restarts-and-rancher-ui
---
## Origin

GitBook page at `gitbook/deployment/deployment-guide/troubleshooting-section/rke2-control-plane-flap-kube-system-restarts-and-rancher-ui.md` — a runbook documenting a real RKE2 control-plane instability incident on an OpenG2P cluster.

## Summary

This runbook documents a real incident pattern where `rke2-server` instability on a control-plane/etcd node (`node1`, with secondary thrash on `node7`) caused cluster-wide cascading failures across an OpenG2P RKE2 deployment. The root cause was control-plane resource pressure (memory at ~88–9.4G peak, disk at ~80%) rather than any application or CNI-level failure. When `rke2-server` dropped, it tore down remotedialer tunnels on port 9345, causing kube-proxy, Canal, CoreDNS, and metrics-server to restart as fallout, NFS CSI drivers to briefly deregister, and Rancher UI to show HTTP 504 Gateway Time-out. Recovery required stabilising `rke2-server` on affected CP nodes first, then allowing kube-system and CSI to recover, and finally restarting `cattle-cluster-agent` to clear stale websockets. The document provides ordered diagnosis commands, remediation steps, and prevention/hardening guidance.

## Key claims

- The primary failure mode is `rke2-server` instability on a control-plane + etcd node causing tunnel teardown on port 9345, not CNI or application failures.
- Canal, CoreDNS, kube-proxy, and metrics-server restarts during such an incident are symptoms of the control-plane flap, not independent root causes.
- NFS CSI `nfs.csi.k8s.io not found` errors occur because CSI pods/drivers briefly deregister during control-plane recovery, not because of a storage configuration change.
- Rancher UI HTTP 504 is caused by the edge nginx timing out against the Rancher API path; healthy-looking `cattle-cluster-agent` pods do not guarantee a healthy Rancher UI.
- Restarting Rancher agent pods after control-plane recovery clears the UI 504 by rebuilding subscribe websockets against the healthy API.
- Control-plane node memory >~80% and disk >~75% on CP roots/etcd data paths are the leading risk indicators for this failure class.
- Restarting all control-plane nodes in parallel should be avoided as it risks etcd quorum loss; prefer stabilising one unhealthy node at a time.
- The runbook targets RKE2 `v1.33.6+rke2r1` on the observed cluster.

## Terminology introduced

- **remotedialer tunnel** — RKE2's peer-to-peer control-plane communication channel, operating on port 9345 (`rke2-server` supervisor port).
- **9345 port** — the RKE2 supervisor port used for control-plane node-to-node communication; refusal of connections on this port is a primary diagnostic signal for `rke2-server` instability.
- **cattle-cluster-agent** — Rancher agent component in `cattle-system` namespace; its websocket subscribe connections can become stale after a control-plane incident, causing Rancher UI 504 even when the pods appear Running.
- **fail-whale** — Rancher UI term for the HTTP 504 Gateway Time-out error page shown when the edge nginx cannot reach the Rancher upstream.

## Cross-references

- RKE2 Kubernetes distribution
- Rancher UI / cattle-system
- NFS CSI driver (`nfs.csi.k8s.io`)
- Canal CNI
- CoreDNS
- kube-proxy
- etcd
- OpenG2P deployment infrastructure
- esignet (mentioned as an affected service)
- Keycloak (mentioned as a service with probe dependencies)

## Notes for synthesis

- This is an operational runbook for a specific incident class; it is deployment infrastructure content, not OpenG2P application logic.
- The runbook references a concrete cluster version (RKE2 v1.33.6+rke2r1) and specific node names (`node1`, `node7`), suggesting it was written against a known production or staging environment.
- The "Related issues seen in the same window" section flags GitLab image pull errors, missing secret keys, and app schema drift as distinct problems that co-occurred but have separate root causes — synthesis passes should not conflate these with the control-plane flap.
- No contradiction with other known sources; this is the only troubleshooting runbook of its kind in the ingested material.
