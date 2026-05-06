---
title: Infrastructure Setup for OpenG2P Kubernetes Deployment
type: source
slug: source-gitbook-deployment-deployment-instructions-infrastructure-setup
sources:
  - gitbook/deployment/deployment-instructions/infrastructure-setup.md
related: []
tags:
  - deployment
  - kubernetes
  - infrastructure
  - rke2
  - wireguard
  - nfs
  - istio
  - rancher
  - keycloak
  - monitoring
  - logging
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: 671371a321913e4fcebf3e83991fd07fe21a4589956ea963773ac7cd22948bb0
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/deployment-instructions/infrastructure-setup
---
## Origin

GitBook page at `gitbook/deployment/deployment-instructions/infrastructure-setup.md`, part of the OpenG2P deployment documentation describing how to set up Kubernetes infrastructure for an OpenG2P environment.

## Summary

This document provides a step-by-step guide for setting up the base Kubernetes infrastructure required to run OpenG2P modules. It covers sixteen ordered installation steps, each with a verification checkpoint, progressing from tool installation through cluster provisioning, VPN access, persistent storage, service mesh, load balancing, DNS, identity management, monitoring, logging, and antivirus scanning. The cluster runtime is RKE2 (v1.33.6+rke2r1), access is secured via WireGuard VPN, storage is backed by an NFS server with the Kubernetes NFS CSI driver, and traffic is managed through an Istio service mesh with an Nginx load balancer. Rancher is used as the cluster management UI and is integrated with Keycloak for centralised authentication.

## Key claims

- Tools required before deployment: `wget`, `curl`, `kubectl`, `istioctl`, `helm`, `jq`.
- RKE2 (version `v1.33.6+rke2r1`) is the prescribed Kubernetes distribution; the server is started as `root` using a config file derived from `rke2-server.conf.primary.template`.
- The `rke2.yaml` kubeconfig file must be downloaded and stored securely after cluster creation.
- WireGuard is installed as a Kubernetes workload (via `openg2p-deployment/kubernetes/wireguard`) to provide VPN bastion access; peers are configured with individual `.conf` files.
- NFS persistent storage is provided by a server running `install-nfs-server.sh` from `openg2p-deployment/nfs-server`, with the NFS root at `/srv/nfs/<cluster-name>` and permissions set to `777`; the Kubernetes NFS CSI driver is installed separately.
- Istio is installed using `istioctl install -f istio-operator.yaml` and an additional `istio-ef-spdy-upgrade.yaml` manifest from `openg2p-deployment/kubernetes/istio`.
- TLS/SSL certificates are required for four domains: `rancher.example.com`, `keycloak.example.com`, `sandbox.example.com`, and `*.sandbox.example.com`; certificates are stored under `/etc/letsencrypt/live/`.
- DNS A records (or CNAMEs) must point Rancher, Keycloak, and sandbox FQDNs to the **internal** IP of the cluster node.
- Rancher is installed from `openg2p-deployment/kubernetes/rancher` with version `2.12.3`, into the `cattle-system` namespace; the bootstrap admin password is persisted in a `rancher-secret` Kubernetes secret.
- Keycloak is installed from `openg2p-deployment/kubernetes/keycloak` into `keycloak-system`; a `client-manager@<domain>` user with roles `manage-clients`, `query-clients`, `view-clients` on the `master` realm must be created manually.
- Rancher is integrated with Keycloak as its identity provider for centralised authentication.
- The deployment namespace for OpenG2P modules is created in Rancher and must have Istio auto-injection **disabled**.
- An Istio gateway is applied to the module namespace using `istio-gateway.yaml` with `envsubst` for hostname substitution.
- Cluster monitoring uses Prometheus and Grafana installed via the Rancher UI.
- Cluster logging uses Fluentd installed via `rancher-charts/rancher-logging` (version `102.0.0+up3.17.10`) into the `cattle-logging-system` namespace.
- ClamAV and clammit are installed for antivirus scanning of incoming traffic.

## Terminology introduced

- **RKE2** — Rancher's Kubernetes distribution used as the cluster runtime.
- **WireGuard Bastion** — A WireGuard VPN server deployed as a Kubernetes workload to provide secure external access to the cluster.
- **NFS CSI Driver** — The Kubernetes Container Storage Interface driver that connects the cluster to the NFS server for persistent volume provisioning.
- **Istio Ingress Gateway** — The Istio component that handles external HTTP/HTTPS traffic into the service mesh.
- **rke2-server.conf.primary.template** — The canonical config file template for the RKE2 server node, sourced from the `openg2p-deployment` repository.
- **client-manager** — A specific Keycloak user with a restricted set of client-management roles, required by subsequent OpenG2P module installations.

## Cross-references

- OpenG2P deployment repository (`openg2p-deployment` on GitHub), specifically the `kubernetes/rke2`, `kubernetes/wireguard`, `nfs-server`, `kubernetes/nfs-client`, `kubernetes/istio`, `kubernetes/rancher`, `kubernetes/keycloak` sub-directories.
- OpenG2P documentation pages on firewall setup, Nginx load balancer, WireGuard client installation, Rancher–Keycloak integration, Prometheus and Grafana, and ClamAV virus scanning.
- Rancher (cluster management UI).
- Keycloak (identity provider and authentication).
- Istio (service mesh and ingress).
- Prometheus and Grafana (cluster monitoring).
- Fluentd via `rancher-logging` (log collection).
- ClamAV / clammit (antivirus).

## Notes for synthesis

- The document targets a single-node or small-cluster deployment ("local cluster" in Rancher). Multi-node scaling steps are referenced separately but not described here.
- The RKE2 version `v1.33.6+rke2r1` is pinned in the guide but may not reflect the latest supported version; synthesis passes should cross-check against the `openg2p-deployment` repository's own defaults.
- NFS path permissions are set to `777` globally — a known operational trade-off for simplicity that may warrant a security note in entity pages.
- The sandbox/environment name (dev, qa, test) must be consistent across TLS certificates, DNS records, Rancher project/namespace, and Istio gateway; the guide notes this but leaves the choice to the implementer.
- The Rancher version (`2.12.3`) is explicitly pinned; synthesis should flag if other sources cite a different version.
- The guide references several external URLs (Google Cloud firewall docs, WireGuard quickstart, Red Hat NFS docs, Istio docs, etc.) as prerequisite reading but does not reproduce their content.
