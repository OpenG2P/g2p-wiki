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
  - deployment
  - rke2
  - kubernetes
  - troubleshooting
  - rancher
  - nfs
  - control-plane
  - incident-runbook
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: high
source_hash: f1afbdb8d3b17c41714e9d0243dcbf4b8e862eb54ac05ab608bd4ef8ec2a79ab
source_urls:
  - >-
    https://docs.openg2p.org/operations/deployment/deployment-guide/troubleshooting-section/rke2-control-plane-flap-kube-system-restarts-and-rancher-ui
---
## Origin

GitBook documentation page under `deployment/deployment-guide/troubleshooting-section/`, documenting a real incident on an OpenG2P RKE2 cluster where control-plane node instability caused cluster-wide cascading failures.

## Summary

This runbook describes an incident pattern on an OpenG2P RKE2 cluster where `rke2-server` on a control-plane and etcd node (`node1`) became unstable, triggering cascading failures across the cluster. The primary root cause was control-plane resource pressure (memory at ~88%, disk at ~80%), not application or CNI-layer bugs. When `rke2-server` dropped, remotedialer tunnels on port 9345 tore down, causing kube-proxy, Canal, CoreDNS, metrics-server, and NFS CSI driver registration to flap — all as fallout rather than independent failures. Rancher UI showed HTTP 504 because edge nginx timed out reaching the Rancher upstream while `cattle-cluster-agent` websockets remained stuck. Recovery requires stabilising the bad control-plane node first, then allowing kube-system and CSI to recover, and finally restarting `cattle-cluster-agent` pods to rebuild websocket connections.

## Key claims

- When `rke2-server` on a control-plane + etcd node restarts, it tears down remotedialer tunnels on port 9345, causing peer nodes to log `:9345 connection refused` and `503 starting`.
- Canal, CoreDNS, kube-proxy, and metrics-server restarts during such an event are fallout from the CP flap — not independent CNI or DNS failures.
- NFS CSI `nfs.csi.k8s.io not found in the list of registered CSI drivers` errors occur when CSI pods/drivers are briefly unregistered during control-plane recovery.
- Rancher UI HTTP 504 is caused by edge nginx timing out reaching the Rancher API path; `cattle-cluster-agent` pods showing `Running` does not indicate UI health, because agent websocket state can remain stuck after a CP incident.
- The observed trigger class was control-plane resource pressure: `rke2-server` memory peaking at ~9.4 GB on `node1`, node memory at ~88% on `node7`, and disk at ~80% on control-plane roots.
- The correct fix sequence is: stabilise `rke2-server` on the affected CP node(s) → allow kube-system and NFS CSI to self-recover → restart `cattle-cluster-agent` (and Rancher server deployment if needed) to clear the UI 504.
- Restarting all CP nodes in parallel should be avoided during an incident due to risk of etcd quorum loss.
- The runbook was validated on RKE2 `v1.33.6+rke2r1`.
- Prevention recommendations include alerting on node memory above ~80% and disk above ~75% on CP roots, avoiding heavy workloads on etcd/CP nodes, and monitoring port 9345 reachability between CP nodes.

## Terminology introduced

- **RKE2 supervisor port (9345)** — the remotedialer tunnel port between RKE2 control-plane nodes; loss of connectivity on this port indicates CP-level instability.
- **CP flap** — shorthand for `rke2-server` on a control-plane node restarting or becoming unresponsive, causing cluster-wide cascade.
- **Blast radius** — the set of cluster components affected by a single-node CP instability (kube-proxy, Canal, CoreDNS, NFS CSI, Rancher UI, app probes).
- **cattle-cluster-agent subscribe websockets** — persistent websocket connections from Rancher's cluster agent to the Rancher server; these can remain stuck after a CP incident even when the pods appear Running.

## Cross-references

- RKE2 (Rancher Kubernetes Engine 2) — the Kubernetes distribution used in OpenG2P production deployments
- Rancher UI — the cluster management UI served at `rancher2.<domain>` in OpenG2P deployments
- Canal CNI — the networking plugin used in RKE2 clusters, mentioned as a fallout victim of CP flaps
- NFS CSI (`nfs.csi.k8s.io`) — the Container Storage Interface driver for NFS volumes, disrupted during CP recovery
- CoreDNS — DNS server in kube-system, identified as a CP flap fallout component
- etcd — the distributed key-value store co-located on control-plane nodes, sensitive to memory and disk pressure
- esignet — mentioned as an example application-layer service affected by CP-flap-induced probe failures
- Keycloak — mentioned alongside esignet as services whose dependent pods restart during CP flap events

## Notes for synthesis

- This runbook is specific to RKE2 deployments and is relevant only to OpenG2P clusters using RKE2 with etcd co-located on control-plane nodes. It does not apply to managed Kubernetes (EKS, GKE, AKS) or kubeadm-based setups.
- The runbook references concrete node names (`node1`, `node7`) and a specific RKE2 version (`v1.33.6+rke2r1`), indicating it was written from a live incident rather than hypothetically — treat it as high-confidence operational knowledge.
- The "Related issues seen in the same window" table (image pull 403, missing secret keys, app schema drift) explicitly notes these are distinct problems with separate root causes — useful context to prevent mis-attribution during future incidents.
- No contradiction with other known sources detected; this is the only troubleshooting runbook of this specificity in the ingested GitBook content.
