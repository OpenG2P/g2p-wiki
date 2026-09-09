---
title: Sandbox Single-Node Deployment Automation README
type: source
slug: >-
  source-gitbook-operations-deployment-infrastructure-setup-single-node-automation-readme
sources:
  - >-
    gitbook/operations/deployment/infrastructure-setup/single-node-automation/README.md
related: []
tags:
  - deployment
  - infrastructure
  - sandbox
  - kubernetes
  - tls
  - wireguard
  - rke2
  - rancher
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: 150419d0da540d062d3dc49fa80c5a610fb762c54a2bc1eca74e10ab89616384
source_urls:
  - >-
    https://docs.openg2p.org/latest/operations/deployment/infrastructure-setup/single-node-automation
---
## Origin

GitBook page at `operations/deployment/infrastructure-setup/single-node-automation/README.md`, sourced from the `openg2p-deployment` repository under `automation/sandbox/`.

## Summary

This document describes a two-layer automation system that brings up a complete OpenG2P sandbox — RKE2, Rancher, Istio, Prometheus/Grafana, Loki, Wireguard, NFS, Nginx, DNS records, and a real Let's Encrypt TLS certificate — on a single Ubuntu 24.04 VM, orchestrated from a laptop over SSH. The two layers (infrastructure and environment) are installed separately: infrastructure is installed once per VM, while environments (namespaces with sub-domains, certificates, Nginx routing, Rancher Projects and Istio Gateways) can be added many times. TLS is always obtained via ACME DNS-01 challenge, making inbound internet access to the VM unnecessary; self-signed certificates are deliberately unsupported. Access to the sandbox is private by default and gated by two independent layers — a host firewall and per-hostname Nginx allow/deny lists — with the Rancher admin hostname never made public regardless of other settings.

## Key claims

- The sandbox runs on a single VM (Ubuntu 24.04, 16 vCPU / 64 GB RAM / 128 GB SSD); it is intended for evaluation, development, QA, demos and small pilots — not production.
- Infrastructure installation is a one-time operation per VM; environments are additive and independent of one another.
- Let's Encrypt certificates are obtained using ACME DNS-01: the VM makes two outbound HTTPS calls; Let's Encrypt never connects inbound to the VM. This enables on-premise and NAT deployments.
- Reserved TLDs (`.test`, `.local`, `.internal`, `.localhost`) are explicitly rejected; a real registered domain is mandatory.
- Two DNS options are supported: Option A uses a free deSEC/dedyn.io domain (no purchase required); Option B uses an existing domain on Cloudflare, AWS Route 53, or self-hosted acme-dns.
- `tls.staging: true` must be used on first runs to avoid hitting Let's Encrypt production rate limits (50 certificates per week per domain, 5 failed validations per hostname per hour).
- The `--check` flag validates configuration and tests the DNS provider API without SSHing to the VM or making any changes.
- The installer is idempotent — re-running after a failure skips completed steps.
- Public internet access is controlled by two independent, complementary layers: the host firewall (`public_access` in `sandbox-config.yaml`) and per-hostname Nginx allowlists (`public` in `environment-config.yaml`); both must be `true` for a given environment to be publicly reachable.
- The Rancher hostname is always protected by an Nginx source-IP allowlist and is never made public by either setting.
- Rancher uses local authentication; Keycloak is deployed inside an environment as an OpenG2P application and is unrelated to Rancher login.
- The installer creates two custom Rancher roles (Project Member No Secrets, Project Read-Only No Secrets) because all built-in Rancher project roles include full Secrets access.
- Public A records point to the VM's private IP by default; `tls.publish_a_records: false` disables automatic publishing.
- A deSEC API token must be unrestricted (no token policies) — a policy-restricted token can read a domain but fails to list domains, which is required for ACME zone detection.
- Expanding to multiple Kubernetes nodes requires the new node to be in the same `/16` subnet as the first, since firewall rules are derived from `node_ip`.
- Uninstall scripts do not remove DNS records; those must be deleted manually.

## Terminology introduced

- **Infrastructure layer** — the VM and cluster platform: RKE2, Istio, Rancher, monitoring, logging, Wireguard, NFS, Nginx, DNS records, TLS certificate. Installed once per VM.
- **Environment layer** — a namespace with its own sub-domain, wildcard certificate, Nginx server block, Rancher Project and Istio Gateway. Many per sandbox.
- **ACME DNS-01 challenge** — the TLS certificate issuance method used; the CA validates domain ownership by reading a DNS TXT record, never by connecting to the VM.
- **deSEC / dedyn.io** — a free DNS hosting service used as Option A for domains.
- **`tls.staging`** — flag enabling the Let's Encrypt staging CA for test runs (untrusted certificates, generous rate limits).
- **`public_access`** — `sandbox-config.yaml` flag that opens ports 80/443 at the host firewall level.
- **`public`** — `environment-config.yaml` flag that controls per-hostname Nginx allowlisting for one environment.
- **RKE2** — the Kubernetes distribution used (Rancher Kubernetes Engine 2).
- **Laptop orchestrator** — `openg2p-sandbox.sh`, which runs from the operator's laptop and drives all installation steps over SSH.

## Cross-references

- `openg2p-deployment` repository, `automation/sandbox/` directory
- Rancher (cluster management UI)
- RKE2 (Kubernetes distribution)
- Istio (service mesh and ingress gateway)
- Prometheus and Grafana (monitoring)
- Loki and OpenTelemetry (logging)
- Wireguard (VPN for access)
- Let's Encrypt / ACME (certificate authority)
- deSEC / dedyn.io (free DNS provider)
- Cloudflare, AWS Route 53, acme-dns (alternative DNS providers)
- NFS (storage for the single-node cluster)
- MinIO (internal object store for Loki)
- OpenG2P Deployment Architecture documentation (production vs. sandbox comparison)
- AWS Provisioning guide (`aws-provisioning.md`)

## Notes for synthesis

- The document is a comprehensive operational reference; the infrastructure/environment layering distinction is architecturally significant and should be captured in any entity page covering OpenG2P deployment topology.
- The two-layer access-control model (firewall + Nginx per-hostname allowlist) is a non-obvious design decision worth capturing in a concept or entity page on sandbox access control.
- The installer's idempotency guarantee and the `--check` pre-flight pattern are noteworthy operational properties.
- The document explicitly warns that bringing your own certificate file is not currently supported — a notable gap that may be relevant to operators with existing wildcard certificates.
- `ai_enabled` flag with `ai_openrouter_api_key` / `ai_model` fields suggest an optional AI log-analysis layer exists but is not elaborated on; this is a gap worth tracking.
- The installer sets prerelease Helm chart visibility only for the `admin` Rancher user; new users must enable it themselves — a known UX friction point worth noting in operator-facing guidance.
