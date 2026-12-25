---
title: 'Infrastructure Automation: Production Deployment (README)'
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
  - production
  - kubernetes
  - automation
  - wireguard
  - nginx
  - rke2
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 33c67b667d0ea63b77e2e5baa43407505a5afe999e08d2af743573e793ef27c5
source_urls:
  - https://docs.openg2p.org/operations/deployment/infrastructure-setup/production-automation
---
## Origin

GitBook page at `operations/deployment/infrastructure-setup/production-automation/README.md` in the OpenG2P documentation repository — the main reference for the production three-node infrastructure automation script (`openg2p-prod.sh`).

## Summary

This page documents the production deployment automation that provisions OpenG2P across three role-specialised Ubuntu 24.04 VMs (Reverse Proxy, Compute, Storage) from an operator's laptop using a single orchestrator script. The script installs RKE2 Kubernetes with Istio and Rancher on the Compute node, Wireguard VPN and Nginx on the Reverse Proxy, and NFS + host PostgreSQL 16 on the Storage node, then optionally scaffolds one OpenG2P environment (namespace, Rancher Project, Istio Gateway, external-PG secret). Commons charts are explicitly out of scope for the script and must be installed from the Rancher UI only. The automation is idempotent using per-node state markers under `/var/lib/openg2p/deploy-state/` and laptop-side markers under `automation/production/.state/`.

## Key claims

- The production automation targets exactly three role-specialised Ubuntu 24.04 VMs: **Reverse Proxy** (Nginx + optional Wireguard), **Compute** (RKE2 single-control-plane + Istio + Rancher + monitoring + logging), and **Storage** (NFS + host PostgreSQL 16). A fourth Backup node is required for production but is provisioned by a separate tool.
- The orchestrator (`openg2p-prod.sh`) runs entirely from the operator's laptop via SSH; it does not require a pre-existing cluster or in-cluster agent.
- Idempotency is two-layered: laptop-side phase markers in `automation/production/.state/orchestrator/` track which phase pushes have been issued; node-side markers in `/var/lib/openg2p/deploy-state/*.done` track which sub-steps completed. The laptop markers can be reset with `--reset-laptop` without touching the nodes.
- A stale-marker pitfall exists: re-using the same `prod-config.yaml` after re-provisioning VMs leaves old laptop markers that cause the orchestrator to skip all phases silently. The script now prints a banner listing pre-existing markers at startup to surface this.
- Rancher uses **local authentication only** — no external SSO. The OpenG2P applications' Keycloak is a per-environment, per-Commons install, entirely separate from Rancher's login mechanism.
- Admin services are reachable only over the **private channel** (Wireguard or customer VPN); citizen-facing public 80/443 is explicitly out of scope.
- Environment scaffolding (namespace, Rancher Project, Istio Gateway, external-PG secret) uses an SSH tunnel to the Kubernetes API and does **not** require Wireguard to be active.
- TLS certificates are customer-supplied and uploaded from the operator's laptop during install; there is no local CA.
- `wireguard: false` skips the Wireguard install entirely; the customer's own VPN must then reach the RP private IP and compute private IP for day-2 operations.
- An optional AWS provisioner (`automation/production/aws/`) creates the VMs and writes `provision-output.yaml` as a config overlay; for non-AWS installs the operator fills those fields in `prod-config.yaml` manually.
- Two-phase config: `prod-config.yaml` is authored by the operator; `provision-output.yaml` (AWS-generated or absent) overlays it with node IPs and SSH paths.
- Phase sequence: preflight (parallel on all 3 nodes) → Storage phase 1 → Compute phase 1 → RP phase 1 → Compute phase 2 (helmfile: Istio + Rancher + monitoring + logging) → Environment scaffolding. Total runtime: 25–40 minutes.
- Commons (`openg2p-commons-base` + `openg2p-commons-services`) must be installed from the **Rancher UI only** after scaffolding; product modules (Registry, PBMS, SPAR, G2P Bridge) install on top of Commons via their own Helm charts.
- Technology stack pins: RKE2 v1.35.8+rke2r1, Istio 1.24.1, Rancher 2.15.1, Helm v3.17.3, Helmfile v1.1.0, Rancher monitoring 105.0.0, NFS-CSI v4.7.0, PostgreSQL 16, OpenTelemetry + Grafana Loki (replacing Fluentd/OpenSearch for cluster-wide logging).
- Ubuntu's `ufw` ships with `DEFAULT_FORWARD_POLICY="DROP"` and Wireguard's `PostUp` rules must be inserted at the top of the FORWARD chain (`-I FORWARD 1`) not appended (`-A FORWARD`), or forwarded traffic through the tunnel is silently dropped.
- PostgreSQL superuser credentials are auto-generated during storage phase 1, saved at `/etc/openg2p/secrets/postgres-superuser.env` (root-owned, mode 0600), and read automatically by environment scaffolding into the `commons-postgresql` namespace secret.

## Terminology introduced

- **Reverse Proxy (RP)** — the first of three production VMs; runs Nginx bound to its private IP and optional Wireguard server. Single-NIC topology only; channel separation is enforced by firewall + Nginx allowlist.
- **Compute** — the second production VM; runs RKE2 single-control-plane Kubernetes and all in-cluster services.
- **Storage** — the third production VM; runs NFS server and host PostgreSQL 16 for all application databases.
- **Backup** (fourth node) — required for production but provisioned by separate backup automation, not by `openg2p-prod.sh`.
- **Private channel** — admin access path, reachable only over Wireguard or customer VPN; Nginx admin server blocks bind to `rp_private_ip`.
- **Public channel** — citizen-facing path; opening public 80/443 is out of scope for this automation.
- **Environment scaffolding** — the last phase of the production install: creates namespace, Rancher Project, Istio Gateway, external-PG secret, and registers the `openg2p` Helm ClusterRepo in Rancher. Does **not** install Commons.
- **`prod-config.yaml`** — the single flat YAML config file the operator authors; keys are tagged `[USER]`, `[CUSTOMER]`, or `[AWS]`.
- **`provision-output.yaml`** — written by the AWS provisioner alongside `prod-config.yaml`; overlays node IPs and SSH paths. Absent for non-AWS installs.
- **`--reset-laptop`** — flag that clears the orchestrator's laptop-side `.state/` markers without touching the nodes.
- **`--preflight`** — non-destructive per-node resource and network check; runs in parallel on all three nodes before any installation work.
- **`wg_peer_dns`** — optional config key to push a DNS resolver to Wireguard peers; useful for split-horizon DNS or private zones.
- **Commons** — shorthand for `openg2p-commons-base` + `openg2p-commons-services`, the shared platform layer installed from Rancher UI; not installed by the production orchestrator.
- **Local authentication** (Rancher) — Rancher admin users created directly in Rancher, with no external SSO; distinct from application-layer Keycloak.

## Cross-references

- OpenG2P Deployment Architecture (production minimum and channel separation sections)
- Prerequisites & Procurement page (compute, DNS, TLS, access, firewall checklist)
- Single-Node Automation (simpler counterpart; shares logging/idempotency patterns)
- AWS Provisioning page (`automation/production/aws/`)
- Environment Setup (multi-node) page — Commons install from Rancher UI, multi-environment setup, uninstallation
- Backups page — Backup node setup (the fourth production node)
- DNS & TLS Certificates page — wildcard vs per-FQDN trade-offs
- Commons changelog (`openg2p.github.io/versions/commons/CHANGELOG.html`) — chart version selection
- `openg2p-deployment` GitHub repository (`automation/production/`)

## Notes for synthesis

- The document is authoritative and detailed; confidence is high for all operational claims.
- The explicit "out of scope" section is important for entity synthesis: Commons, product modules (Registry, PBMS, SPAR, G2P Bridge), public channel opening, local Docker registry, local Git, air-gap operation, and backup automation are all deferred to separate tooling. This should be reflected in any entity page for the deployment tooling.
- The logging stack change (OpenTelemetry + Grafana Loki replacing Fluentd/OpenSearch) is noted as a completed migration, not a roadmap item — worth flagging in any entity or concept page that discusses OpenG2P observability.
- The two-layer idempotency model (laptop markers + node markers) is a cross-cutting design pattern also present in Single-Node Automation per the document's own claim; entity synthesis should capture this as a shared pattern.
- The ufw `FORWARD` chain insertion bug (old installs using `-A` instead of `-I`) is documented as a known historical issue with an in-place hot-fix; relevant to any entity page covering Wireguard or RP configuration.
- Rancher's local-auth-only stance (no SSO, separate from Keycloak) is a potentially surprising design decision worth calling out explicitly in any comparison or concept page covering identity/authentication in OpenG2P deployments.

## Links in the source

- [openg2p-deployment](https://github.com/OpenG2P/openg2p-deployment)
- [production README](https://github.com/OpenG2P/openg2p-deployment/blob/main/automation/production/README.md)
