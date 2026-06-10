---
title: Three-Node Infrastructure Automation (GitBook README)
type: source
slug: >-
  source-gitbook-operations-deployment-infrastructure-setup-three-node-automation-readme
sources:
  - >-
    gitbook/operations/deployment/infrastructure-setup/three-node-automation/README.md
related: []
tags:
  - deployment
  - infrastructure
  - automation
  - kubernetes
  - three-node
  - production
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: b2c8451a8629497a75da36ba6b9ec817ef66c18aba2732500e3ff2a76db32e35
source_urls:
  - >-
    https://docs.openg2p.org/latest/operations/deployment/infrastructure-setup/three-node-automation
---
## Origin

GitBook page at `operations/deployment/infrastructure-setup/three-node-automation/README.md` in the OpenG2P documentation repository — the primary operator reference for the production three-node infrastructure automation script.

## Summary

This document describes the `openg2p-prod.sh` orchestrator script that provisions a complete production OpenG2P infrastructure across three Ubuntu 24.04 VMs from an admin's laptop in a single command. The three VMs are role-specialised: a Reverse Proxy node (Nginx + Wireguard VPN), a Compute node (RKE2 Kubernetes + Istio + Rancher + monitoring + logging), and a Storage node (NFS + host PostgreSQL 16). The orchestrator is idempotent and resumable via laptop-side `.state/` markers and per-node `/var/lib/openg2p/deploy-state/` markers. After infrastructure is up, an optional environment stage installs one OpenG2P environment (commons-base + commons-services Helm charts) wired to the host PostgreSQL on the Storage node. The source code lives in the `openg2p-deployment` repository under `automation/production/`.

## Key claims

- The orchestrator runs entirely from the admin's laptop over SSH + rsync; no agent is deployed to the nodes.
- Three role-specialised VMs are required: Reverse Proxy (Nginx + Wireguard), Compute (RKE2 single-control-plane), Storage (NFS + host PostgreSQL 16).
- Admin tools (Rancher, Grafana, Prometheus) are accessible **only** over the Wireguard VPN (private channel); citizen-facing services use the public channel.
- Rancher uses **local authentication** — admin users are created directly in Rancher, with no external SSO. The OpenG2P applications' Keycloak is a separate, per-environment identity provider.
- Two config files: `prod-config.yaml` (user-authored, flat YAML with `[USER]`/`[CUSTOMER]`/`[AWS]` tag hints) and `provision-output.yaml` (auto-written by the AWS provisioner as an overlay; its keys win on conflict).
- Customer-supplied TLS certificates (wildcard recommended) are provided as local paths; the orchestrator uploads them to the Reverse Proxy and validates them before pushing.
- Idempotency is two-layered: laptop-side `.state/orchestrator/*.done` files track whole-phase pushes; remote `/var/lib/openg2p/deploy-state/*.done` files track sub-steps within roles. Re-running skips completed work; `--force` re-runs everything.
- Stale laptop `.state/` markers from a prior provisioning cause the orchestrator to silently skip all phases and print "SETUP COMPLETE" against fresh machines. The fix is `--reset-laptop` before re-installing. From v1.x the orchestrator announces pre-existing markers at run start.
- The environment stage (phase 6–7) runs from the laptop and requires Wireguard to be up; if the VPN is not connected, it defers with instructions to re-run `--stage environment`.
- Environment stage installs `openg2p-commons-base` (Kafka, MinIO, Redis, SoftHSM, Keycloak) and `openg2p-commons-services` (Superset, ODK Central, IAM, Staff Portal) with in-cluster PostgreSQL disabled; both charts connect to host PostgreSQL on the Storage node.
- No OpenSearch in commons — cluster-wide logging is handled by OpenTelemetry + Grafana Loki at the infra layer.
- Total runtime is 25–40 minutes for the full install (infra + environment).
- Technology versions pinned in the source: RKE2 v1.33.6, Istio 1.24.1, Helm v3.17.3, Helmfile v1.1.0, Rancher 2.12.3, Rancher monitoring 105.0.0, NFS-CSI driver v4.7.0, Ubuntu 24.04 LTS.
- Uninstall is split into two scopes: `openg2p-prod-env-uninstall.sh` (removes environment workloads + data, leaves platform intact) and `openg2p-prod-uninstall.sh` (wipes platform off the VMs, leaves VMs and AWS infra intact). `--purge-data` is required to delete PostgreSQL data dir and NFS export contents.
- Wireguard forwarding rules must be **inserted** (`-I FORWARD 1`) not appended (`-A FORWARD`) to the Linux `FORWARD` chain, or forwarded traffic to the private subnet is silently dropped by ufw's default `FORWARD DROP` policy. Older installs can hot-fix this with `sed -i 's/-A FORWARD/-I FORWARD 1/g'` on the RP's `/etc/wireguard/wg0.conf`.
- `--validate-certs` and `--preflight` flags allow pre-install validation without touching the nodes. Preflight runs in parallel on all three nodes.
- Single-NIC Reverse Proxy is the only supported topology; channel separation is enforced by firewall + Nginx allowlist, not physical interfaces.
- The PostgreSQL superuser password is auto-generated during storage phase 1, stored at `/etc/openg2p/secrets/postgres-superuser.env` (root, mode 0600) on the Storage node, and read automatically by the environment stage over SSH.

## Terminology introduced

- **Reverse Proxy (RP) node** — the VM running Nginx + Wireguard, serving as the network boundary between public and private channels.
- **Compute node** — the VM running RKE2 single-control-plane Kubernetes, Istio, Rancher, monitoring, and logging.
- **Storage node** — the VM running NFS server and host PostgreSQL 16 for use by the environment's commons services.
- **Private channel** — the Wireguard VPN path used by admin tools (Rancher, Grafana, Prometheus); inaccessible from the public internet.
- **Public channel** — the Nginx path for citizen-facing services on public 443 (opened separately, not by this automation).
- **Environment stage** — the laptop-side phase that installs one OpenG2P environment (namespace, Rancher Project, Istio Gateway, commons-base + commons-services) into the cluster after infrastructure is up.
- **commons-base** — the Helm chart bundle covering Kafka, MinIO, Redis, SoftHSM, and Keycloak.
- **commons-services** — the Helm chart bundle covering Superset, ODK Central, IAM, Staff Portal UI, and Staff Portal API.
- **`prod-config.yaml`** — the single flat YAML config file authored by the operator; keys tagged `[USER]`, `[CUSTOMER]`, or `[AWS]`.
- **`provision-output.yaml`** — overlay file auto-written by the AWS provisioner; its keys take precedence over `prod-config.yaml`.
- **`.state/` directory** — laptop-side orchestrator bookkeeping under `automation/production/.state/orchestrator/*.done`; not the source of truth for installed state (that lives on each node).
- **`--reset-laptop`** — flag that clears the laptop-side `.state/` directory without touching any node.
- **`install_environment`** — config flag (default `true`) that controls whether the environment stage runs after infrastructure; set to `false` to stop after infra.
- **`install_commons`** — config flag (default `true`) within the `environment:` block; set to `false` to create only scaffolding (namespace, Project, Gateway, secret, Helm repo) without installing Helm charts.
- **Local authentication (Rancher)** — Rancher's built-in user management, used here with no external SSO; admin users created directly in Rancher.

## Cross-references

- OpenG2P Deployment Architecture (`openg2p-deployment-model.md`) — deployment models (Sandbox, Production Minimum, Production High-Availability) and where three-node fits.
- Single-Node Automation — the simpler sandbox counterpart sharing code patterns with three-node.
- Prerequisites & Procurement page — compute, DNS, TLS certs, access, firewall requirements that must be satisfied before running the script.
- Environment Setup (multi-node) — the full environment model, per-service breakdown, and multi-environment setups; the environment stage is wired into this automation.
- AWS Provisioning page — optional step to create the three VMs on AWS before running the main orchestrator.
- DNS & TLS Certificates guide — wildcard vs per-FQDN trade-offs.
- `openg2p-deployment` GitHub repository — source code for the orchestrator and all role scripts.
- Rancher — cluster manager installed on the Compute node.
- RKE2 — Kubernetes distribution used.
- Istio — service mesh installed on the Compute node.
- Wireguard — VPN used for the private channel on the Reverse Proxy node.
- PostgreSQL 16 — host database on the Storage node.
- Grafana Loki + OpenTelemetry — cluster-wide logging pipeline replacing Fluentd/OpenSearch.

## Notes for synthesis

- The document explicitly lists what this automation does **not** cover (out of scope): product modules (Registry, PBMS, SPAR, G2P Bridge), citizen-facing public 80/443, local Docker registry, local Git, air-gap operation, backup automation, and domain migration script. Synthesis passes should not infer these are handled by this automation.
- Rancher's embedded PostgreSQL (used by Rancher itself) is NFS-backed; it is distinct from the host PostgreSQL on the Storage node used by the OpenG2P application commons. These are two separate PostgreSQL instances — synthesis passes should not conflate them.
- The document distinguishes two uninstall tools with different scopes; synthesis should reflect that environment teardown and full platform teardown are separate operations with different data-deletion semantics.
- The Wireguard `FORWARD` chain insertion bug (hot-fix section) is an important operational fact about older installs that may still be in the field; worth capturing in any entity page for the deployment automation.
- Technology version numbers in the Reference section are the most authoritative and recent available in this source; they should be used if an entity page for the `openg2p-deployment` repo or the deployment automation is created.
