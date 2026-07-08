---
title: 'Provisioning: Stage 2 — Four VMs for Production Deployment'
type: source
slug: source-gitbook-operations-deployment-infrastructure-setup-provisioning
sources:
  - gitbook/operations/deployment/infrastructure-setup/provisioning.md
related:
  - entity-openg2p-deployment
tags:
  - deployment
  - provisioning
  - infrastructure
  - aws
  - on-prem
  - workstation
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: a3d9ced947b59611bc3cae4952b208ff800c7b581b9a438f21828e95e8f8d254
source_urls:
  - >-
    https://docs.openg2p.org/latest/operations/deployment/infrastructure-setup/provisioning
---
## Origin

GitBook page at `gitbook/operations/deployment/infrastructure-setup/provisioning.md` — Stage 2 of the OpenG2P production deployment guide covering VM provisioning and operator workstation setup.

## Summary

Stage 2 of the production deployment flow focuses on standing up four Ubuntu 24.04 VMs (Reverse Proxy, Compute, Storage, Backup) that Stage 3's infrastructure automation will install onto. The page covers two provisioning paths — on-prem (bring-your-own hypervisor, no bundled automation) and AWS (bundled `openg2p-aws-provision.sh` script). Before provisioning begins, the operator must configure a workstation running Ubuntu/Debian, Fedora/RHEL, macOS 12+, or Windows via WSL2, with a specific set of tools installed in phases (core tools for Stages 2–3, AWS CLI optionally for Stage 2, kubectl/helm for Stage 4+). The deployment flow is five stages: Procurement → Provisioning → Infrastructure → Environment → Modules. Once the four VMs are reachable over SSH with passwordless sudo, Stage 2 is complete.

## Key claims

- The production deployment has five ordered stages: Prerequisites & Procurement, Provisioning, Infrastructure Automation, Environment Setup, and Module Install.
- Four VMs are required: Reverse Proxy, Compute, Storage, and Backup — all running Ubuntu Server 24.04 LTS.
- All four VMs must be on the same private subnet; only the Reverse Proxy requires an internet-reachable address (public IP, NAT/DNAT, or AWS Elastic IP).
- macOS ships with bash 3.2, which is too old; the orchestrator requires bash 4+ (`mapfile`, associative arrays) and hard-fails with a `[FATAL]` message if the wrong version is detected.
- The operator's workstation must have `bash ≥ 4.0`, `ssh`/`scp`, `rsync`, `openssl`, `git`, and a WireGuard client at minimum; AWS CLI v2 is additionally required for the AWS provisioning path; `kubectl` and `helm ≥ 3.x` are required from Stage 4 onward.
- On-prem provisioning is bring-your-own — no bundled automation; the implementer uses their own hypervisor tooling (vSphere, KVM, Proxmox, Hyper-V, Terraform, etc.).
- AWS provisioning is handled by a bundled script (`openg2p-aws-provision.sh`) that creates EC2 instances, security groups, a key pair, and an Elastic IP.
- Internet egress from all four VMs is required during install for apt, RKE2, and Helm chart downloads.
- SSH access from the deployer workstation must be passwordless sudo, restricted to the admin CIDR established in Stage 1.
- WireGuard VPN is used post-install to access Rancher and all app UIs (Keycloak, MinIO, Superset, etc.).

## Terminology introduced

- **Reverse Proxy (RP)** — the internet-facing VM in the four-VM topology; hosts Nginx and the WireGuard endpoint.
- **Compute node** — the VM that runs the RKE2 Kubernetes workloads.
- **Storage node** — the VM dedicated to NFS and persistent storage.
- **Backup node** — optional fourth VM; enabled via `backup_node.enabled: true` in the AWS provisioning script.
- **Stage 2** — the provisioning stage in the five-stage production deployment flow.
- **openg2p-aws-provision.sh** — the bundled AWS provisioning script that creates all required EC2 resources.
- **Admin CIDR** — the IP range from which the deployer workstation is allowed SSH access; established in Stage 1.

## Cross-references

- Stage 1 — Prerequisites & Procurement (referenced as the prior stage; covers compute specs and admin CIDR)
- Stage 3 — Infrastructure Automation / production-automation/ (installs RKE2, Istio, Rancher, WireGuard, Nginx, NFS, host PostgreSQL)
- AWS Provisioning sub-page (full procedure for the AWS path)
- Stage 4 — Environment Setup (multi-node)
- Stage 5 — Module Install
- `openg2p-deployment` repository (cloned on the operator workstation)

## Notes for synthesis

- The page references `production-automation/` and `production-automation/aws-provisioning.md` as child pages — these should be ingested and cross-linked if available.
- The five-stage deployment flow appears to be the canonical production topology for OpenG2P; an entity or concept page covering the overall deployment architecture would benefit from this sequencing.
- The macOS bash version gotcha is a notable operational hazard worth surfacing in any deployment runbook or playbook.
- No version pins are given for Ubuntu 24.04 alternative OS choices (the OS table lists Ubuntu 22.04+/Debian 12+/Fedora/RHEL/Rocky 9+/macOS 12+/Windows 10/11) — confidence on exact supported OS matrix is high as this is a direct claim from the source.
