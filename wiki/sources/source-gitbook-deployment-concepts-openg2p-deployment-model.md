---
title: OpenG2P Deployment Architecture
type: source
slug: source-gitbook-deployment-concepts-openg2p-deployment-model
sources:
  - gitbook/deployment/concepts/openg2p-deployment-model.md
related:
  - concept-openg2p-deployment
tags:
  - deployment
  - kubernetes
  - infrastructure
  - architecture
  - helm
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: 22d0be3b51bc406fd9eb6ebc3eb250448c91095d736b3e027bd084bdaf326134
source_urls:
  - 'https://docs.openg2p.org/latest/deployment/concepts/openg2p-deployment-model'
---
## Origin

GitBook page at `gitbook/deployment/concepts/openg2p-deployment-model.md`, part of the OpenG2P deployment concepts section.

## Summary

OpenG2P provides a production-grade, Kubernetes-based deployment architecture offered as a package of Helm charts, scripts, utilities, and instructions. It supports three deployment architectures — single-node (for development and pilots), three-node (for pilots and small-scale production), and full-scale (for large-scale production requiring high availability) — allowing implementors to choose based on compute resources and scale requirements. The architecture is cloud-agnostic and suitable for on-premises setups, and uses a shared base infrastructure (Kubernetes, Nginx, Wireguard, NFS) over which isolated environments are layered as Kubernetes namespaces. Each environment contains the `openg2p-commons` shared module set and any combination of Registry, PBMS, SPAR, G2P Bridge, and Beneficiary Portal modules. The deployment has achieved an A+ rating in third-party penetration testing.

## Key claims

- The deployment model is Kubernetes-based, cloud-agnostic, and suitable for on-premises setups.
- Three deployment architectures are defined: single-node, three-node, and full-scale.
- Single-node runs all components (Kubernetes, Wireguard, Nginx, NFS, PostgreSQL in Docker) on one VM, targeting development sandboxes and small pilots.
- Three-node separates storage (PostgreSQL, NFS on a dedicated storage node) from compute (Kubernetes), targeting pilots and small-scale production where some downtime is acceptable.
- Full-scale uses separate nodes for Wireguard, Nginx, Kubernetes nodes, NFS, and PostgreSQL, targeting large-scale production with high availability requirements.
- Full-scale requires a minimum of 3 Kubernetes nodes for fail-safety of the Kubernetes master node.
- In full-scale, Rancher runs on a separate cluster from OpenG2P and can manage multiple clusters; organisation-wide Keycloak runs on the Rancher cluster.
- SSL termination (HTTPS) occurs at Nginx; traffic beyond the Ingress Gateway is HTTP.
- An environment maps to a Kubernetes namespace and requires a short name, a wildcard domain (e.g., `*.qa.openg2p.org`), installation of `openg2p-commons`, and installation of chosen modules.
- All modules within an environment share a single PostgreSQL server instance (Dockerized for sandboxes, native VM installation for production).
- NFS is used for Kubernetes persistent storage even in single-node deployments, to enable easy scale-out by adding nodes.
- Firewall configuration is explicitly outside the scope of this deployment model.
- An additional backup node (for backups, local Git, and Docker repositories) is required above all three architectures.
- The deployment has earned an A+ rating in third-party penetration testing (March 2025 security audit).
- Istio is used as the service mesh and ingress gateway, providing mTLS, traffic management, canary deployments, rate limiting, and observability via Kiali.
- Wireguard, Nginx, and Istio Gateway together enable fine-grained private access channel control.

## Terminology introduced

- **Single-node** — deployment architecture where all components run on one VM; targets dev/QA/pilot.
- **Three-node** — deployment architecture separating storage from compute; targets pilots and small-scale production.
- **Full-scale** — deployment architecture with fully separated nodes for each concern; targets large-scale production.
- **Environment** — an isolated Kubernetes namespace containing `openg2p-commons` and one or more OpenG2P modules.
- **openg2p-commons** — a Helm chart bundle of shared modules (PostgreSQL, MinIO, Kafka, etc.) installed once per environment.
- **Private access channels** — access control mechanism combining Wireguard, Nginx, and Istio Gateway to restrict environment access.
- **Storage Node** — the dedicated node in three-node and full-scale architectures hosting PostgreSQL and NFS.
- **Wireguard Bastion / Wireguard Server** — terms used interchangeably for the WireGuard VPN node.
- **Ingress Gateway** — the Istio component routing external traffic into Kubernetes services.

## Cross-references

- OpenG2P Registry module
- OpenG2P PBMS (Payments and Benefits Management System) module
- OpenG2P SPAR module
- OpenG2P G2P Bridge module
- OpenG2P Beneficiary Portal
- openg2p-commons Helm chart
- Rancher (cluster management)
- Keycloak (organisation-wide SSO and authorisation)
- Istio (service mesh)
- Wireguard (VPN)
- Nginx (reverse proxy and SSL termination)
- NFS (Network File System for Kubernetes persistence)
- PostgreSQL (primary database)
- Prometheus and Grafana (system monitoring)
- FluentD (log collection)
- OpenSearch (log indexing and reporting)
- Private Access Channels (deployment guide)
- Security Audit 2025 March (penetration test report)
- Helm Charts (releases)
- Resource Requirements page

## Notes for synthesis

- The document describes PostgreSQL placement inconsistently for three-node: the text says "PostgreSQL server runs on the Storage Node," but an inline note warns against sharing one PostgreSQL server for multiple environments on three-node. An entity page for three-node architecture should note this constraint.
- The full-scale architecture diagram caption references `deployment-architecture-v4.jpg` but PostgreSQL is noted as "not shown in the diagram" — the diagram may lag the text description.
- The document does not specify exact resource sizing; it defers to a separate `Resource Requirements` page (`raw/gitbook/deployment/resource-requirements.md`), which is worth ingesting alongside this one.
- "openg2p-commons" is described here in general terms; the dedicated `openg2p-commons-helm-chart.md` source page should be treated as authoritative for its contents.
- Firewall is explicitly out of scope — any entity page on network security should note this gap explicitly.
- The three-node architecture note about not sharing PostgreSQL across environments implies that multi-environment three-node setups require separate PostgreSQL instances, which is a non-obvious operational constraint.
