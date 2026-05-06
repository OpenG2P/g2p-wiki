---
title: V4 Deployment Architecture
type: source
slug: source-gitbook-deployment-scaling-v4-deployment-architecture
sources:
  - gitbook/deployment/scaling/v4-deployment-architecture.md
related:
  - concept-openg2p-deployment
tags:
  - deployment
  - kubernetes
  - rancher
  - architecture
  - wireguard
  - keycloak
  - rbac
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: 866b49aca961cf964736f0857a4848decef700fc56b1fd56518115e1ed1ba5fe
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/scaling/v4-deployment-architecture
---
## Origin

GitBook page at `gitbook/deployment/scaling/v4-deployment-architecture.md`, part of the OpenG2P deployment documentation.

## Summary

The V4 deployment architecture uses a dedicated Rancher Kubernetes cluster to manage one (or more) separate "OpenG2P clusters" that host all application modules and environments. All sandboxes and environments reside within the same cluster under distinct Kubernetes namespaces, with RBAC controlling namespace-level access. Secure access is layered through multiple Wireguard servers (for separate access channels) and Keycloak (for application-level authentication and authorisation). Keycloak deployed inside the Rancher cluster provides organisation-wide SSO across all resources. V4 is an explicit evolution of MOSIP's V3 architecture, differing in that V3 created separate clusters per environment whereas V4 consolidates all environments into one cluster with finer-grained controls.

## Key claims

- V4 consists of a dedicated Rancher cluster plus one or more application clusters; Rancher is capable of managing several clusters.
- A single "OpenG2P cluster" typically hosts all environments (sandboxes) under separate Kubernetes namespaces.
- Kubernetes RBAC is the mechanism used to grant users access to specific namespaces.
- Multiple Wireguard servers provide separate private access channels for different user groups or environments.
- Application-level access is controlled via authentication and authorisation defined in Keycloak.
- Keycloak inside the Rancher cluster delivers organisation-wide authorisation and single sign-on for all resources.
- V4 is an evolution of MOSIP's V3 architecture (`github.com/mosip/k8s-infra`); V3 created separate clusters per environment while V4 uses one cluster with finer access controls.

## Terminology introduced

- **V4 architecture** — OpenG2P's current deployment model: one Rancher cluster managing one consolidated application cluster, with namespace-based environment isolation.
- **OpenG2P cluster** — the single Kubernetes cluster that hosts all OpenG2P environments/sandboxes under separate namespaces.
- **V3 architecture** — predecessor deployment model (from MOSIP) where each environment received its own dedicated cluster.
- **Access channels** — private network paths created via Wireguard servers, used to segment user access to the cluster.

## Cross-references

- Rancher (cluster management layer, requires its own dedicated Kubernetes cluster)
- Keycloak (identity and access management, deployed inside the Rancher cluster)
- Wireguard (VPN servers providing private access channels)
- MOSIP V3 architecture (predecessor architecture this evolved from)
- Kubernetes RBAC (access control mechanism for namespaces)

## Notes for synthesis

- The source references an architecture diagram (`deployment-architecture-v4.jpg`) that is not reproduced in text; the diagram may contain structural detail not captured here.
- The distinction between Rancher cluster and OpenG2P cluster is architecturally important and should be preserved in any entity or deployment-concept page.
- No specific node counts, instance types, or resource sizing are mentioned — this page is conceptual/structural only.
