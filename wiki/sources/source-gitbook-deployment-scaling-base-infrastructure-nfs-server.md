---
title: NFS Server — Base Infrastructure
type: source
slug: source-gitbook-deployment-scaling-base-infrastructure-nfs-server
sources:
  - gitbook/deployment/scaling/base-infrastructure/nfs-server.md
related: []
tags:
  - deployment
  - infrastructure
  - storage
  - kubernetes
  - nfs
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: 86bf66a446e1d9467e695822ae7a65f771b05b6e3dee49f1b1de16da8f00b69f
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/scaling/base-infrastructure/nfs-server
---
## Origin

GitBook page at `gitbook/deployment/scaling/base-infrastructure/nfs-server.md` in the OpenG2P documentation repository.

## Summary

This source describes how to set up and use an NFS (Network File System) server as persistent storage for OpenG2P Kubernetes clusters. It covers prerequisites (a dedicated VM on the same network as cluster nodes), installation via a shell script from the `openg2p-deployment` repository, and required firewall configuration to expose only TCP port 2049. It also recommends a folder structure under `/srv/nfs/<cluster-name>` and advises on backup strategies, including AWS snapshot scheduling for critical data.

## Key claims

- NFS-based storage is the recommended approach for providing persistent volumes to OpenG2P Kubernetes clusters and for backing up sandbox/pilot environment data.
- Installation is handled by a single script (`install-nfs-server.sh`) from `github.com/OpenG2P/openg2p-deployment/blob/main/nfs-server/install-nfs-server.sh`, run with root privileges on the NFS VM.
- The NFS server must reside on the same network as the cluster nodes and be reachable by all of them.
- Firewall rules must allow inbound TCP 2049 (NFS) and block all other ports except SSH.
- NFS export directories should be created under `/srv/nfs/<cluster-name>` (e.g., `rancher`, `prod`, `staging`) and granted `chmod -R 777`.
- Kubernetes Persistent Volumes create corresponding folders in NFS storage; those folders are not automatically removed when a PV is deleted, so periodic manual cleanup is required.
- On AWS, VM snapshots can be scheduled (daily/weekly) to back up NFS data.

## Terminology introduced

- **NFS server** — a dedicated VM exporting shared storage over NFS protocol (TCP 2049) to Kubernetes cluster nodes.
- **Persistent Volume (PV)** — Kubernetes resource backed by an NFS folder; deletion of the PV does not remove the underlying NFS directory.

## Cross-references

- Hardware Requirements page (referenced for recommended VM configuration)
- OpenG2P Cluster Setup / Backups notes (referenced for identifying NFS folders by application)
- `openg2p-deployment` GitHub repository (`nfs-server/install-nfs-server.sh`)

## Notes for synthesis

- The source does not specify NFS server OS or version; the install script is the single authoritative reference.
- The `chmod -R 777` recommendation is a broad permission grant; synthesis of security-focused pages should flag this as a known trade-off in sandbox/pilot contexts.
- The backup guidance is AWS-specific; no equivalent is given for other cloud providers or on-premises environments.
