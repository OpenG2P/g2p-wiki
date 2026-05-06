---
title: Rancher Cluster Installation Guide
type: source
slug: source-gitbook-deployment-scaling-base-infrastructure-rancher
sources:
  - gitbook/deployment/scaling/base-infrastructure/rancher.md
related: []
tags:
  - deployment
  - rancher
  - keycloak
  - kubernetes
  - cluster-management
  - authentication
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: d351d975c153048bfbf003bc854c456590c364224faf62956e41644ccab8b31c
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/scaling/base-infrastructure/rancher
---
## Origin

GitBook page at `gitbook/deployment/scaling/base-infrastructure/rancher.md`, part of the OpenG2P deployment scaling / base-infrastructure section.

## Summary

This source provides step-by-step instructions for installing Rancher and Keycloak on a dedicated Kubernetes cluster referred to as the Rancher Cluster or Observation Cluster. Rancher is used to manage multiple downstream clusters, and because it is a critical administration component it is recommended to run it on its own K8s cluster. The guide covers K8s cluster setup, load-balancer/Nginx configuration for both Rancher and Keycloak, Rancher server installation via a shell script from the openg2p-deployment repository, Keycloak installation via a similar script, and the full SAML-based integration between Keycloak and Rancher. Post-installation, the guide directs operators to merge Rancher admin identity with Keycloak admin and to stop using the local `admin` account in favour of a named Keycloak user.

## Key claims

- Rancher must run on its own Kubernetes cluster (the "Rancher Cluster" or "Observation Cluster") for high availability and resilience.
- NFS server must be installed before the K8s cluster is provisioned; K8s installation follows steps 1–5 of the `openg2p-cluster/cluster-setup/` guide.
- On AWS, two separate load balancers are required — one for Rancher, one for Keycloak; on-prem Nginx is an alternative, with the two services recommended on different IPs.
- Rancher is installed from the `kubernetes/rancher` directory of `github.com/OpenG2P/openg2p-deployment` using `./install.sh --version 2.12.3` with a `RANCHER_HOSTNAME` environment variable.
- After bootstrapping the Rancher admin user, the new admin password must be stored in the `local` cluster, `cattle-system` namespace, `rancher-secret` secret under key `adminPassword`.
- Rancher Agent TLS Mode must be changed to `system-store` post-installation.
- Keycloak is installed from the `kubernetes/keycloak` directory of the same repository using `./install.sh` with a `KEYCLOAK_HOSTNAME` environment variable.
- Rancher–Keycloak integration uses SAML; a dedicated SAML client is created in Keycloak's `master` realm with all predefined mappers added to its dedicated client scope, and `Client Signature Required` must be disabled.
- Wireguard access on the `sys_admins` channel must be limited to Rancher and Keycloak LB/Nginx IPs; `app_users` channel access must be limited to the Keycloak LB/Nginx IP only.
- The `admin` Keycloak account and the Rancher admin become the same user after integration; operators are instructed to create a named personal user and stop using the `admin` account directly.
- The error message "An error occurred logging in" during SAML setup can be safely ignored if the "Login with Keycloak" button appears on the Rancher login page.

## Terminology introduced

- **Rancher Cluster** — the dedicated Kubernetes cluster on which Rancher server runs.
- **Observation Cluster** — alternate name for the Rancher Cluster; used because it observes/manages other clusters.
- `rancher-secret` — Kubernetes secret in `cattle-system` namespace on the `local` cluster where the Rancher admin password is stored.
- `sys_admins` / `app_users` — named Wireguard access channels used to segregate administrator and end-user network access.

## Cross-references

- openg2p-deployment GitHub repository (`github.com/OpenG2P/openg2p-deployment`)
- NFS server setup guide (`nfs-server.md`)
- Hardware requirements guide (`hardware-requirements.md`)
- OpenG2P cluster setup guide (`openg2p-cluster/cluster-setup/`)
- Production deployment guide (`deployment-instructions/production.md`)
- Load balancer guides for AWS and Nginx (`load-balancer/aws.md`, `load-balancer/nginx.md`)
- Wireguard/Bastion guide (`wireguard-bastion/`)
- Rancher upstream documentation (Rancher Agent TLS settings, Keycloak SAML auth config)

## Notes for synthesis

- The guide pins Rancher to version `2.12.3`; entity pages covering Rancher should track this version and flag when it becomes stale.
- The guide does not specify which Kubernetes distribution or version is used for the Rancher Cluster itself — a gap for the entity page.
- Keycloak installation does not specify a version; this is an ambiguity worth flagging in any entity page for Keycloak.
- The `master` realm is used for Rancher SAML integration; some Keycloak deployments prefer a dedicated realm — the source does not discuss this tradeoff.
