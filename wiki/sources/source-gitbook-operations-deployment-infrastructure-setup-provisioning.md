---
title: Provisioning — Stage 2 of Production Deployment
type: source
slug: source-gitbook-operations-deployment-infrastructure-setup-provisioning
sources:
  - gitbook/operations/deployment/infrastructure-setup/provisioning.md
related: []
tags:
  - deployment
  - infrastructure
  - provisioning
  - operations
  - aws
  - on-prem
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: bae776b33954eab150ae5dfffd443dcffcc68d79ca39cc38c84e5459aed20f8c
source_urls:
  - >-
    https://docs.openg2p.org/latest/operations/deployment/infrastructure-setup/provisioning
---
## Origin

GitBook page at `gitbook/operations/deployment/infrastructure-setup/provisioning.md`, part of the OpenG2P production deployment operations guide.

## Summary

This page covers Stage 2 of the five-stage OpenG2P production deployment flow: provisioning three Ubuntu 24.04 LTS VMs (Reverse Proxy, Compute, Storage) that Stage 3's infrastructure automation installs onto. It specifies the deployer's workstation requirements — supported OSes (Ubuntu/Debian, Fedora/RHEL, macOS 12+, Windows via WSL2), required tools per stage, and install commands for each platform. Two provisioning paths are described: on-prem (no bundled automation; operator uses their own hypervisor tooling) and AWS (a bundled shell script creates EC2 instances, security groups, key pair, and Elastic IP). The page is complete when the deployer can SSH into each VM with passwordless sudo.

## Key claims

- The deployment is a five-stage sequence: Procurement → Provisioning → Infrastructure → Environment → Modules.
- Three VMs are required: Reverse Proxy, Compute, Storage — all on the same private subnet; the RP needs a public/NAT-reachable address.
- The install orchestrator requires bash ≥ 4.0; macOS ships bash 3.2 and will produce a fatal error at launch — `brew install bash` is the required fix.
- Windows is supported only via WSL2 + Ubuntu; native PowerShell/cmd is explicitly unsupported.
- `kubectl` and `helm` are only needed from Stage 4 onward; Stage 2 and 3 require only `bash`, `ssh`/`scp`, `rsync`, `openssl`, and `git`.
- AWS CLI v2 is required only for the AWS provisioning path (not on-prem).
- There is no bundled on-prem provisioning automation; operators use their own hypervisor tooling (vSphere, KVM, Proxmox, Hyper-V, Terraform, etc.).
- OpenG2P bundles `openg2p-aws-provision.sh` to create the three EC2 instances, security groups, key pair, and Elastic IP on AWS.
- All three VMs need internet egress during install (for apt, RKE2, and Helm chart downloads).
- SSH access must be passwordless sudo from the deployer's workstation, restricted to the admin CIDR defined in Stage 1.

## Terminology introduced

- **Reverse Proxy VM (RP)** — one of the three production nodes; handles ingress and requires a public/NAT-reachable IP.
- **Compute VM** — one of the three production nodes; runs application workloads.
- **Storage VM** — one of the three production nodes; provides persistent storage.
- **Admin CIDR** — the IP range authorised for SSH access to the VMs, agreed in Stage 1 procurement.
- **openg2p-aws-provision.sh** — bundled shell script for automated AWS EC2 provisioning.

## Cross-references

- Stage 1: Prerequisites & Procurement page (linked as `prerequisites-procurement.md`)
- Stage 3: Infrastructure Automation (`three-node-automation/`)
- Stage 3 AWS sub-page: AWS Provisioning (`three-node-automation/aws-provisioning.md`)
- Stage 4: Environment Setup Multi-Node (`environment-setup-multi-node.md`)
- openg2p-deployment repository (source of the orchestrator scripts)

## Notes for synthesis

- The page is narrowly procedural; it carries no rationale for the three-VM split beyond implicit separation of concerns (proxy / compute / storage). The entity or concept synthesis pass should look for architectural rationale elsewhere.
- The macOS bash-version gotcha is a concrete operational constraint worth surfacing in any deployment entity or playbook page targeting mixed-OS teams.
- The AWS provisioning script (`openg2p-aws-provision.sh`) is mentioned here but documented on a separate page; that page should also be ingested to complete the AWS provisioning picture.
