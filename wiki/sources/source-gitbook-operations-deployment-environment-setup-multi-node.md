---
title: 'Environment Setup: Multi-Node (GitBook)'
type: source
slug: source-gitbook-operations-deployment-environment-setup-multi-node
sources:
  - gitbook/operations/deployment/environment-setup-multi-node.md
related: []
tags:
  - deployment
  - environment-setup
  - multi-node
  - nginx
  - kubernetes
  - commons
  - helm
  - rancher
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: ee72820537831d7370d0113f91ee5daf3483296a88cbbf417748ebfcec0814a2
source_urls:
  - >-
    https://docs.openg2p.org/latest/operations/deployment/environment-setup-multi-node
---
## Origin

GitBook page at `gitbook/operations/deployment/environment-setup-multi-node.md`, part of the OpenG2P operations/deployment section covering Stage 4 (Environment) of the production deployment flow.

## Summary

This page describes how to create an OpenG2P environment (namespace + services) on an existing multi-node infrastructure where Nginx, the Kubernetes cluster, and storage each run on separate nodes. It defines two paths — Production (using `openg2p-prod.sh` plus Rancher UI) and Standalone (using `env-cluster.sh` plus Rancher UI) — and covers the five sequential steps: verify DNS records, place the customer-provided wildcard TLS certificate on the Nginx node, expose the environment on the reverse proxy with a citizen-facing Nginx server block, scaffold the cluster namespace/project/gateway, and install `openg2p-commons-base` then `openg2p-commons-services` from the Rancher UI. Commons must always be installed via the Rancher UI — not via Helm CLI scripts — because the chart's `questions.yml` provides a guided form for production parameters. The page also documents environment uninstallation, multi-environment creation, day-2 PostgreSQL access over SSH tunnel, and a known bug where eSignet and mock-identity crashloop due to a post-install hook deadlock in `openg2p-commons-services`.

## Key claims

- Stage 4 (Environment) presupposes that Stages 1–3 are complete: VMs provisioned, DNS+TLS in place, and the platform (RKE2, Istio, Rancher, Wireguard, Nginx, NFS, host PostgreSQL) installed.
- Production automation (`openg2p-prod.sh`) scaffolds the environment automatically (namespace, Rancher Project, Istio Gateway, Helm ClusterRepos, external-PG secret) via SSH tunnel — Wireguard is not required for scaffolding.
- `openg2p-commons-base` and `openg2p-commons-services` must be installed from the Rancher UI (Apps → Charts); Helm CLI scripts under `automation/environment/` are scaffolding-only and do not install Commons.
- The Nginx citizen server block carries no IP allowlist, while admin blocks (Rancher, Keycloak) carry a source-IP allowlist to remain private even after public 80/443 is opened.
- In production, the citizen block binds to the RP's private IP (AWS/NAT) or public IP (on-prem direct), while admin blocks stay on the private IP — avoiding listen conflicts.
- Public ports 80/443 are deliberately closed by the infrastructure automation and must be explicitly opened (AWS Security Group or on-prem perimeter firewall) as the "go-public" action.
- Scaffolding config (`env-config.yaml`) only needs two keys: `environment` (namespace/project name) and `base_domain`.
- Host PostgreSQL on the storage node is accessible from a laptop only via SSH tunnel, not a direct connection, even over Wireguard.
- The uninstall script (`env-cluster-uninstall.sh`) filters ConfigMaps: it removes only Helm-labelled ones (those with `app.kubernetes.io/managed-by: Helm` or `meta.helm.sh/release-name`) to avoid destroying hand-applied seed data.
- eSignet and mock-identity may enter CrashLoopBackOff with `relation "key_alias" does not exist` because their schema-init Jobs are packaged as `helm.sh/hook: post-install`, creating a deadlock with `helm --wait`; the workaround is to manually materialise and apply those Jobs, then restart the deployments.
- Let's Encrypt is explicitly prohibited for production government deployments; commercial or sovereign CA certificates are required.
- Each additional environment on the same cluster requires its own DNS records, TLS cert, Nginx server block, scaffolding run, and Commons install — but shares the already-open firewall from the first environment.

## Terminology introduced

- **Commons** — the shared infrastructure layer installed in every OpenG2P environment, comprising `openg2p-commons-base` (PostgreSQL, Kafka, MinIO, Redis, Keycloak) and `openg2p-commons-services` (eSignet, Superset, ODK, and other cross-cutting services).
- **Scaffolding** — the subset of environment setup that creates the namespace, Rancher Project, Istio Gateway, Helm ClusterRepos, and external-PG secret, but does not install any application charts.
- **`env-cluster.sh`** — the standalone scaffolding script under `automation/environment/`; creates namespace/project/gateway only.
- **`env-cluster-uninstall.sh`** — uninstall script that tears down Helm releases (and optionally the namespace/project/gateway in `--full` mode) within a single namespace.
- **`openg2p-prod.sh`** — the production automation script; stage `environment` runs the scaffolding equivalent of `env-cluster.sh`.
- **Citizen channel** — the public-facing Nginx server blocks for citizen services, deliberately without IP allowlists.
- **Admin channel / private channel** — the Nginx server blocks for Rancher, Keycloak, and other operator tools, protected by source-IP allowlists scoped to the Wireguard and private subnets.
- **`commons-postgresql` secret** — the Kubernetes Secret (created during production scaffolding) that encodes the external host PostgreSQL connection details for use by Commons charts.
- **`istio_ingress` upstream** — the Nginx upstream definition (created by infrastructure automation) that points to the cluster node's Istio ingress NodePort.

## Cross-references

- Prerequisites & Procurement page (DNS records, TLS certs, firewall ports checklist)
- Infrastructure setup / provisioning page (operator's workstation toolchain)
- Production automation pages (`automation/production/`, `openg2p-prod.sh`)
- Single-node sandbox installation (contrast: environment and Commons installed as part of that flow, not separately)
- `openg2p-deployment` GitHub repository (`automation/environment/`)
- Commons changelog at openg2p.github.io/versions/commons/CHANGELOG.html
- Channel separation / deployment model page (three-layer public vs private access model)
- Access-a-database-from-outside-the-cluster page (host PostgreSQL SSH tunnel how-to)
- Product module deployment guides: Farmer Registry (Gen2), PBMS, SPAR, G2P Bridge
- RKE2, Istio, Rancher, Wireguard, Nginx, NFS (platform components assumed already installed)
- eSignet, mock-identity-system (commons-services components affected by the keymanager hook bug)

## Notes for synthesis

- The eSignet/mock-identity CrashLoopBackOff bug is a chart-level defect in `openg2p-commons-services` (post-install hook deadlock with `helm --wait`); this is worth flagging in an entity page for Commons or eSignet as a known operational issue requiring a manual workaround post-install.
- The page is explicit that the production flow does not require `env-config.yaml` — only the standalone flow uses it. Any entity page describing environment setup should preserve this distinction to avoid operators writing a config file they don't need.
- The three-node architecture (Nginx / Kubernetes / Storage) is described but not explained — rationale for the split is absent; confidence on that design decision should be `needs-review` until a rationale source is found.
- The `env-refresh.sh` script is listed in the file structure but never explained in the body; its purpose (uninstall releases, reinstall Commons from Rancher UI) is only given in the comment — worth noting as a gap if an entity page covers environment lifecycle tooling.
