---
title: Infrastructure Automation (Production) — README
type: source
slug: >-
  source-gitbook-operations-deployment-infrastructure-setup-production-automation-readme
sources:
  - >-
    gitbook/operations/deployment/infrastructure-setup/production-automation/README.md
related:
  - concept-openg2p-deployment
  - entity-g2p-bridge
  - entity-openg2p-deployment
  - entity-pbms
  - entity-spar
tags:
  - deployment
  - infrastructure
  - automation
  - kubernetes
  - production
  - wireguard
  - nginx
  - rke2
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 484d04d56661870fd435010c858d3f5df3cf45d6617d759f4c01df25c6703c2e
source_urls:
  - >-
    https://docs.openg2p.org/latest/operations/deployment/infrastructure-setup/production-automation
---
## Origin

GitBook page at `gitbook/operations/deployment/infrastructure-setup/production-automation/README.md`, part of the OpenG2P operations/deployment documentation tree.

## Summary

This document is the authoritative reference for the production infrastructure automation script (`openg2p-prod.sh`) that provisions the OpenG2P platform across three role-specialised Ubuntu 24.04 VMs — Reverse Proxy (Nginx + Wireguard), Compute (RKE2 Kubernetes + Istio + Rancher + monitoring/logging), and Storage (NFS + host PostgreSQL 16) — driven entirely from the operator's laptop. The automation is idempotent, resumable via per-node state markers, and requires a single flat YAML config file (`prod-config.yaml`). A fifth optional role, "environment", runs laptop-side after infrastructure is up and installs one OpenG2P environment (namespace, Istio Gateway, Rancher Project, commons-base and commons-services Helm charts) wired to the Storage node's host PostgreSQL. Source code lives in `openg2p-deployment` under `automation/production/`. The automation sits at step 3 of a 5-step production deployment flow (Procurement → Provisioning → Infrastructure → Environment → Modules).

## Key claims

- The automation targets exactly three Ubuntu 24.04 VMs; the fourth production node (Backup) is handled by a separate tool.
- All three nodes are driven from the operator's laptop via SSH + rsync; no agent is installed on any node.
- The Compute node runs RKE2 v1.33.6 (single control-plane), Istio 1.24.1, Rancher 2.12.3 (local auth only — no external SSO for Rancher), Prometheus + Grafana (Rancher monitoring 105.0.0), and OpenTelemetry + Grafana Loki for cluster-wide logging.
- The Reverse Proxy node runs Wireguard (kernel) as a VPN server and Nginx bound to the RP's private IP; admin HTTPS (443) is never exposed to the public internet.
- The Storage node runs NFS-kernel-server and host PostgreSQL 16; the commons charts' in-cluster Postgres is disabled and they connect to this host instance instead.
- Channel separation is enforced by the firewall + Nginx allowlist (single-NIC RP is the only supported topology — two-NIC configurations are not supported).
- Idempotency is implemented at two levels: per-node remote state markers under `/var/lib/openg2p/deploy-state/*.done`, and laptop-side orchestrator markers under `automation/production/.state/orchestrator/*.done`.
- Stale laptop markers cause the orchestrator to silently skip all phases if VMs are re-provisioned — `--reset-laptop` is required before reinstalling on wiped machines; v1.x onwards the orchestrator announces pre-existing markers at startup.
- TLS certificates are customer-supplied (real CA, not a local CA); the orchestrator validates and uploads them to the RP at install time — wildcard cert preferred.
- The environment stage runs from the laptop and requires the Wireguard VPN to be active; it is automatically deferred on first run if VPN is not yet connected.
- Rancher uses local authentication; additional admin users are created directly in Rancher (not via Keycloak). Keycloak is a per-environment, per-application identity provider installed by the environment stage.
- OpenSearch is NOT included in commons — cluster-wide logging uses OpenTelemetry + Grafana Loki instead.
- `wg-quick`'s `PostUp` forwarding rules must be inserted at position 1 in the FORWARD chain (`-I FORWARD 1`), not appended — older installs with `-A FORWARD` silently drop forwarded traffic while leaving admin URLs reachable.
- Two uninstall scopes exist: environment-only (`openg2p-prod-env-uninstall.sh`) and full platform (`openg2p-prod-uninstall.sh`); neither touches the VMs themselves. `--purge-data` is required to delete PostgreSQL data and NFS export contents.
- Product modules (Registry, PBMS, SPAR, G2P Bridge) are explicitly out of scope and install separately on top of the commons environment.
- Total installation runtime is 25–40 minutes.

## Terminology introduced

- **Reverse Proxy (RP)** — the first specialised VM; runs Nginx + Wireguard; terminates TLS and enforces the admin/private channel separation.
- **Compute node** — the second VM; runs RKE2 Kubernetes, Istio, Rancher, monitoring, and logging.
- **Storage node** — the third VM; runs NFS server and host PostgreSQL 16.
- **Backup node** — the fourth production-required VM, provisioned separately from this automation.
- **Private channel** — VPN-gated path for admin tools (Rancher, Grafana, Prometheus); citizen-facing services use the public channel.
- **Public channel** — internet-facing path for citizen-facing OpenG2P service hostnames (opening this is explicitly out of scope for this automation).
- **prod-config.yaml** — the single flat YAML config file authored by the operator; keys tagged `[USER]`, `[CUSTOMER]`, or `[AWS]`.
- **provision-output.yaml** — the overlay YAML written by the optional AWS provisioner; its keys win over `prod-config.yaml`.
- **commons-base** — Helm chart providing PostgreSQL wiring, Kafka, MinIO, Redis, SoftHSM, Keycloak.
- **commons-services** — Helm chart providing Superset, ODK Central, eSignet, IAM, Staff Portal.
- **environment stage** — the laptop-side automation phase that scaffolds a namespace/project/gateway and installs commons charts; runs after infrastructure is up.
- **install_environment** — master switch in `prod-config.yaml`; setting to `false` stops the orchestrator after infrastructure.
- **install_commons** — sub-switch; `false` creates only scaffolding (namespace, project, gateway, secret) without Helm-installing commons charts.
- **`--reset-laptop`** — flag to clear stale laptop-side orchestrator state markers without touching the VMs.
- **`--purge-data`** — flag on uninstall to also delete PostgreSQL data dir and NFS export contents on the storage node.
- **NFS-CSI** — NFS CSI driver v4.7.0; provides the `nfs-csi` default StorageClass with retain policy.
- **wg_peer_dns** — optional config key that pushes a DNS resolver to every Wireguard peer; must resolve inside the VPN or private subnet.

## Cross-references

- OpenG2P Deployment Architecture (deployment model page — Sandbox, Production Minimum, Production HA, channel separation)
- Single-Node Automation (the sandbox/dev counterpart to this production automation)
- Prerequisites & Procurement (compute, DNS, TLS cert, firewall requirements page)
- AWS Provisioning (optional VM provisioning for AWS)
- Environment Setup (multi-node environment configuration — standalone use of `env-cluster.sh`)
- Backups (separate automation for the Backup node)
- DNS & TLS Certificates (wildcard vs per-FQDN trade-offs)
- openg2p-deployment GitHub repository (`automation/production/`)

## Notes for synthesis

- The logging stack changed from Fluentd/OpenSearch to OpenTelemetry + Grafana Loki — any entity or concept page that mentions OpenSearch in the context of cluster-wide logging should be flagged as stale.
- The document explicitly delineates what is "not yet" (local Docker registry, local Git, air-gap, backup automation) vs what is intentionally out of scope (product modules, public channel). Synthesis passes should not infer these are supported.
- Rancher's local authentication is emphasised repeatedly and distinguished from the OpenG2P apps' Keycloak — this distinction is load-bearing for anyone configuring admin access and should be surfaced clearly on entity pages covering Rancher or identity.
- The ufw `FORWARD` chain insertion order bug (`-I` vs `-A`) is documented as a known issue with a hot-fix procedure; it affects older installs and indicates the behaviour changed at some point during development.
- Technology versions (RKE2 v1.33.6, Istio 1.24.1, Rancher 2.12.3, Helm v3.17.3, Helmfile v1.1.0, PostgreSQL 16) are pinned in the reference table — these may drift and should not be hardcoded into entity pages without noting the date.
- The document references a `helmfile-infra.yaml.gotmpl` and roles under `automation/production/roles/` — the file structure section is a useful pointer for entity pages covering the deployment tooling.
