---
title: Prerequisites & Procurement — OpenG2P Production Deployment
type: source
slug: source-gitbook-operations-deployment-prerequisites-procurement
sources:
  - gitbook/operations/deployment/prerequisites-procurement.md
related: []
tags:
  - deployment
  - infrastructure
  - procurement
  - tls
  - dns
  - networking
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 55b338a136dd22e07ecd39c878dea80ba4954e4f10174a4bf31269ad696c496d
source_urls:
  - >-
    https://docs.openg2p.org/latest/operations/deployment/prerequisites-procurement
---
## Origin

GitBook page at `gitbook/operations/deployment/prerequisites-procurement.md`, part of the Operations → Deployment section of the OpenG2P documentation.

## Summary

This page lists everything that must be procured and in place before running the OpenG2P production installer. It covers four categories: three-VM compute (Reverse Proxy, Compute, Storage, plus an optional Backup VM), DNS records, a wildcard TLS certificate, and SSH/firewall access. The page explicitly positions itself as step 1 of a five-step production deployment flow (Procurement → Provisioning → Infrastructure → Environment → Modules). Two items are flagged as long-lead: compute provisioning and TLS certificate issuance (2–4 weeks). Both on-prem and AWS deployments are supported with the same requirements, differing only in how public IP, DNS, and firewall rules are realised.

## Key claims

- Three VMs are required: Reverse Proxy (2 vCPU / 4 GB RAM / 64 GB SSD), Compute (16 vCPU / 64 GB RAM / 128 GB SSD), Storage (8 vCPU / 32 GB RAM / 256 GB SSD); a fourth Backup VM (2 vCPU / 8 GB / 512 GB HDD) is required before go-live.
- Compute runs one Kubernetes node; the stated spec fits approximately two environments with all modules.
- A single wildcard TLS certificate for `*.<DOMAIN>` with a SAN covering the apex `<DOMAIN>` serves all services — admin, per-environment, and citizen-facing — because all hostnames are subdomains of one base domain.
- Three DNS A records are required: `rancher.<DOMAIN>` → private RP IP (admin channel, VPN-only); apex `<DOMAIN>` → public RP IP; wildcard `*.<DOMAIN>` → public RP IP.
- Let's Encrypt is explicitly disallowed for production; governments require a commercial CA (DigiCert, GlobalSign, Sectigo) or a national/sovereign CA.
- TLS certificate files are delivered to the deployer's workstation and placed on the server by the install automation; the CA team needs no access to OpenG2P servers.
- Admin tools (Rancher and per-environment service UIs such as Keycloak, MinIO, Superset) are never exposed on public ports — they are reachable only over Wireguard VPN.
- Public ports 80 and 443 are opened at the environment-setup stage, not during infra setup.
- The installer auto-detects four TLS certificate formats: PEM fullchain+key (preferred), separate PEM (cert + chain + key), PFX/P12, and ZIP bundle (Sectigo/DigiCert).
- All VMs must be Ubuntu Server 24.04 LTS on the same private subnet with internet egress during install.
- SSH access with passwordless sudo from `ADMIN_CIDR` to all three primary VMs is a prerequisite; the per-host `ufw` firewall is configured automatically by the installer.
- Channel separation (public vs. private access) is handled by the firewall and nginx, not by multiple NICs — all VMs are single-NIC.

## Terminology introduced

- **DOMAIN** — base domain for the deployment; every hostname is a subdomain of it.
- **RP_PRIVATE_IP** — the Reverse Proxy VM's primary NIC IP; admin hostnames resolve here, reachable only over VPN.
- **RP_PUBLIC_IP** — the RP's internet-reachable address; also the Wireguard endpoint (Elastic IP on AWS, public/NAT IP on-prem).
- **ADMIN_CIDR** — deployer's workstation or jump-host public IP `/32` (or office range) permitted to SSH to the VMs.
- **SSH_USER** — Linux user with passwordless sudo on the VMs (typically `ubuntu`).
- **Reverse Proxy VM** — the VM that terminates TLS and acts as the Wireguard VPN endpoint; not expected to be heavily loaded.
- **Compute VM** — the Kubernetes node; single-node RKE2 cluster.
- **Storage VM** — hosts PostgreSQL and NFS for the cluster.
- **Backup VM** — holds the backup repository; required before go-live.
- **prod-config.yaml** — the deployer-facing configuration file referenced by the three-node infrastructure automation scripts.

## Cross-references

- Three-node infrastructure automation (install guide, step 3 in the deployment flow)
- Environment setup (multi-node) — step 4, also where public ports 80/443 are opened
- OpenG2P Deployment Architecture / Deployment Model — conceptual background for channel separation
- DNS & TLS Certificates page — cert formats in government procurement context
- Private Access Channel page — rationale for admin tools behind VPN
- Operator's workstation section of the Provisioning page — required OS and tooling for the deployer
- `openg2p-aws-provision.sh` — optional bundled AWS provisioning script

## Notes for synthesis

- The page states the Compute VM spec "fits ~2 environments with all modules" — this is a useful capacity planning anchor for an entity or deployment concept page, but it is expressed loosely; synthesis should note the qualifier.
- The explicit prohibition on Let's Encrypt for production is a noteworthy operational policy claim that should surface in any deployment concept or playbook page.
- The five-step deployment flow (Procurement → Provisioning → Infrastructure → Environment → Modules) is a structural claim that could seed or validate a playbook page covering the full deployment lifecycle.
- The "single wildcard cert serves everything" design is an architectural decision explained inline (because all hostnames are subdomains of one base domain); the rationale is present in the source and worth carrying into an entity or concept page on deployment architecture.
- No contradictions with other known sources detected from this content alone.
