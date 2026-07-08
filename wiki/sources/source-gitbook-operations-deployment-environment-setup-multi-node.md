---
title: 'Environment Setup: Multi-Node Deployment'
type: source
slug: source-gitbook-operations-deployment-environment-setup-multi-node
sources:
  - gitbook/operations/deployment/environment-setup-multi-node.md
related:
  - concept-openg2p-deployment
  - entity-g2p-bridge
  - entity-keycloak-init
  - entity-openg2p-deployment
  - entity-pbms
  - entity-spar
tags:
  - deployment
  - kubernetes
  - nginx
  - multi-node
  - environment-setup
  - commons
  - helm
  - istio
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 15f21a21c1a4e16976cc6d2264d1a8987648159923a73320fe22dff313979ab9
source_urls:
  - >-
    https://docs.openg2p.org/latest/operations/deployment/environment-setup-multi-node
---
## Origin

GitBook page at `gitbook/operations/deployment/environment-setup-multi-node.md`, part of the OpenG2P operations/deployment section covering multi-node infrastructure environment setup.

## Summary

This guide covers Stage 4 of the OpenG2P production deployment flow — standing up an environment-scoped layer (Kubernetes namespace, Istio Gateway, and OpenG2P commons) on an existing multi-node infrastructure where Nginx, the Kubernetes cluster, and storage run on separate nodes. Two execution paths exist: the recommended production path where `openg2p-prod.sh --stage environment` automates most steps, and a standalone manual path using `env-cluster.sh` directly. The five-step process covers DNS verification, TLS certificate placement on the Nginx node, exposing the environment on the reverse proxy, configuring the script, and running it to install `openg2p-commons-base` (PostgreSQL, Kafka, MinIO, Redis, Keycloak) and `openg2p-commons-services` (eSignet, Superset, ODK). After this stage, product modules (Registry, PBMS, SPAR, G2P Bridge) are installed separately via their own Helm charts. A companion uninstall script (`env-cluster-uninstall.sh`) provides default and full teardown modes with confirmation guards.

## Key claims

- The multi-node environment setup is Step 4 of a five-stage flow: Procurement → Provisioning → Infrastructure → Environment → Modules.
- In the production automation path, Steps 2, 4, and 5 are fully automated by Stage 4 of `openg2p-prod.sh`; only DNS (Step 1) and citizen go-public exposure (Step 3) require manual action.
- The standalone path uses `automation/environment/env-cluster.sh` from the `openg2p-deployment` repository; all five steps are manual.
- `env-cluster.sh` is idempotent and performs five sub-steps: create namespace, create Rancher Project, create Istio Gateway, install `openg2p-commons-base`, install `openg2p-commons-services`. It takes approximately 15–20 minutes.
- The script accepts `--step <N>` to run a single step and `--force` to uninstall and reinstall Helm charts.
- TLS certificates must be wildcard certs covering both the apex domain and `*.<base_domain>`, placed at `/etc/openg2p/certs/<base_domain>/{fullchain.pem,privkey.pem}` on the Nginx node.
- Let's Encrypt is acceptable only for sandbox/PoC; production government deployments must use commercial or national/sovereign CAs.
- The Nginx citizen server block carries no source-IP allowlist; admin server blocks (Rancher, Keycloak) retain their allowlist — this three-layer channel separation is deliberate.
- On AWS, the citizen Nginx block binds to the RP's private IP (behind NAT); on-prem with a public IP on the NIC, it binds to the public IP.
- Opening public ports 80/443 in Step 3b is a one-time action per cluster; subsequent environments on the same cluster skip this firewall step.
- Production PostgreSQL on the storage node is firewalled to the compute node only and must be accessed via SSH tunnel, not a direct connection.
- `env-cluster-uninstall.sh` takes only `--namespace <name>` (not `env-config.yaml`); default mode deletes Helm releases, Secrets, PVCs/PVs but preserves namespace and Istio Gateway; `--full` mode also removes the Gateway, Rancher Project, and namespace itself.
- A known eSignet / mock-identity crashloop bug (`relation "key_alias" does not exist`) affects standalone installs because post-install hook Jobs deadlock under `helm --wait`. Production automation handles this automatically; standalone installs require manual Job materialisation and workload restart.
- The `modules.commons: false` flag disables commons installation in `env-config.yaml`, allowing the script to be used solely for namespace/Rancher Project/Istio Gateway scaffolding before installing charts via the Rancher UI.
- For in-cluster (non-production) deployments, the script installs commons with in-cluster PostgreSQL, MinIO, and Kafka; production deployments typically use external PostgreSQL.
- `admin_email` in `env-config.yaml` maps to `keycloak-init.realms.staff.users[0].email` — it becomes the default admin in the per-environment Keycloak `staff` realm.

## Terminology introduced

- **openg2p-commons-base** — Helm chart that installs PostgreSQL, Kafka, MinIO, Redis, and Keycloak for a given environment namespace.
- **openg2p-commons-services** — Helm chart that installs eSignet, Superset, ODK, and other cross-cutting services layered on top of commons-base.
- **env-cluster.sh** — the standalone environment setup script in `automation/environment/` of the `openg2p-deployment` repo.
- **env-cluster-uninstall.sh** — companion teardown script; namespace-scoped, does not read `env-config.yaml`.
- **Istio Gateway** — per-environment Kubernetes resource created by `env-cluster.sh` Step 3, handling ingress routing for `*.<base_domain>`.
- **Rancher Project** — Rancher-managed grouping that associates the K8s namespace with a project for RBAC and UI organisation.
- **citizen channel** — the public-facing Nginx server block for an environment, with no source-IP allowlist, distinct from the admin (private) channel.
- **admin channel** — the private Nginx server blocks for Rancher/Keycloak, restricted by source-IP allowlist to Wireguard + private subnets.
- **go-public action** — the deliberate manual step of adding the citizen Nginx block and opening firewall ports 80/443, separating infrastructure readiness from citizen exposure.
- **istio_ingress upstream** — the Nginx upstream block pointing at the cluster node's Istio ingress NodePort (default `:30080`), created by the infrastructure automation.
- **env-config.yaml** — the per-environment config file consumed by `env-cluster.sh`; generated automatically in the production flow.

## Cross-references

- OpenG2P production automation script (`openg2p-prod.sh`) and its five-stage deployment flow.
- Prerequisites & Procurement page (prerequisite for this stage; covers DNS, TLS, and access checklists).
- Infrastructure Setup / Production Automation (Stage 3, which installs RKE2, Istio, Rancher, Wireguard, Nginx, NFS, and host PostgreSQL).
- Single-node sandbox installation (alternative path where environment setup is embedded, not a separate stage).
- `openg2p-deployment` GitHub repository, `automation/environment/` directory.
- openg2p-commons Helm chart documentation.
- Registry, PBMS, SPAR, and G2P Bridge product modules (installed after this stage).
- Keycloak (deployed as part of commons-base; per-environment `staff` realm admin configured via `admin_email`).
- eSignet and mock-identity-system (deployed as part of commons-services; subject to known keymanager schema-init bug in standalone installs).
- OpenG2P deployment model / channel-separation documentation.
- Access-a-database-from-outside-the-cluster guide (day-2 ops for host PostgreSQL access).

## Notes for synthesis

- The eSignet/mock-identity `key_alias` crashloop is a chart-level bug in `openg2p-commons-services` that affects standalone installs; the production automation works around it automatically. This is a known defect worth surfacing in an entity page for eSignet or commons-services if one is created.
- The guide conflates "in-cluster PostgreSQL" (script default) with "external/host PostgreSQL" (production recommendation); the distinction is controlled by `modules.commons` and whether the chart is installed via script vs Rancher UI, but the boundary is not fully explicit. Future synthesis should clarify which commons chart variant is authoritative for production.
- The `--force` flag on `env-cluster.sh` tears down and reinstalls charts but the guide does not clarify whether it preserves data (PVCs) or destroys it — worth flagging as a gap.
- The guide notes that the `istio_ingress` upstream is created by the infrastructure automation; an entity page for the infrastructure layer should document this as a prerequisite contract.
- Multiple environments on the same cluster are supported; each gets its own namespace, Rancher project, Istio Gateway, and full service set — this is an important architectural claim for the comparison or entity pages covering multi-tenancy.
