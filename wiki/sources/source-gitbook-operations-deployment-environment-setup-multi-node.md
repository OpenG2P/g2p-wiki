---
title: 'Environment Setup: Multi-Node Deployment'
type: source
slug: source-gitbook-operations-deployment-environment-setup-multi-node
sources:
  - gitbook/operations/deployment/environment-setup-multi-node.md
related: []
tags:
  - deployment
  - operations
  - multi-node
  - kubernetes
  - nginx
  - helm
  - commons
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 7ac3013c538c85141e12479275ed61df778b50eb9a6d12357a0b256f784a0acd
source_urls:
  - >-
    https://docs.openg2p.org/latest/operations/deployment/environment-setup-multi-node
---
## Origin

GitBook page at `gitbook/operations/deployment/environment-setup-multi-node.md`, part of the OpenG2P operations/deployment section covering Stage 4 of the five-stage production deployment flow.

## Summary

This document describes how to stand up an OpenG2P environment (namespace, Istio Gateway, and shared commons services) on an already-provisioned multi-node cluster where Nginx, the Kubernetes cluster, and storage each run on dedicated nodes. It is Stage 4 of the five-stage flow (Procurement → Provisioning → Infrastructure → Environment → Modules) and assumes Stages 1–3 are complete. The process has two halves: manual Nginx configuration on the reverse-proxy node (DNS verification, TLS certificate placement, server block creation, firewall opening) and an automated cluster-side script (`env-cluster.sh`) that creates the namespace, Rancher project, Istio Gateway, and installs `openg2p-commons-base` and `openg2p-commons-services` via Helm. After this stage the environment holds shared infrastructure (PostgreSQL, Kafka, MinIO, Redis, Keycloak) plus cross-cutting services (eSignet, Superset, ODK) but does not yet include any product modules. The document also covers creating additional environments on the same cluster, full and partial uninstallation via `env-cluster-uninstall.sh`, and a known post-install crashloop bug in eSignet/mock-identity caused by a Helm hook ordering defect.

## Key claims

- Stage 4 is scoped to the "environment-scoped layer" — namespace, Istio Gateway, and OpenG2P commons — and is separate from product module installation (Registry, PBMS, SPAR, G2P Bridge).
- The architecture is three-tier: DNS A records → Nginx node (TLS termination, reverse proxy) → Kubernetes cluster nodes (Istio ingress) → Storage node (PostgreSQL, MinIO).
- Wildcard TLS certificates (`*.<base_domain>` and `<base_domain>`) must be procured from a commercial or sovereign CA for production; Let's Encrypt is explicitly restricted to sandbox/PoC and disallowed for government production deployments.
- TLS certificates are placed at `/etc/openg2p/certs/<base_domain>/{fullchain.pem,privkey.pem}` on the Nginx node.
- The Nginx citizen-channel server block carries no source-IP allowlist; admin server blocks (Rancher, Keycloak) retain their allowlist, providing channel separation.
- On AWS, the Nginx citizen block binds to the private IP (behind NAT/EIP); on-prem with a public IP on the NIC it binds to the public IP.
- `env-cluster.sh` runs from the operator's workstation (not on the cluster) and executes five steps: create namespace, create Rancher project, create Istio Gateway, install `openg2p-commons-base`, install `openg2p-commons-services`. It takes approximately 15–20 minutes and is idempotent.
- `modules.commons: false` in `env-config.yaml` disables Helm chart installation; the script still creates namespace, Rancher project, and Istio Gateway scaffolding, which is useful in production where commons are installed via Rancher UI with a guided `questions.yml` form.
- `admin_email` in `env-config.yaml` maps to `keycloak-init.realms.staff.users[0].email` — the default admin in the per-environment Keycloak `staff` realm.
- Multiple environments on the same cluster are supported; each gets its own namespace, Rancher project, Istio Gateway, and services. Only the first environment needs the firewall opened (Step 3b); subsequent environments reuse the same open ports.
- `env-cluster-uninstall.sh` takes `--namespace` (not the config file) and operates in default mode (removes Helm releases, Secrets, PVCs/PVs, preserves namespace/gateway/project) or `--full` mode (also removes Istio Gateway, Rancher project, and namespace).
- Host PostgreSQL (port 5432) is firewalled to the compute node only; laptop access requires an SSH tunnel, not firewall changes.
- eSignet and mock-identity can enter `CrashLoopBackOff` post-install with `relation "key_alias" does not exist`; root cause is a Helm `post-install` hook deadlock (schema-init job only fires after release is Ready, but pods can't become Ready without the schema). The three-node production automation handles this automatically; standalone `env-cluster.sh` installs require manual materialisation of the hook Jobs.
- The automation source lives in `openg2p-deployment` repo under `automation/environment/`.

## Terminology introduced

- **commons-base** (`openg2p-commons-base`) — Helm chart installing in-cluster PostgreSQL, Kafka, MinIO, Redis, Keycloak for an environment.
- **commons-services** (`openg2p-commons-services`) — Helm chart installing cross-cutting services: eSignet, Superset, ODK.
- **env-cluster.sh** — idempotent script run from the operator workstation to stand up the environment-scoped cluster layer.
- **env-cluster-uninstall.sh** — reverse of `env-cluster.sh`; scoped by namespace, not config file.
- **citizen channel** — the public-facing Nginx server block with no source-IP allowlist, serving end users.
- **admin channel (private channel)** — Nginx server blocks for Rancher/Keycloak with a source-IP allowlist restricted to Wireguard + private subnets.
- **environment** — the combination of a Kubernetes namespace, Rancher project, Istio Gateway, and installed commons services that forms one OpenG2P deployment (e.g., `qa`, `staging`, `production`).
- **`istio_ingress` upstream** — Nginx upstream block pointing to the cluster node's Istio ingress NodePort (`:30080`), created by the infrastructure automation.

## Cross-references

- Prerequisites & Procurement page (Stage 1 of deployment flow)
- Infrastructure Setup / Three-node automation (Stage 3)
- Single-node sandbox installation (parallel path, environment installed as part of that flow)
- OpenG2P commons Helm chart documentation
- OpenG2P deployment model (channel separation)
- openg2p-deployment GitHub repository (`automation/environment/`)
- Registry deployment guide
- PBMS deployment guide
- SPAR deployment guide
- G2P Bridge deployment guide
- Operator's workstation prerequisites / provisioning page
- Rancher UI (used for production commons installation with guided `questions.yml`)
- Keycloak (per-environment `staff` realm admin user)
- eSignet, Superset, ODK (installed as part of commons-services)

## Notes for synthesis

- The eSignet/mock-identity crashloop (Helm post-install hook deadlock) is a known chart-level defect in `openg2p-commons-services`. The three-node production automation handles it automatically; the workaround for standalone installs should be surfaced in any entity page for commons-services or eSignet. This is worth tracking as a known issue.
- The document explicitly distinguishes in-cluster storage (commons-base defaults, acceptable for testing) from external storage (required for production). Any entity page covering commons-base should note this dual-mode posture.
- The `modules.commons: false` flag and Rancher UI path for production commons installation implies that `env-cluster.sh` has a narrower role in true production than the page title suggests — it is primarily for namespace/gateway scaffolding in that scenario.
- SSH tunnel pattern for PostgreSQL access (rather than firewall relaxation) is an explicit operational security decision worth noting in any deployment or security concept page.
- The document refers to `openg2p-deployment` repo for automation source but does not specify a version/tag; a synthesis pass should check if there is a corresponding repo entity page to cross-reference.
