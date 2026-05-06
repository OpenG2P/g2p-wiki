---
title: Firewall Setup for OpenG2P Cluster
type: source
slug: >-
  source-gitbook-deployment-scaling-base-infrastructure-openg2p-cluster-cluster-setup-firewall
sources:
  - >-
    gitbook/deployment/scaling/base-infrastructure/openg2p-cluster/cluster-setup/firewall.md
related: []
tags:
  - deployment
  - firewall
  - kubernetes
  - networking
  - rke2
  - security
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: cac04b6d605eed01edfba7b6d383b04f533f4e1def530d52b5e5edf07bff6e86
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/scaling/base-infrastructure/openg2p-cluster/cluster-setup/firewall
---
## Origin

GitBook page at `gitbook/deployment/scaling/base-infrastructure/openg2p-cluster/cluster-setup/firewall.md`, part of the OpenG2P deployment documentation for cluster setup.

## Summary

This source documents the firewall port rules required to set up an OpenG2P Kubernetes cluster across four node types: Kubernetes nodes, Load Balancer, Wireguard VPN, and NFS. It specifies which ports must be open to the public internet versus intranet only. Two implementation paths are provided: an Ansible-based automated approach using playbooks from the `openg2p-deployment` repository, and a manual approach using `ufw` directly on each node.

## Key claims

- Kubernetes nodes require public internet access on TCP 22 (SSH), 80 (HTTP), and 443 (HTTPS); all other ports (Postgres 5432, RKE 9345, K8s API 6443, Flannel VXLAN UDP 8472, kubelet 10250, etcd 2379/2380, Prometheus 9796, NodePort range 30000–32767) are intranet-only.
- Load Balancer nodes expose TCP 22, 80, and 443 publicly, and TCP 5432 (Postgres) on the intranet.
- Wireguard nodes expose TCP 22 publicly and UDP ports 51820–5182n publicly to support multiple Wireguard server instances.
- NFS nodes expose TCP 22 publicly and TCP 2049 (NFS server) on the intranet only.
- Firewall setup method varies by environment: AWS uses EC2 security groups, on-prem uses `ufw`.
- An Ansible playbook (`ports.yaml`) from the `openg2p-deployment` repository can automate firewall rule application across all cluster nodes.
- Manual `ufw` setup requires enabling ufw and setting the default policy to deny incoming after applying individual rules.
- RKE2 networking requirements are cited as an additional reference.

## Terminology introduced

- **RKE** — Rancher Kubernetes Engine; port 9345 is its management port.
- **Flannel VXLAN** — the CNI overlay network used by Kubernetes in this cluster; uses UDP 8472.
- **NodePort range** — Kubernetes service NodePort range (30000–32767), accessible intranet-only.
- **Wireguard** — VPN solution used for secure cluster access; multiple server instances use a UDP port range starting at 51820.

## Cross-references

- OpenG2P deployment Ansible repository (`openg2p-deployment`) — referenced for `hosts.ini` sample and `ports.yaml` playbook.
- RKE2 (Rancher Kubernetes Engine 2) — networking requirements documentation referenced for additional context.
- Prometheus — monitoring component requiring intranet access on port 9796.
- etcd — cluster state store requiring intranet ports 2379 (client) and 2380 (peer).

## Notes for synthesis

- The Wireguard port range is listed as `51820-5182n` in the source, which appears to be a typo (likely `51820-51829` or similar) — synthesis passes should flag this as an unresolved ambiguity.
- The source does not specify the exact IP ranges for intranet rules; implementers must determine their own subnet CIDR (the `ufw` example uses `10.3.4.0/24` as a sample).
