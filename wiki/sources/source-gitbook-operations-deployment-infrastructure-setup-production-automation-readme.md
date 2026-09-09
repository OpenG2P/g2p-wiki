---
title: 'Infrastructure Automation: Production Deployment README'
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
  - production
  - kubernetes
  - rke2
  - wireguard
  - nginx
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: 77ff2a74726aeb201393a58bbc32c574dfc41d633e0bc4d693b8ebc39dde3242
source_urls:
  - >-
    https://docs.openg2p.org/latest/operations/deployment/infrastructure-setup/production-automation
---
## Origin

GitBook page at `operations/deployment/infrastructure-setup/production-automation/README.md` in the OpenG2P documentation repository, describing the production infrastructure automation script and its operating model.

## Summary

The production automation provisions the OpenG2P platform across three role-specialised Ubuntu 24.04 VMs — Reverse Proxy, Compute, and Storage — from an admin laptop using a single orchestrator script (`openg2p-prod.sh`). The Compute node runs RKE2 Kubernetes with Istio, Rancher (local auth), Prometheus/Grafana, and OpenTelemetry/Loki; the Reverse Proxy runs Nginx and Wireguard; the Storage node runs NFS and host PostgreSQL 16. The script is idempotent and resumable, tracking completed phases via state markers on both the laptop and each node. After infrastructure is up, the script optionally scaffolds one OpenG2P environment (namespace, Rancher Project, Istio Gateway, external-PG secret, Helm repos) via an SSH tunnel — but Commons charts must be installed separately from the Rancher UI. A fourth Backup node is required for production but is set up by separate backup automation.

## Key claims

- The orchestrator runs entirely from the admin's laptop via bash + ssh + rsync — no extra agent is deployed to the nodes.
- Three VMs are provisioned: **Reverse Proxy** (Nginx + Wireguard), **Compute** (RKE2 + Istio + Rancher + monitoring + logging), **Storage** (NFS + host PostgreSQL 16). A fourth **Backup** node is required for production but handled by separate automation.
- Channel separation: admin tools (Rancher) are reachable only over Wireguard VPN (private channel); citizen-facing services use the public channel.
- Rancher uses **local authentication** — no external SSO. Additional admin users are created directly in Rancher. The apps' Keycloak is a separate per-environment identity provider.
- Idempotency is implemented at two levels: laptop-side orchestrator markers in `automation/production/.state/orchestrator/*.done`, and node-side markers in `/var/lib/openg2p/deploy-state/*.done`. Re-running skips completed phases; `--force` re-runs all.
- Stale laptop-side markers from a re-provisioned VM set cause the orchestrator to silently skip all phases and print "SETUP COMPLETE" in seconds. Cleared with `--reset-laptop`. From v1.x, the orchestrator announces pre-existing markers at startup.
- Two config files: `prod-config.yaml` (operator-authored, flat YAML with `[USER]`, `[CUSTOMER]`, `[AWS]` tags) and `provision-output.yaml` (auto-written by the AWS provisioner as an overlay whose keys win).
- The environment scaffolding stage runs over an SSH tunnel to compute — Wireguard is **not** required for this stage. It prepares namespace, Rancher Project, Istio Gateway, external-PG secret, and two Helm ClusterRepos (`openg2p`, `openg2p-gitlab`). It does **not** install Commons.
- Commons (`openg2p-commons-base` + `openg2p-commons-services`) must be installed from the **Rancher UI only**, after scaffolding.
- TLS certs are customer-supplied and uploaded from the admin's laptop at install time; no local CA is generated.
- Optional AWS provisioning (`automation/production/aws/`) creates the three VMs and writes `provision-output.yaml` with IPs and SSH paths.
- Total runtime: 25–40 minutes for infrastructure, plus a few minutes for environment scaffolding.
- Wireguard PostUp rules must be inserted at the top of the `FORWARD` chain (`-I FORWARD 1`) — appending them (`-A FORWARD`) causes them to fall after ufw's drop policy, silently blocking forwarded traffic (laptop → private subnet) while INPUT traffic continues working.
- The PostgreSQL superuser password is auto-generated at install time, saved to `/etc/openg2p/secrets/postgres-superuser.env` on the storage node (root-owned, mode `0600`), and also printed in the orchestrator's completion summary. The environment stage reads it automatically over SSH.
- Uninstall is two-scoped: `openg2p-prod-env-uninstall.sh` resets environment scaffolding only (platform intact); `openg2p-prod-uninstall.sh` wipes the full platform off the VMs. Neither touches Postgres data unless `--purge-data` is passed.
- Preflight (`--preflight`) runs resource and network checks in parallel on all three nodes before installation; `--validate-certs` checks TLS cert files locally on the laptop.
- Technology stack: RKE2 v1.33.6, Istio 1.24.1 (via `istioctl`), Helm v3.17.3, Helmfile v1.1.0, Rancher 2.12.3, Rancher monitoring 105.0.0 (Prometheus + Grafana), OpenTelemetry + Grafana Loki, NFS-CSI driver v4.7.0, Wireguard, PostgreSQL 16. OS: Ubuntu Server 24.04 LTS on all nodes.
- On macOS, `dig` bypasses the system resolver; use `dscacheutil -q host -a name <hostname>` to verify DNS resolution through Wireguard.

## Terminology introduced

- **Reverse Proxy (RP)** — the VM running Nginx (admin TLS termination) and Wireguard (VPN server); the entry point for the private channel.
- **Compute node** — the VM running RKE2 Kubernetes, Istio, Rancher, monitoring, and logging.
- **Storage node** — the VM running NFS and host PostgreSQL 16.
- **Backup node** — a fourth required-for-production VM set up by separate backup automation; not provisioned by this orchestrator.
- **Private channel** — admin access path through Wireguard VPN to Rancher and other management tooling.
- **Public channel** — citizen-facing service path; opening public 80/443 is a separate step not covered by this automation.
- **Environment scaffolding** — the automated preparation of a Kubernetes namespace, Rancher Project, Istio Gateway, external-PG secret, and Helm ClusterRepos for one OpenG2P environment. Does not install Commons.
- **Commons** — `openg2p-commons-base` + `openg2p-commons-services` Helm charts; the shared service layer installed from the Rancher UI on top of scaffolded environments.
- **`prod-config.yaml`** — the single flat YAML config file the operator authors, with keys tagged `[USER]`, `[CUSTOMER]`, or `[AWS]`.
- **`provision-output.yaml`** — auto-written by the AWS provisioner, loaded as an overlay over `prod-config.yaml` with higher precedence.
- **State markers** — files in `/var/lib/openg2p/deploy-state/*.done` (nodes) and `automation/production/.state/orchestrator/*.done` (laptop) that record completed phases for idempotency.
- **Local authentication (Rancher)** — Rancher's built-in user store; the production automation configures Rancher with local auth only, not external SSO.
- **`install_environment`** — config toggle (`true`/`false`) that controls whether the orchestrator runs environment scaffolding after infrastructure. Defaults to `true`.
- **`wg_peer_dns`** — optional config key to push a DNS resolver into all Wireguard peer configs, useful for split-horizon DNS environments.
- **`admin_cidr`** — config key for the firewall allowlist restricting access to the Wireguard and admin ports; defaults to `0.0.0.0/0`.

## Cross-references

- OpenG2P Deployment Architecture (production-minimum and channel-separation model)
- Single-Node Automation (simpler counterpart for sandboxes)
- Prerequisites & Procurement page (compute, DNS, TLS, access, firewall checklist)
- Environment Setup (multi-node) — for Commons install, multi-environment, and uninstallation details
- AWS Provisioning (optional VM creation step)
- Backups automation (Backup node setup, separate from this orchestrator)
- openg2p-deployment GitHub repository (`automation/production/`)
- Rancher cluster manager
- RKE2 (Rancher Kubernetes Engine 2)
- Istio service mesh
- Wireguard VPN
- Grafana Loki (logging backend)
- OpenTelemetry (log pipeline agent)
- NFS-CSI driver
- Helmfile

## Notes for synthesis

- The document explicitly defers several items as "out of scope" for the current automation: Commons install (Rancher UI only), product modules (Registry, PBMS, SPAR, G2P Bridge), citizen-facing public channel setup, local Docker registry, local Git, air-gap operation, and backup automation. These represent deliberate phasing decisions, not gaps.
- The Wireguard `PostUp` `-I FORWARD 1` vs `-A FORWARD` distinction is a documented known-problem with a hot-fix procedure — worth capturing in any entity page for the Reverse Proxy or Wireguard component.
- The macOS `dig`-bypasses-resolver behaviour is called out twice in the document (DNS verification and Wireguard troubleshooting), suggesting it is a recurring operator pain point.
- The stale `.state/` markers footgun (orchestrator skips everything on re-provisioned VMs) is documented with both a detection signal ("finishes in seconds", announces pre-existing markers from v1.x) and a recovery command (`--reset-laptop`). This is a significant operator UX concern worth surfacing in a playbook or concept page on idempotency.
- The source does not specify which version of the `openg2p-deployment` repo or commit SHA this documentation corresponds to; version numbers in the tech stack table (RKE2 v1.33.6, Rancher 2.12.3, etc.) are the most specific version anchors available.
- The separation of Rancher's local auth from the apps' Keycloak is emphasised repeatedly — this is a common source of confusion for operators expecting SSO everywhere.
