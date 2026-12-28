---
title: Prerequisites & Procurement
type: source
slug: source-gitbook-operations-deployment-prerequisites-procurement
sources:
  - gitbook/operations/deployment/prerequisites-procurement.md
related: []
tags:
  - deployment
  - infrastructure
  - procurement
  - production
  - kubernetes
  - networking
  - tls
  - dns
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: high
source_hash: c0a0b5e5e4080d99239cbedf092315763d51e825bd6a836bd223e73a2ea89691
source_urls:
  - >-
    https://docs.openg2p.org/operations/deployment/infrastructure-setup/prerequisites-procurement
---
## Origin

GitBook documentation page at `gitbook/operations/deployment/prerequisites-procurement.md` — part of the OpenG2P operations/deployment section. Targeted at DevOps readers preparing a single production environment.

## Summary

This page details everything that must be procured and in place before the OpenG2P production install begins. It covers four compute VMs (Reverse Proxy, Compute, Storage, Backup) on Ubuntu 24.04 LTS, three DNS A records, one wildcard TLS certificate, SSH access with passwordless sudo, and firewall ingress rules at the network boundary. The page applies to both on-prem and AWS self-provisioned environments, flagging the four points where they differ (public IP, admin DNS zone, firewall mechanism, VPN DNS resolver). Two long-lead items are singled out: compute provisioning and TLS certificate issuance (2–4 weeks from a commercial or sovereign CA), both of which must be requested before any server work begins.

## Key claims

- Deployment requires exactly four VMs: Reverse Proxy (2 vCPU / 4 GB / 64 GB SSD), Compute (16 vCPU / 64 GB / 128 GB SSD), Storage (8 vCPU / 32 GB / 256 GB SSD), and Backup (4 vCPU / 8 GB / 64 GB root + ≥1 TB repo volume).
- The Backup VM hard-fails preflight if below 4 vCPU / 8 GB.
- The Compute VM fits approximately 2 environments with all modules; expand for more.
- All four VMs must be on the same private subnet with internet egress available during install.
- Three DNS records are required: `rancher.<DOMAIN>` → private IP (admin/VPN-only), `<DOMAIN>` apex → public IP, `*.<DOMAIN>` wildcard → public IP.
- One wildcard TLS certificate covering both `*.<DOMAIN>` and the apex `<DOMAIN>` is sufficient for all admin and citizen-facing services.
- Let's Encrypt is explicitly not recommended for production; governments typically require a commercial CA (DigiCert, GlobalSign, Sectigo) or a sovereign CA.
- Install scripts auto-detect four certificate formats: PEM fullchain+key, separate PEM, PFX/P12, and ZIP bundle.
- Admin tools (Rancher) and per-environment service UIs are never exposed publicly — only reachable over Wireguard VPN.
- Public ports 80/443 are opened at the environment-setup stage, not during infra setup.
- Per-host `ufw` firewall is configured automatically by the installer; only boundary rules need manual configuration.
- On AWS, recommended instance types are roughly `t3a.medium` (RP), `m5a.4xlarge` (Compute), `t3a.2xlarge` (Storage), `t3a.xlarge` (Backup).
- The five deployment-specific values that must be determined first are: `DOMAIN`, `RP_PRIVATE_IP`, `RP_PUBLIC_IP`, `ADMIN_CIDR`, `SSH_USER`.
- The five-stage production deployment flow is: Procurement → Provisioning → Infrastructure → Environment → Modules.
- An advanced option allows a separate admin domain with a second wildcard cert, configured via per-service `*_hostname` / `tls_*` keys in `prod-config.yaml`.

## Terminology introduced

- **DOMAIN** — the base domain for the deployment; every hostname is a subdomain of it.
- **RP_PRIVATE_IP** — the Reverse Proxy VM's primary NIC IP; admin hostnames resolve here and are reachable only over VPN.
- **RP_PUBLIC_IP** — the RP's internet-reachable address; also the Wireguard endpoint.
- **ADMIN_CIDR** — the public IP or range allowed to SSH to the VMs (deployer workstation or jump host).
- **SSH_USER** — the Linux user with passwordless sudo on all four VMs.
- **Channel separation** — the design pattern where public and admin traffic are separated by firewall + nginx rather than separate network interfaces; each VM is single-NIC.
- **Reverse Proxy** — the VM handling TLS termination and acting as the Wireguard VPN endpoint.
- **Compute** — the single Kubernetes node VM.
- **Storage** — the VM hosting PostgreSQL and NFS.
- **Backup** — the VM holding the pgBackRest and restic backup repository.
- **openg2p-aws-provision.sh** — an optional bundled script for AWS VM provisioning.
- **prod-config.yaml** — the deployer's configuration file referenced by the infrastructure automation scripts.

## Cross-references

- Infrastructure Automation / production-automation page — install steps after procurement
- Provisioning page — operator workstation setup
- OpenG2P Deployment Architecture / OpenG2P Deployment Model — conceptual background, channel separation
- DNS & TLS Certificates deployment guide — certificate formats in government procurement, wildcard vs per-FQDN certs
- Environment setup (multi-node) — environment and module installation stages
- Private Access Channel deployment guide — rationale for VPN-only admin access
- RKE2 — Kubernetes distribution referenced in install context
- Rancher — admin tool reachable only over VPN
- Keycloak, MinIO, Superset — per-environment services covered by the wildcard cert
- pgBackRest, restic — backup tools running on the Backup VM
- Wireguard — VPN technology used for the admin access channel

## Notes for synthesis

- The page is explicit that it covers procurement requirements only and defers install steps to other pages; the five-stage flow provides useful sequencing context for any deployment playbook.
- The 2–4 week TLS certificate lead time is a notable operational constraint that should surface in any deployment planning playbook.
- The page does not specify a Kubernetes version or RKE2 version, nor the exact Helm chart versions — those presumably live in the infrastructure automation page.
- On-prem vs AWS differences are well-structured; the four-row table is a useful reference for a comparison or playbook page.
- The claim that the Compute VM "fits ~2 environments with all modules" is a rough sizing heuristic, not a hard guarantee — confidence on that specific claim is medium.
