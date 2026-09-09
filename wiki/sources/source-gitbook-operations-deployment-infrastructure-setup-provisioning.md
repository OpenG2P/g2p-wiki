---
title: Provisioning — Infrastructure Setup (Stage 2)
type: source
slug: source-gitbook-operations-deployment-infrastructure-setup-provisioning
sources:
  - gitbook/operations/deployment/infrastructure-setup/provisioning.md
related: []
tags:
  - deployment
  - infrastructure
  - provisioning
  - aws
  - on-prem
  - operators
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: 357d9e83536439b4ddc707479be020deea86a3dceb477fa12860887bee3d1794
source_urls:
  - >-
    https://docs.openg2p.org/latest/operations/deployment/infrastructure-setup/provisioning
---
## Origin

GitBook page at `gitbook/operations/deployment/infrastructure-setup/provisioning.md`, covering Stage 2 of the OpenG2P production deployment flow.

## Summary

This page describes Stage 2 of the five-stage production deployment: bringing up the four Ubuntu 24.04 VMs (Reverse Proxy, Compute, Storage, Backup) that Stage 3's infrastructure automation will install onto. It covers workstation setup for the deploying operator — including supported OSes (Ubuntu/Debian, Fedora/RHEL, macOS 12+, Windows via WSL2), required tools per stage, and install commands per OS. It defines prerequisites for provisioning: compute specs from Stage 1, a single private subnet for all four VMs, and passwordless-sudo SSH from the operator workstation. For on-prem deployments there is no bundled automation — operators use their own hypervisor tooling. For AWS, OpenG2P ships `openg2p-aws-provision.sh` to create EC2 instances, security groups, key pair, and Elastic IP; a dedicated AWS Provisioning sub-page covers that path in full. Stage 2 ends when SSH into each VM succeeds without a password prompt.

## Key claims

- Stage 2 is the second of five stages: Procurement → **Provisioning** → Infrastructure → Environment → Modules.
- Exactly four VMs are required: Reverse Proxy, Compute, Storage, and an optional Backup node.
- All four VMs must run Ubuntu Server 24.04 LTS.
- The operator workstation needs `bash ≥ 4.0`, `ssh/scp`, `rsync`, `openssl`, `git`, and a WireGuard client throughout Stages 2–5; AWS CLI v2 is needed only for the AWS provisioning path; `kubectl` and `helm ≥ 3.x` are added from Stage 4 onward.
- macOS ships bash 3.2, which is incompatible; the orchestrator hard-fails with a `[FATAL]` error and requires `brew install bash` (bash 5.x) before it will start.
- Windows is supported only through WSL2 + Ubuntu; native PowerShell/cmd is explicitly unsupported.
- On-prem: the implementer is responsible for provisioning (vSphere, KVM, Proxmox, Hyper-V, Terraform, etc.); no bundled automation is provided.
- On-prem requirements: same private subnet for all four VMs; Reverse Proxy needs a public IP or NAT/DNAT; internet egress from all VMs during install.
- AWS path: `openg2p-aws-provision.sh` creates EC2 instances, security groups, key pair, and Elastic IP; leaving `admin_cidr` blank defaults to `0.0.0.0/0` and should be locked down for long-lived production.
- The AWS provisioning path is fully documented in a sub-page (`production-automation/aws-provisioning.md`).
- Stage 2 completion criterion: SSH into each VM as a sudo-enabled user without a password prompt from the deployer workstation.

## Terminology introduced

- **Reverse Proxy (RP)** — the VM that sits at the network edge, receives WireGuard UDP and admin SSH, and terminates external traffic.
- **Compute node** — the VM on which the RKE2 Kubernetes workloads run.
- **Storage node** — the VM dedicated to NFS/persistent-volume storage.
- **Backup node** — optional fourth VM; enabled via `backup_node.enabled: true` in the AWS provisioning config.
- **`openg2p-aws-provision.sh`** — the bundled shell script that automates AWS EC2 provisioning for the four-VM topology.
- **`admin_cidr`** — AWS security-group parameter restricting SSH and ICMP ping to the admin workstation's IP range; blank defaults to `0.0.0.0/0`.
- **Operator workstation** — the deployer's laptop or jump host from which all install stages are driven over SSH.

## Cross-references

- Stage 1 (Prerequisites & Procurement) — referenced as the source of compute specs and network plan inputs.
- Stage 3 Infrastructure Automation (`production-automation/`) — the destination after Stage 2 completes; installs RKE2, Istio, Rancher, WireGuard, Nginx, NFS, and host PostgreSQL.
- AWS Provisioning sub-page (`production-automation/aws-provisioning.md`) — covers IAM permissions, what gets created, costs, and teardown for the AWS path.
- Stage 4 Environment Setup (`environment-setup-multi-node.md`) — introduces `kubectl` and `helm` requirements.
- WireGuard — required VPN client for accessing Rancher and application UIs (Keycloak, MinIO, Superset) post-install.
- Rancher — cluster management UI accessed over WireGuard after Stage 3.
- RKE2 — Kubernetes distribution installed in Stage 3.

## Notes for synthesis

- The five-stage deployment flow (Procurement → Provisioning → Infrastructure → Environment → Modules) is a key structural pattern for the entity page covering the `openg2p-deployment` repository; this page is the authoritative label for Stage 2.
- The macOS bash-version gotcha (shebang resolves via PATH, so `brew install bash` alone is insufficient without a fresh shell) is a non-obvious operational constraint worth preserving in the entity or playbook layer.
- No bundled on-prem provisioning is a deliberate gap — not an oversight — and is worth flagging in any playbook that discusses on-prem deployments.
- The `admin_cidr` defaulting to `0.0.0.0/0` is a security-relevant default that synthesis should surface in any security or hardening concept page.
