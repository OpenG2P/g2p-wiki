---
title: Private Access Channel
type: source
slug: source-gitbook-deployment-deployment-guide-private-access-channel
sources:
  - gitbook/deployment/deployment-guide/private-access-channel.md
related:
  - concept-openg2p-deployment
tags:
  - deployment
  - networking
  - wireguard
  - nginx
  - access-control
  - ingress
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: a77526620a6b7cb97e7e7df716416a92deb4fd5f2c9eed0c54c939cee727a9cb
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/deployment-guide/private-access-channel
---
## Origin

GitBook page at `gitbook/deployment/deployment-guide/private-access-channel.md` in the OpenG2P documentation repo.

## Summary

A Private Access Channel (PAC) is an access-control mechanism that restricts which users can reach a given set of domain names within an OpenG2P deployment. Each PAC is implemented as a three-component tuple: a WireGuard VPN server (the "bastion"), an Nginx reverse proxy with per-interface virtual hosts, and an Istio ingress gateway. User membership on a WireGuard server determines which channels — and therefore which domain groups — that user can reach. Traffic flows from the WireGuard server through a specific Nginx network interface (each interface carries a unique IP), then onward to an Istio ingress gateway, which routes to Kubernetes resources in the target cluster. Multiple WireGuard servers and multiple Nginx vhosts can coexist on a single VM/Nginx instance, enabling fine-grained, role-based domain access without separate infrastructure for each group.

## Key claims

- A PAC is defined as the tuple (WireGuard server, Load Balancer, Ingress gateway).
- Access to a WireGuard server grants access to all channels connected to that server — no per-channel membership within a single WireGuard server.
- A "resource group" in PAC terminology is a group of Kubernetes resources, not a group of users.
- Nginx must have multiple network interface cards (physical or virtual), each with a unique IP; each IP corresponds to one PAC's set of domains.
- Nginx vhost configuration files are placed under `/etc/nginx/sites-available`, bound to a specific interface IP and SSL certificate.
- Nginx proxies all matching traffic to an `openg2pClusterUpstream` upstream pointing to nodes of a Kubernetes cluster.
- Istio ingress gateway gateways/filters are defined per wildcard domain to route traffic to the correct namespace in the cluster.
- Multiple WireGuard servers (bastions) can run on a single VM; multiple Nginx vhosts can run on a single Nginx instance.

## Terminology introduced

- **Private Access Channel (PAC)** — the three-component tuple (WireGuard, Load Balancer, Ingress gateway) that controls domain-scoped access for a group of users.
- **Resource group (RG)** — a group of Kubernetes resources (e.g., all resources accessible via `*.dev.openg2p.org`); distinct from a user group.
- **WireGuard server / bastion** — the VPN endpoint whose user membership defines channel access.
- **Nginx vhost** — a virtual host configuration on Nginx bound to a specific network interface IP, used to segregate PAC traffic.
- **openg2pClusterUpstream** — the Nginx upstream block pointing to Kubernetes cluster nodes.

## Cross-references

- WireGuard (VPN technology used as the PAC bastion)
- Nginx (reverse proxy layer)
- Istio ingress gateway (cluster-side routing layer)
- Kubernetes (target cluster hosting resource groups)
- Let's Encrypt / SSL certificates (referenced in example Nginx config via `/etc/letsencrypt/live/`)
- OpenG2P deployment model (PAC is a component of the broader deployment architecture)

## Notes for synthesis

- The document is conceptual/architectural with one concrete Nginx config example (`*.qa.openg2p.org`, `*.dev.openg2p.org` bound to `172.29.16.40`); the example is illustrative, not prescriptive of a specific environment.
- No information is given about how WireGuard peer keys are managed or provisioned, nor how Istio gateway resources are templated — those gaps should be flagged for the entity page covering PAC or network access control.
- The source does not describe how a PAC relates to public-access channels, or whether a domain can belong to more than one PAC simultaneously.
