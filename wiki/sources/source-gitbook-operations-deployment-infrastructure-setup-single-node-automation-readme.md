---
title: 'Source: Sandbox Single-Node Deployment Automation (README)'
type: source
slug: >-
  source-gitbook-operations-deployment-infrastructure-setup-single-node-automation-readme
sources:
  - >-
    gitbook/operations/deployment/infrastructure-setup/single-node-automation/README.md
related: []
tags:
  - deployment
  - sandbox
  - kubernetes
  - infrastructure
  - automation
  - tls
  - wireguard
  - rancher
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: afcd3aeb6826142e3b1087f1e62a80f2347bcc18a348181e3582654021e88075
source_urls:
  - https://docs.openg2p.org/operations/deployment/single-node-automation
---
## Origin

GitBook page at `gitbook/operations/deployment/infrastructure-setup/single-node-automation/README.md`, sourced from the `openg2p-deployment` repository under `automation/sandbox/`.

## Summary

This document describes the automated tooling that brings up a complete OpenG2P sandbox on a single Ubuntu VM from a laptop over SSH. The sandbox runs Kubernetes (RKE2), Rancher, Istio, Prometheus/Grafana monitoring, Loki logging, Wireguard VPN, Nginx reverse proxy, and Let's Encrypt TLS certificates — all in one installation pass. The install is split into two layers: infrastructure (installed once per VM) and environments (many per sandbox, each getting its own namespace, subdomain, wildcard certificate, and Istio Gateway). The entire flow is driven by two YAML config files (`sandbox-config.yaml` and `environment-config.yaml`) and a laptop-side orchestrator script. Certificate issuance uses ACME DNS-01 so no inbound internet access to the VM is required.

## Key claims

- The sandbox targets evaluation, development, QA, demos, and small pilots — explicitly not production.
- Infrastructure is installed once per VM; environments (dev, qa, trial, etc.) are installed as many times as needed without touching the infrastructure layer.
- Real, publicly-trusted Let's Encrypt certificates are required; self-signed certificates are deliberately unsupported because intra-cluster HTTPS calls would fail if the CA is not trusted.
- ACME DNS-01 is used for certificate issuance, meaning the VM only makes outbound HTTPS calls and Let's Encrypt never connects inbound — the sandbox works on-premise and behind NAT.
- Two DNS options are supported: a free deSEC/dedyn.io domain (Option A) and an operator-owned domain on Cloudflare, AWS Route 53, or self-hosted acme-dns (Option B).
- Reserved TLDs (`.test`, `.local`, `.internal`, `.localhost`) are rejected by the installer.
- Access is private by default: only SSH port 22 and the Wireguard UDP port are exposed publicly; ports 80/443 require the VPN or VPC.
- Two independent access-control layers exist: a firewall (`public_access` in sandbox config) and per-hostname Nginx allow/deny (`public` in environment config). Both are required for genuine public access; the Rancher hostname always keeps its allowlist regardless.
- The install is idempotent — re-running after failure skips completed steps.
- `tls.staging: true` is recommended for first runs to avoid hitting Let's Encrypt production rate limits (50 certs/week per domain, 5 failed validations/hostname/hour).
- The installer pre-registers the OpenG2P chart repository in Rancher and enables prerelease charts for the `admin` user.
- Two custom Rancher roles are created: "Project Member (No Secrets)" and "Project Read-Only (No Secrets)" — because Rancher's built-in roles all grant full Secrets access.
- Cluster expansion (adding worker nodes) is supported; new nodes must share the same `/16` subnet as the first node due to firewall rule derivation from `node_ip`.
- Environments are empty after creation — applications are deployed separately via Rancher Apps, Helm, or the `automation/environment/` tooling.
- Pinned default platform versions: RKE2 v1.35.8+rke2r1 (Kubernetes), Rancher 2.15.1.
- The uninstall scripts do not remove DNS records from the DNS provider — those must be deleted manually.

## Terminology introduced

- **Sandbox** — a single-VM deployment of the full OpenG2P platform stack, intended for non-production use.
- **Infrastructure layer** — the VM-level platform components (RKE2, Istio, Rancher, monitoring, logging, Wireguard, NFS, Nginx, DNS, TLS); installed once per VM.
- **Environment layer** — a namespace-scoped tenant unit with its own subdomain, wildcard certificate, Nginx server block, Rancher Project, and Istio Gateway; many can exist per sandbox.
- **DNS-01 challenge** — ACME certificate validation method that writes a TXT record to the DNS zone rather than serving an HTTP token; allows certificate issuance without inbound internet access.
- **deSEC / dedyn.io** — a free DNS hosting service with an ACME-compatible API, offered as the zero-cost DNS option for sandboxes.
- **`public_access`** — sandbox config flag that opens the host firewall on ports 80/443; does not by itself expose any environment to the internet.
- **`public`** — environment config flag that removes the Nginx source-IP restriction for that environment's hostnames; requires `public_access: true` to be reachable from outside the VPN.
- **Idempotent** — the install script can be re-run; completed stages are detected via completion markers and skipped.

## Cross-references

- `openg2p-deployment` repository (`automation/sandbox/` directory)
- Rancher (cluster management UI and authentication)
- RKE2 (Kubernetes distribution)
- Istio (service mesh and ingress gateway)
- Let's Encrypt (certificate authority)
- Wireguard (VPN for private access)
- Nginx (reverse proxy and per-hostname access control)
- Prometheus and Grafana (monitoring)
- Loki and OpenTelemetry (logging)
- AWS Provisioning guide (`aws-provisioning.md`)
- OpenG2P Deployment Architecture (sandbox vs production comparison)
- Production three-node topology documentation

## Notes for synthesis

- The document draws a sharp conceptual line between infrastructure and environment layers; this two-layer model is a key design decision worth surfacing in any entity page for `openg2p-deployment`.
- The two-layer access model (firewall + Nginx per-hostname) is non-obvious and worth capturing as a cross-cutting security pattern — the fact that Rancher is never exposed even when `public_access: true` is set is an important invariant.
- The deSEC token policy restriction (must be unrestricted) is a known footgun and worth noting in any operational runbook.
- The document mentions an optional AI log-analysis layer (`ai_enabled`, `ai_openrouter_api_key`, `ai_model`) with no further detail — a gap worth filing in the research queue if the advisor is asked about observability.
- Pinned versions (RKE2 v1.35.8+rke2r1, Rancher 2.15.1) may drift quickly; entity pages should point at the config file rather than repeating them.

## Links in the source

- [openg2p-deployment](https://github.com/OpenG2P/openg2p-deployment)
