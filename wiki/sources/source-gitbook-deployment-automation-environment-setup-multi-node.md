---
title: Environment Setup for Multi-Node Configuration
type: source
slug: source-gitbook-deployment-automation-environment-setup-multi-node
sources:
  - gitbook/deployment/automation/environment-setup-multi-node.md
related: []
tags:
  - deployment
  - automation
  - multi-node
  - kubernetes
  - nginx
  - helm
  - istio
  - environment-setup
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: 5cd8d67cef1e95e9a5c9df29550ab477676aed6382fc7cc37cbe4993206f81c0
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/automation/environment-setup-multi-node
---
## Origin

GitBook page at `gitbook/deployment/automation/environment-setup-multi-node.md`, part of the OpenG2P deployment automation documentation.

## Summary

This guide describes how to create a new OpenG2P environment (namespace plus services) on an existing multi-node infrastructure where Nginx, the Kubernetes cluster, and storage run on separate nodes. The setup is divided into two parts: manual Nginx node configuration (DNS A records, Let's Encrypt wildcard TLS certificate via certbot, Nginx server block proxying to Istio ingress) and automated cluster configuration run from a workstation using the `env-cluster.sh` script. The script creates a Kubernetes namespace, Rancher project, Istio Gateway, and installs the `openg2p-commons-base` and `openg2p-commons-services` Helm charts. The guide explicitly restricts module auto-installation to sandbox deployments, directing production operators to use the Rancher UI for overrides such as external PostgreSQL, custom storage classes, and image registry settings.

## Key claims

- A multi-node environment requires DNS A records (apex and wildcard) pointing to the Nginx node, a Let's Encrypt wildcard certificate obtained via DNS-01 challenge, and an Nginx server block that proxy-passes to an `istio_ingress` upstream.
- The `env-cluster.sh` script runs from the operator's workstation (not on the cluster), requires `kubectl` and `helm` with admin kubeconfig, and is idempotent.
- The script executes five ordered steps: create namespace, create Rancher project, create Istio Gateway, install `openg2p-commons-base`, install `openg2p-commons-services`; the full run takes approximately 15–20 minutes.
- `openg2p-commons-base` installs PostgreSQL, Kafka, MinIO, Redis, and Keycloak (in-cluster by default); `openg2p-commons-services` installs eSignet, Superset, and ODK.
- For production deployments, `modules.commons` should be set to `false` and commons charts installed via the Rancher UI to allow overrides for external PostgreSQL, replicas, storage classes, and image registry.
- The `admin_email` config key maps to `keycloak-init.realms.staff.users[0].email` and becomes the default admin in the per-environment Keycloak `staff` realm.
- The `env-cluster-uninstall.sh` script reverses the install; default mode removes Helm releases, Jobs, Secrets, PVCs, and PVs while preserving namespace/gateway/project; `--full` additionally removes the Istio Gateway, Rancher project, and namespace itself.
- The uninstall script requires typed confirmation (`yes` for default, environment name for `--full`); `--yes` skips this for CI/automation.
- Multiple environments (e.g., `qa`, `staging`) can coexist on the same cluster — each gets its own namespace, Rancher project, Istio gateway, and service set.
- Cloudflare and AWS Route53 DNS plugins for certbot are supported as alternatives to manual TXT record entry.
- The automation source code lives in the `openg2p-deployment` repository under `automation/environment/`.

## Terminology introduced

- **openg2p-commons-base** — Helm chart bundling core infrastructure: PostgreSQL, Kafka, MinIO, Redis, Keycloak.
- **openg2p-commons-services** — Helm chart bundling application-layer services: eSignet, Superset, ODK.
- **env-cluster.sh** — the workstation-side automation script that creates a full OpenG2P environment on a Kubernetes cluster.
- **env-cluster-uninstall.sh** — the reverse script that tears down an environment with configurable depth (default vs. full).
- **env-config.yaml** — the per-environment YAML config consumed by both install and uninstall scripts.
- **istio_ingress** — the Nginx upstream block name that forwards traffic to the cluster's Istio ingress gateway port.
- **`modules.commons`** — boolean config key controlling whether commons Helm charts are installed by the script (disable for production).
- **DNS-01 challenge** — the ACME challenge type used to obtain Let's Encrypt wildcard certificates by creating DNS TXT records.

## Cross-references

- Nginx (reverse proxy / TLS termination layer)
- Kubernetes (cluster platform)
- Istio (service mesh / ingress gateway)
- Rancher (cluster management — projects namespace association)
- Helm (package manager for Kubernetes charts)
- Keycloak (identity and access management, per-environment `staff` realm)
- Let's Encrypt / certbot (TLS certificate authority and tooling)
- eSignet (digital signature/consent service, installed via commons-services)
- Superset (analytics/BI, installed via commons-services)
- ODK (data collection, installed via commons-services)
- openg2p-deployment repository (source of automation scripts)
- Single-node automation guide (referenced as the alternative path for single-VM deployments)

## Notes for synthesis

- The guide conflates "sandbox" with "in-cluster storage acceptable" and "production" with "external PostgreSQL required" — synthesis of a deployment-topology concept page should preserve this distinction carefully.
- The restriction on `modules.commons: true` for production is a strong operational constraint; entity pages for `openg2p-commons-base` and `openg2p-commons-services` should surface this.
- The five-step sequence of `env-cluster.sh` (namespace → Rancher project → Istio Gateway → commons-base → commons-services) defines an implicit dependency order that playbook pages should capture.
- No version numbers or chart repository URLs are given in this document; those details would need to be sourced from `env-config.example.yaml` in the `openg2p-deployment` repo.
