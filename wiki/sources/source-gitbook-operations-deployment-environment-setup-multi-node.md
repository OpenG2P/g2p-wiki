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
  - kubernetes
  - nginx
  - environment-setup
  - multi-node
  - helm
  - commons
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: high
source_hash: cad6cdbd8ccdd852411b40518dd845e1c8c3b4338372c564b9cee8587a9f1d89
source_urls:
  - >-
    https://docs.openg2p.org/latest/operations/deployment/environment-setup-multi-node
---
## Origin

GitBook page at `gitbook/operations/deployment/environment-setup-multi-node.md` — the operator guide for creating an OpenG2P environment (namespace + services) on an existing multi-node infrastructure where Nginx, the Kubernetes cluster, and storage run on separate nodes.

## Summary

This guide covers Stage 4 of the five-stage production deployment flow (Procurement → Provisioning → Infrastructure → **Environment** → Modules), assuming Stages 1–3 are complete. It has two execution paths: a mostly-automated path via `openg2p-prod.sh --stage environment` for clusters built by the production orchestrator, and a fully-manual path using `automation/environment/env-cluster.sh` for standalone or debug scenarios. The environment stage creates a Kubernetes namespace, Rancher Project, Istio Gateway, and installs the shared OpenG2P commons stack (commons-base: PostgreSQL, Kafka, MinIO, Redis, Keycloak; commons-services: eSignet, Superset, ODK) via Helm. Three of the five manual steps — TLS placement, Nginx server block creation, and running `env-cluster.sh` — are automated in the production path, leaving DNS records and the citizen "go-public" firewall action as the only manual work. After this stage, product modules (Registry, PBMS, SPAR, G2P Bridge) are installed independently.

## Key claims

- The production automation path (`openg2p-prod.sh`) automates TLS cert placement, `env-config.yaml` generation, and the `env-cluster.sh` run; the operator only sets DNS records and manually opens the public firewall when ready to serve citizen traffic.
- The standalone path (`env-cluster.sh`) requires all five steps to be performed manually from a workstation with `kubectl` and `helm` access.
- TLS certificates must be wildcard certs covering both the apex domain and `*.<base_domain>`; Let's Encrypt is explicitly disallowed for production government deployments — commercial or sovereign CA certs are required.
- Nginx performs TLS termination and proxies all traffic to the Istio ingress gateway via an `istio_ingress` upstream (pointing at the cluster node's NodePort `30080`).
- Channel separation is enforced at Nginx: admin server blocks (`rancher`, `keycloak`) carry a source-IP allowlist restricting access to Wireguard + private subnets; the citizen block has no allowlist, so opening public `80/443` does not expose admin tools.
- `env-cluster.sh` is idempotent — it can be re-run safely on failure; `--step <N>` runs a single step and `--force` tears down and reinstalls Helm charts.
- In-cluster PostgreSQL (via commons) is appropriate for testing; production deployments should disable `modules.commons` in the config and install commons charts via the Rancher UI to configure external PostgreSQL, storage classes, replicas, and image registry settings.
- A known `CrashLoopBackOff` bug in `openg2p-commons-services` affects eSignet and mock-identity-system: their keymanager schema-init runs as a `post-install` Helm hook that deadlocks `helm --wait`; the production automation works around this automatically, but standalone installs require running the hook Jobs manually and restarting the affected deployments.
- Multiple environments (e.g., `qa`, `staging`) can coexist on the same cluster — each gets its own namespace, Rancher project, Istio gateway, and full service stack; only DNS records and a new Nginx server block are required per additional environment.
- `env-cluster-uninstall.sh` takes only `--namespace`; default mode removes all Helm releases, Secrets, PVCs, and PVs while preserving the namespace/gateway/project; `--full` also deletes those scaffolding resources.
- Host PostgreSQL on the storage node is firewalled to the compute node only and must be accessed from a laptop via SSH tunnel, not direct connection.

## Terminology introduced

- **commons-base** — the first Helm chart installed by `env-cluster.sh`; provides PostgreSQL, Kafka, MinIO, Redis, and Keycloak for an environment.
- **commons-services** — the second Helm chart; provides eSignet, Superset, and ODK.
- **env-cluster.sh** — the shell script (under `automation/environment/`) that provisions the environment-scoped Kubernetes resources and installs commons charts.
- **env-cluster-uninstall.sh** — the reverse script; namespace-scoped teardown with default and `--full` modes.
- **env-config.yaml** — the per-environment configuration file consumed by `env-cluster.sh` (fields: `environment`, `base_domain`, `admin_email`, `modules.commons`, chart versions, extra Helm args).
- **citizen channel** — the public-facing Nginx server block with no source-IP allowlist, serving citizen-accessible services.
- **admin channel** (private channel) — Nginx server blocks for Rancher, Keycloak, and other operator tools, restricted by source-IP allowlist to Wireguard + private subnets.
- **go-public action** — the deliberate operator step of opening public `80/443` on the firewall and adding the citizen Nginx server block when ready to serve citizen traffic.
- **Stage 4** — the environment stage in the five-stage production flow; follows infrastructure setup and precedes module installation.

## Cross-references

- openg2p-deployment repository (`automation/environment/` directory) — source of `env-cluster.sh` and related scripts
- openg2p-commons Helm chart (`openg2p-commons-base`, `openg2p-commons-services`)
- Prerequisites & Procurement page — DNS records, TLS certs, server access checklist
- Infrastructure Setup / Production Automation — Stage 3, which installs RKE2, Istio, Rancher, Wireguard, Nginx, NFS, host PostgreSQL
- Single-node sandbox installation — alternative path where environment setup is embedded in the single-node script
- Farmer Registry, PBMS, SPAR, G2P Bridge — product modules installed after this environment stage
- Access a Database from Outside the Cluster guide — SSH-tunnel how-to for host PostgreSQL

## Notes for synthesis

- The two-path design (production automation vs standalone) means the same five logical steps have very different operator experiences; entity pages for `openg2p-deployment` and `openg2p-commons-deployment` should reflect that `env-cluster.sh` is both the primitive and the thing the orchestrator wraps.
- The eSignet/mock-identity CrashLoopBackOff bug is documented inline with a workaround — it signals a chart-level defect in `openg2p-commons-services` worth flagging in synthesis of that entity.
- The guide conflates "production" PostgreSQL (host install on storage node) with "in-cluster" PostgreSQL (what commons installs by default); entity pages for the commons stack should clarify which is appropriate when.
- The `admin_email` field mapping to `keycloak-init.realms.staff.users[0].email` is a non-obvious cross-chart dependency worth surfacing in any Keycloak or commons entity page.
