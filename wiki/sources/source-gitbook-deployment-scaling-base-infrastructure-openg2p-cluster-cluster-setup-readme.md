---
title: Kubernetes Cluster Setup (On-Prem) — OpenG2P Deployment
type: source
slug: >-
  source-gitbook-deployment-scaling-base-infrastructure-openg2p-cluster-cluster-setup-readme
sources:
  - >-
    gitbook/deployment/scaling/base-infrastructure/openg2p-cluster/cluster-setup/README.md
related: []
tags:
  - deployment
  - kubernetes
  - rke2
  - infrastructure
  - on-prem
  - rancher
  - istio
  - nfs
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: 6a8c11904a72be108686e5f38b3147da569ed0fdb0358e101e5e784235147efb
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/scaling/base-infrastructure/openg2p-cluster/cluster-setup
---
## Origin

GitBook page at `gitbook/deployment/scaling/base-infrastructure/openg2p-cluster/cluster-setup/README.md`, part of the OpenG2P deployment documentation for on-premises Kubernetes cluster installation.

## Summary

OpenG2P recommends running all modules on Kubernetes and supports both cloud-native (EKS, AKS) and on-premises deployments; this document covers on-prem setup only. The prescribed cluster installation tool is Rancher's RKE2. The full setup sequence is: provision VMs, configure firewalls, install the K8s cluster via RKE2, add an NFS CSI driver for persistent storage, install Istio for service mesh, import the cluster into Rancher for management, and grant users access via Rancher RBAC. Cluster access credentials (rke2.yaml / kubeconfig) must be shared only with Super Admins and kept secure. Backups of NFS data and Persistent Volume YAMLs are strongly recommended.

## Key claims

- All OpenG2P modules and components are recommended to run on Kubernetes for ease-of-use, management, and security.
- Two cluster infrastructure models are supported: cloud-native (e.g., EKS on AWS, AKS on Azure) and on-prem (cloud or local data-centre VMs).
- On-prem cluster installation uses RKE2 (Rancher Kubernetes Engine 2).
- For high availability, a minimum of 3 control-plane (RKE2 server) nodes is required; clusters with fewer than 3 nodes should run exactly 1 control-plane.
- RKE2 config templates for the primary control-plane, subsequent control-planes, and worker (agent) nodes are hosted in the `openg2p-deployment` GitHub repository.
- The Kubeconfig file (`rke2.yaml`) must be restricted to Super Admins and kept as a fallback for when Rancher is unavailable.
- NFS client provisioner is installed via `install-nfs-csi-driver.sh` from the `kubernetes/nfs-client` directory of `openg2p-deployment`; NFS reclaim policies (`Retain` vs. `Delete`) govern whether PVs and NFS folders are deleted on PVC deletion.
- Istio is installed on the cluster (details deferred to a separate `istio.md` guide).
- Cluster import to Rancher uses the "Import Existing Cluster → Generic" flow; after import, users obtain a kubeconfig from Rancher without needing SSH.
- Rancher RBAC is the prescribed mechanism for granting cluster access to users; Rancher's "Project" feature is explicitly **not** recommended for OpenG2P deployments.
- Recommended minimal backups: NFS data and Persistent Volume YAMLs (especially for Postgres, Minio, etc.) to support cluster recreation.

## Terminology introduced

- **RKE2** — Rancher Kubernetes Engine 2; the prescribed tool for on-prem K8s cluster installation.
- **RKE2 server** — the control-plane role in RKE2 nomenclature.
- **RKE2 agent** — the worker-node role in RKE2 nomenclature.
- **Super Admin** — the operator with root/SSH access to VMs and exclusive access to the cluster kubeconfig (`rke2.yaml`).
- **NFS client provisioner / NFS CSI driver** — the Kubernetes storage driver connecting cluster PVCs to an NFS server.
- **reclaimPolicy (Retain / Delete)** — StorageClass setting controlling PV and NFS folder lifecycle on PVC deletion.

## Cross-references

- OpenG2P deployment repository (`openg2p-deployment` on GitHub), specifically `kubernetes/rke2/` config templates and `kubernetes/nfs-client/install-nfs-csi-driver.sh`.
- Hardware Requirements page (referenced for VM sizing).
- Firewall setup guide (`firewall.md`).
- Istio installation guide (`istio.md`).
- NFS server setup guide (`nfs-server.md`).
- Rancher server setup guide (`rancher.md`).
- Rancher RBAC documentation (external: `ranchermanager.docs.rancher.com`).

## Notes for synthesis

- The document only covers on-prem setup; cloud-native cluster setup (EKS, AKS) is acknowledged but not documented here — synthesis should flag this gap if entity pages for cloud deployment exist.
- Specific RKE2 version pinned in the example (`v1.33.6+rke2r1`) may become stale; entity or playbook pages should not hard-code it.
- The warning against Rancher's "Project" feature is an explicit implementation decision that should surface in any entity or playbook page covering cluster management.
- Backup guidance is minimal (NFS + PV YAMLs only); no mention of etcd backup here — cross-reference with any etcd-backup source page if one exists.
