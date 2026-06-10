---
title: 'Source: Single-Node Deployment Automation (GitBook)'
type: source
slug: >-
  source-gitbook-operations-deployment-infrastructure-setup-single-node-automation
sources:
  - gitbook/operations/deployment/infrastructure-setup/single-node-automation.md
related: []
tags:
  - deployment
  - infrastructure
  - single-node
  - sandbox
  - kubernetes
  - rancher
  - keycloak
  - helm
  - wireguard
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: f86b2f0f464a50eac738926925f2bd748cfb53ddeee632e39fbb12af8457099a
source_urls:
  - >-
    https://docs.openg2p.org/latest/operations/deployment/infrastructure-setup/single-node-automation
---
## Origin

GitBook page at `gitbook/operations/deployment/infrastructure-setup/single-node-automation.md`, documenting the automated single-node sandbox deployment for the OpenG2P platform.

## Summary

This source documents a two-script automation that collapses the full OpenG2P platform deployment onto a single VM. `openg2p-infra.sh` installs base infrastructure (RKE2/K8s, Istio, Rancher, monitoring, logging) once per machine; `openg2p-environment.sh` creates a named environment (namespace, commons charts, future modules) and can be run multiple times for multiple environments. Two domain modes are supported: `local` (dnsmasq + local CA + Wireguard, zero external dependencies) and `custom` (real DNS + Let's Encrypt or user-provided TLS). Rancher uses local authentication only — there is no Keycloak at the infrastructure level; Keycloak is installed per environment by the `openg2p-commons-base` Helm chart. The scripts are idempotent and live in the `openg2p-deployment` GitHub repository under `automation/single-node/`.

## Key claims

- Single-node deployment collapses the five-stage production rollout (procurement, provisioning, infrastructure, environment, modules) into two scripts on one VM.
- `openg2p-infra.sh` is run once per machine and handles: RKE2, Wireguard VPN, NFS, DNS/TLS, Nginx, Istio (via Helmfile), and Rancher configuration (local admin, cluster name, custom roles).
- `openg2p-environment.sh` is run once per environment and handles: TLS cert, Nginx server block, K8s namespace, Rancher project, Istio Gateway, and Helm chart installation.
- Rancher uses local authentication exclusively; Rancher users must be created directly in the Rancher UI — there is no Keycloak or SSO integration for Rancher itself.
- Each environment gets its own Keycloak instance deployed by `openg2p-commons-base`; credentials are auto-generated and stored in the `commons-keycloak` K8s secret.
- `local` domain mode: installs dnsmasq, generates a local CA with self-signed wildcard certs, configures split-tunnel Wireguard VPN — no external dependencies required.
- `custom` domain mode: requires DNS A records; TLS via Let's Encrypt (manual DNS, Cloudflare, Route53, or HTTP challenge) or user-provided certificate files.
- VM minimum requirements: Ubuntu 24.04 LTS, 16 vCPU, 64 GB RAM, 128 GB SSD. Recommended AWS instance: `m5a.4xlarge`.
- The `openg2p-commons` stack is split into two sequentially installed Helm charts: `openg2p-commons-base` (PostgreSQL, Kafka, MinIO, OpenSearch, Redis, SoftHSM, Keycloak) and `openg2p-commons-services` (eSignet, KeyManager, Superset, ODK, master-data, reporting).
- The automation script creates two custom Rancher project roles that exclude Secrets access: "Project Member (No Secrets)" and "Project Read-Only (No Secrets)".
- Domain migration from `local` to `custom` mode is non-destructive: no data loss, no service reinstall; all config files are updated in place with `.pre-migration` backups.
- Scripts are idempotent — completed steps are tracked via state markers and skipped on re-run; `--reset` clears markers.
- Infrastructure uninstall requires interactive confirmation (`DELETE EVERYTHING`); it removes RKE2, Wireguard, dnsmasq, Nginx, NFS, TLS certs, and all state, leaving the VM clean.
- Post-infrastructure laptop setup requires: importing a Wireguard peer config, configuring per-domain DNS (macOS resolver, Windows NRPT, or Linux resolvectl), installing the local CA cert, and copying the RKE2 kubeconfig.

## Terminology introduced

- **`local` domain mode** — sandbox deployment mode using dnsmasq for DNS, a local CA for self-signed TLS, and Wireguard VPN; no external DNS or certificate authority needed.
- **`custom` domain mode** — production-oriented mode requiring real DNS records; TLS via Let's Encrypt or user-supplied certificates.
- **`openg2p-infra.sh`** — script 1 of 2; installs base infrastructure on the VM once.
- **`openg2p-environment.sh`** — script 2 of 2; creates a named OpenG2P environment and installs its modules.
- **`openg2p-commons-base`** — Helm chart providing shared data and auth infrastructure per environment: PostgreSQL, Kafka, MinIO, OpenSearch, Redis, SoftHSM, Keycloak.
- **`openg2p-commons-services`** — Helm chart providing shared application services per environment: eSignet, KeyManager, Superset, ODK, master-data, reporting.
- **split tunnel Wireguard** — VPN configuration where only cluster-subnet traffic is routed through the VPN; general internet traffic exits directly.
- **Project Member (No Secrets)** / **Project Read-Only (No Secrets)** — custom Rancher project roles created by the automation that mirror built-in roles but exclude access to K8s Secrets.
- **`infra-config.yaml`** / **`env-config.yaml`** — YAML configuration files consumed by the infra and environment scripts respectively.
- **`openg2p-migrate-domain.sh`** — script for migrating an existing local-mode deployment to custom domain mode without data loss.

## Cross-references

- OpenG2P Deployment (openg2p-deployment GitHub repository, `automation/single-node/`)
- Rancher (cluster management UI)
- RKE2 (Kubernetes distribution used)
- Istio (service mesh, installed via Helmfile)
- Keycloak (per-environment identity provider)
- eSignet (identity services, part of commons-services)
- KeyManager (part of commons-services)
- Superset (analytics, part of commons-services)
- ODK (data collection, part of commons-services)
- OpenSearch (search/logging backend, part of commons-base)
- MinIO (object storage, part of commons-base)
- Kafka (message broker, part of commons-base)
- Registry module (referenced as a future Helm install)
- PBMS module (referenced as a future Helm install)
- SPAR module (referenced as a future Helm install)
- G2P Bridge module (referenced as a future Helm install)
- Multi-node environment setup (cross-referenced as a separate document)

## Notes for synthesis

- The "five stages" of production deployment (procurement, provisioning, infrastructure, environment, modules) are mentioned but not elaborated in this source; a companion production deployment source would be needed to fully characterise the contrast.
- Registry, PBMS, SPAR, and G2P Bridge are listed as "future" module installs in the environment phase — suggesting this document was written when only the commons stack was automated; entity pages for those modules should note this status.
- The Wireguard peer configuration is written to `peers/peer1/` on the VM; the source implies only one peer is pre-created by the script, but does not state whether additional peers can be added.
- The source states Rancher `admin` password is stored in a K8s secret named `rancher-secret` in `cattle-system`; this is a specific operational detail worth surfacing in any entity page covering Rancher configuration.
- `openg2p-commons-services` connects to `openg2p-commons-base` via release name references (`commons-postgresql`, `commons-redis`, etc.) — this naming convention is load-bearing for multi-environment setups and should be noted in any entity page covering the commons stack.
