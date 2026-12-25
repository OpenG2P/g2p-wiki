---
title: Prerequisites & Procurement for OpenG2P Production Deployment
type: source
slug: source-gitbook-operations-deployment-prerequisites-procurement
sources:
  - gitbook/operations/deployment/prerequisites-procurement.md
related:
  - concept-openg2p-deployment
  - entity-openg2p-deployment
tags:
  - deployment
  - infrastructure
  - procurement
  - networking
  - tls
  - dns
  - compute
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: fcc1a396b68f4f60f54f36130512fa2c93730c8e6a9a851cd9b88a233f1b4ceb
source_urls:
  - https://docs.openg2p.org/operations/deployment/infrastructure-setup/prerequisites-procurement
---
## Origin

GitBook page at `gitbook/operations/deployment/prerequisites-procurement.md`, part of the OpenG2P operations/deployment documentation tree.

## Summary

This page specifies what must be procured and in place before beginning an OpenG2P production installation: four Ubuntu 24.04 LTS VMs (Reverse Proxy, Compute, Storage, Backup), three DNS A records, one wildcard TLS certificate, SSH access with passwordless sudo, and boundary firewall rules. It targets a single-environment production deployment and is explicitly scoped to procurement only — install steps are deferred to the Infrastructure Automation page. The two long-lead items are compute provisioning and TLS certificate issuance (typically 2–4 weeks from a commercial or sovereign CA), and the page advises starting both before touching any server. Both on-premises and AWS deployments are supported with four specific differences called out (public IP assignment, admin DNS zone, firewall mechanism, and VPN DNS resolver).

## Key claims

- Four VMs are required: Reverse Proxy (2 vCPU / 4 GB / 64 GB SSD), Compute (16 vCPU / 64 GB / 128 GB SSD), Storage (8 vCPU / 32 GB / 256 GB SSD), Backup (4 vCPU / 8 GB / 64 GB root + ≥1 TB repo volume).
- The Backup VM install hard-fails below 4 vCPU / 8 GB; these are the only VMs with a hard preflight floor explicitly stated.
- The Compute VM fits approximately two full environments with all modules; additional environments require expanding it.
- Three DNS A records are required: `rancher.<DOMAIN>` → private IP (admin, VPN-only), apex `<DOMAIN>` → public IP (citizen), wildcard `*.<DOMAIN>` → public IP (citizen). The explicit `rancher.` record takes precedence over the wildcard.
- A single wildcard TLS certificate covering both `*.<DOMAIN>` and the apex `<DOMAIN>` serves all admin and citizen-facing subdomains.
- Let's Encrypt is explicitly disallowed for production; most governments require a commercial CA (DigiCert, GlobalSign, Sectigo) or a national/sovereign CA.
- Accepted cert formats: PEM fullchain + key, separate PEM (cert + chain + key), PFX/P12, and ZIP bundle (Sectigo/DigiCert style).
- The cert team needs no access to OpenG2P servers; cert files are delivered to the deployer and referenced by path in `prod-config.yaml`.
- Admin tools (Rancher) and per-environment service UIs (Keycloak, MinIO, Superset) are never exposed publicly — reachable only over Wireguard VPN.
- Public ports 80 and 443 are opened at the environment-setup stage, not during infra setup.
- On AWS, admin DNS must use a Route 53 private hosted zone attached to the VPC; public DNS uses a Route 53 public zone.
- The five deployment-specific values that must be determined first are: `DOMAIN`, `RP_PRIVATE_IP`, `RP_PUBLIC_IP`, `ADMIN_CIDR`, `SSH_USER`.
- Approximate AWS instance equivalents: `t3a.medium` (RP), `m5a.4xlarge` (Compute), `t3a.2xlarge` (Storage), `t3a.xlarge` (Backup with separate ≥1 TB gp3 data volume).
- An optional advanced pattern exists for a separate admin domain using a second wildcard cert and per-service `*_hostname`/`tls_*` keys in `prod-config.yaml`.

## Terminology introduced

- **DOMAIN** — the base domain for a deployment; every hostname is a subdomain of it.
- **RP_PRIVATE_IP** — the Reverse Proxy VM's primary NIC IP; admin hostnames resolve here (VPN-only).
- **RP_PUBLIC_IP** — the RP's internet-reachable address and the Wireguard endpoint; Elastic IP on AWS, or the NAT/DNAT address on-premises.
- **ADMIN_CIDR** — the public IP `/32` or office range permitted to SSH to the VMs.
- **SSH_USER** — Linux user with passwordless sudo on all four VMs.
- **Channel separation** — the architectural pattern where public (citizen) and private (admin) traffic are directed to different IP targets via DNS, handled by the firewall and nginx rather than multiple NICs.
- **Reverse Proxy VM** — the single VM handling TLS termination and the Wireguard endpoint.
- **Backup VM** — the VM holding the backup repository using pgBackRest and restic; has a hard 4 vCPU / 8 GB preflight floor.

## Cross-references

- OpenG2P Deployment Architecture (conceptual background on deployment model and channel separation)
- Infrastructure Automation / production-automation (install steps that follow procurement)
- Provisioning page (operator workstation setup; OS and tooling requirements)
- Environment setup multi-node (modules installation stage following infrastructure setup)
- DNS & TLS Certificates guide (cert formats in government procurement context)
- Private Access Channel guide (rationale for admin tools behind VPN)
- `prod-config.yaml` (the configuration file referencing cert file paths and per-service hostname/TLS keys)
- Wireguard (VPN technology used for admin channel)
- Rancher (Kubernetes management UI; one of the admin tools gated behind VPN)
- Keycloak, MinIO, Superset (per-environment service UIs mentioned as VPN-gated admin tools)
- pgBackRest, restic (backup tools running on the Backup VM)
- RKE2, Helm (referenced as requiring internet egress during install)
- `openg2p-aws-provision.sh` (optional bundled script for AWS VM provisioning)
- Route 53 (AWS DNS service for both public and private hosted zones)

## Notes for synthesis

- The five-stage production deployment flow (Procurement → Provisioning → Infrastructure → Environment → Modules) is stated explicitly and is a useful structural claim for a concept or playbook page on deployment sequencing.
- The hard preflight floor on the Backup VM (4 vCPU / 8 GB) is the only instance where the installer is said to hard-fail on under-spec hardware — worth surfacing in any deployment-readiness checklist.
- The "no Let's Encrypt in production" rule has an implicit government-procurement rationale; synthesis passes touching deployment guidance should carry this constraint forward.
- The page explicitly defers to other pages for conceptual background; it is procedural/prescriptive in scope. Any entity page for the deployment architecture should cross-reference this for the procurement precondition details.
- The optional separate-admin-domain pattern is mentioned briefly without full detail; synthesis should flag it as a low-confidence branch until the Infrastructure Automation page is ingested.
