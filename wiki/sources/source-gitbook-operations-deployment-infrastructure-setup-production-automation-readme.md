---
title: Production Infrastructure Automation (README)
type: source
slug: >-
  source-gitbook-operations-deployment-infrastructure-setup-production-automation-readme
sources:
  - >-
    gitbook/operations/deployment/infrastructure-setup/production-automation/README.md
related: []
tags:
  - deployment
  - infrastructure
  - automation
  - kubernetes
  - production
  - rke2
  - wireguard
  - nginx
created: 2026-09-13T00:00:00.000Z
updated: 2026-09-13T00:00:00.000Z
confidence: high
source_hash: 7e75c46f7e9a71d1e9a8ec5c4fbdc6566278ba51e6057a8e06988040d7ee21b7
source_urls:
  - >-
    https://docs.openg2p.org/latest/operations/deployment/infrastructure-setup/production-automation
---
## Origin

GitBook page at `gitbook/operations/deployment/infrastructure-setup/production-automation/README.md`, part of the OpenG2P operations/deployment documentation.

## Summary

This document describes the production deployment automation for the OpenG2P platform, which provisions three role-specialised Ubuntu 24.04 VMs — Reverse Proxy, Compute (Kubernetes), and Storage — from an admin's laptop using a single orchestrator script (`openg2p-prod.sh`). The automation is idempotent and resumable, with completed steps tracked via state markers on each node (`/var/lib/openg2p/deploy-state/`) and laptop-side markers under `automation/production/.state/`. Installation runs in 25–40 minutes and ends with one OpenG2P environment scaffolded (namespace, Rancher Project, Istio Gateway, external-PG secret, Helm repos); Commons (`openg2p-commons-base` + `openg2p-commons-services`) is explicitly out of scope and must be installed from the Rancher UI separately. A fourth Backup node is required for production but is set up by a separate backup automation tool.

## Key claims

- The production automation provisions exactly three VMs: **Reverse Proxy** (Nginx + Wireguard), **Compute** (RKE2 Kubernetes, Istio, Rancher, Prometheus/Grafana, OpenTelemetry/Loki), and **Storage** (NFS + host PostgreSQL 16). The Backup node is a fourth, required production VM set up by separate automation.
- The orchestrator (`openg2p-prod.sh`) runs entirely from the admin's laptop using bash, ssh, and rsync — no server-side agent or separate control-plane machine required.
- Idempotency is dual-layer: laptop-side `.state/orchestrator/*.done` markers track which phases were issued; per-node `/var/lib/openg2p/deploy-state/*.done` markers skip already-complete sub-steps when a role script is re-invoked.
- Stale laptop-side markers (e.g., after re-provisioning VMs while reusing the same `prod-config.yaml`) will silently cause the orchestrator to skip all phases and print "SETUP COMPLETE" on bare machines. `--reset-laptop` clears them.
- The RP uses a **single-NIC topology**; channel separation (public citizen-facing vs. private admin) is enforced by firewall and Nginx allowlist, not by physical interfaces.
- Rancher uses **local authentication only** — no SSO. Keycloak is a per-environment, per-application identity provider installed separately with Commons, not a Rancher login mechanism.
- The environment scaffolding stage (phase 5) reaches the Kubernetes API via an SSH tunnel to the compute node; Wireguard is not required for scaffolding but is required for subsequent Rancher UI access and day-2 `kubectl`.
- Commons is explicitly **not** installed by the orchestrator. It must be installed from the Rancher UI (`openg2p-commons-base` then `openg2p-commons-services`) after scaffolding.
- The external-PostgreSQL secret (`commons-postgresql`) is prepared automatically during environment scaffolding by reading the auto-generated password from the Storage node over SSH; no manual copy is needed.
- Wireguard `PostUp` forwarding rules must use `-I FORWARD 1` (insert at top) rather than `-A FORWARD` (append), or ufw's default drop policy silently blocks forwarded traffic while INPUT traffic to the RP's private IP continues to work (causing a confusing partial failure mode).
- On macOS, `dig` bypasses the system resolver; `dscacheutil -q host` must be used to verify DNS resolution through Wireguard.
- Two config files govern the install: operator-authored `prod-config.yaml` (keys tagged `[USER]`, `[CUSTOMER]`, `[AWS]`) and auto-generated `provision-output.yaml` (written by the AWS provisioner as an overlay; keys in it take precedence).
- The orchestrator publishes a completion summary to `automation/production/setup-output/SETUP-SUMMARY.txt` including the Rancher admin password and Wireguard peer config paths.
- TLS certificates are customer-supplied (real CA); no local CA is generated. Wildcard certs (`*.<domain>`) are recommended so they also cover per-environment service hostnames.
- Phase sequence (5 phases, run in order): Storage phase 1 → Compute phase 1 → Reverse Proxy phase 1 → Compute phase 2 (helmfile sync) → Environment scaffolding (SSH tunnel, laptop-side).
- OpenTelemetry + Grafana Loki replaces the older Fluentd/OpenSearch log pipeline for cluster-wide logging.
- The uninstall script (`openg2p-prod-uninstall.sh`) wipes the OpenG2P installation off the VMs but preserves the VMs themselves and, by default, PostgreSQL data and NFS export contents on the Storage node (`--purge-data` required to delete those).
- Citizen-facing public domains and public 80/443 are explicitly out of scope for this automation; they are a separate step.

## Terminology introduced

- **Reverse Proxy (RP)** — the VM role running Nginx + Wireguard; the entry point for both public and admin traffic.
- **Compute** — the VM role running RKE2 Kubernetes + Istio + Rancher + monitoring + logging.
- **Storage** — the VM role running host PostgreSQL 16 + NFS server.
- **Backup** — the fourth VM role (required for production), provisioned by separate backup automation, not this script.
- **Private channel** — admin-only traffic path through Wireguard VPN to the RP's private IP, used for Rancher and day-2 `kubectl`.
- **Public channel** — citizen-facing traffic; not opened by this automation (out of scope).
- **Environment scaffolding** — the set of Kubernetes/Rancher objects (namespace, Rancher Project, Istio Gateway, external-PG secret, Helm ClusterRepo) installed by phase 5 of the orchestrator; does not include Commons or product modules.
- **Commons** — `openg2p-commons-base` + `openg2p-commons-services` Helm charts; installed from Rancher UI only, not by the orchestrator.
- **Local authentication (Rancher)** — Rancher's built-in user store; admin users created directly in Rancher, no external SSO.
- **`--reset-laptop`** — orchestrator flag that clears laptop-side `.state/` markers without touching the nodes.
- **`--purge-data`** — uninstall flag that deletes PostgreSQL data dir and NFS export contents on the Storage node (irreversible).
- **`prod-config.yaml`** / **`provision-output.yaml`** — the two config files; the latter is an overlay from the AWS provisioner whose keys win on conflict.
- **`wg_peer_dns`** — optional config key to push a DNS resolver IP to Wireguard peers; must reside inside `wg_subnet` or `private_subnet`.
- **`install_environment`** — boolean config switch; `true` (default) runs environment scaffolding after infrastructure; `false` stops after infra.

## Cross-references

- OpenG2P Deployment Architecture (`openg2p-deployment-model.md`) — covers deployment models (Sandbox, Production Minimum, Production High-Availability) and channel separation.
- Single-Node Automation — simpler counterpart for sandboxes; shares code patterns with the production orchestrator.
- Backup Automation (`../../backups/`) — separate tooling for the fourth (Backup) node, required for production.
- Environment Setup multi-node (`environment-setup-multi-node.md`) — the stage after infrastructure; covers Commons install, multi-environment setups, and uninstall of environment scaffolding.
- Prerequisites & Procurement (`prerequisites-procurement.md`) — compute sizing, DNS records, TLS certificate requirements, firewall rules.
- AWS Provisioning (`aws-provisioning.md`) — optional step to provision the three VMs on AWS before running the orchestrator.
- DNS & TLS Certificates (`deployment-guide/dns-and-certificates.md`) — wildcard vs. per-FQDN trade-offs.
- `openg2p-deployment` GitHub repository — source code under `automation/production/`.
- RKE2 (Rancher Kubernetes Engine 2) — the Kubernetes distribution installed on the Compute node.
- Istio — service mesh installed on Compute via `istioctl` + helmfile.
- Rancher — cluster manager installed on Compute with embedded Postgres, local authentication.
- Wireguard — VPN server installed on the Reverse Proxy node for private-channel access.
- NFS-CSI driver — default StorageClass (`nfs-csi`) on the cluster, backed by the Storage node's NFS export.
- Helmfile — drives platform component installs (Istio, Rancher, monitoring, logging) on Compute phase 2.
- OpenTelemetry + Grafana Loki — cluster-wide log pipeline (replaces Fluentd/OpenSearch).
- Prometheus + Grafana — monitoring stack (Rancher monitoring 105.0.0).
- Keycloak — per-environment identity provider for OpenG2P applications (not Rancher's login; installed separately with Commons).

## Notes for synthesis

- The document makes a clear and repeated distinction between infrastructure (this automation) and application layers (Commons, product modules) — useful for any entity page on the deployment pipeline to capture this layered responsibility model.
- The dual-layer idempotency design (laptop markers + node markers) is architecturally non-obvious and worth capturing in any entity page on the production orchestrator; the "silent skip on stale markers" failure mode is a known sharp edge explicitly called out.
- The Wireguard `PostUp` `-I FORWARD 1` vs. `-A FORWARD` gotcha is a specific operational footgun with a non-obvious symptom (partial connectivity — INPUT works, forwarding silently drops); worth noting in any operational entity page.
- The document is self-consistent; no internal contradictions detected.
- The technology stack table provides specific version numbers (RKE2 v1.35.8+rke2r1, Istio 1.24.1, Helm v3.17.3, Helmfile v1.1.0, Rancher 2.15.1, NFS-CSI v4.7.0, PostgreSQL 16) that should be treated as point-in-time and not hardcoded in entity pages — point at this source instead.
- The explicit "Out of scope" list (Commons, product modules, public channel, local Docker registry, local Git, air-gap, backup) is valuable for synthesis: it defines the boundary of what production scaffolding covers.
