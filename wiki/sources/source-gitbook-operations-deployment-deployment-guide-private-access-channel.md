---
title: Private Access Channel
type: source
slug: source-gitbook-operations-deployment-deployment-guide-private-access-channel
sources:
  - gitbook/operations/deployment/deployment-guide/private-access-channel.md
related:
  - entity-openg2p-deployment
tags:
  - deployment
  - networking
  - wireguard
  - nginx
  - istio
  - access-control
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 0d16670d359b02a41295a16b480b50f48e95fd66827551cd1ff299d1b6765e54
source_urls:
  - >-
    https://docs.openg2p.org/latest/operations/deployment/deployment-guide/private-access-channel
---
## Origin

GitBook page at `gitbook/operations/deployment/deployment-guide/private-access-channel.md` in the OpenG2P operations deployment guide.

## Summary

A Private Access Channel (PAC) is an access-control pattern implemented as a Wireguard + Nginx + Istio ingress gateway tuple that controls which user groups can reach which OpenG2P infrastructure domains. Channel granularity is per-Wireguard-server: all peers on a given WG server share access to every channel that server is connected to, so splitting user groups requires running separate WG server instances. Channel isolation is enforced entirely at the Nginx + Wireguard layer — Istio routes any hostname to any backend regardless of channel; security depends on the K8s NodePort being firewalled to accept traffic only from the Nginx host. Standard production is a single-NIC Nginx reverse proxy with one wildcard channel; the multi-NIC model is an advanced pattern for multi-tenant or regulated deployments needing distinct isolation between user groups. Public citizen-facing services follow the same Nginx → Istio plumbing but without Wireguard — the only difference is traffic arriving on a public-IP NIC rather than a WG-gated interface.

## Key claims

- A PAC is a tuple of Wireguard, Load Balancer (Nginx), and Istio ingress gateway; together they define one access channel binding a user group to a set of domain-named resources.
- Channel access granularity is per-Wireguard-server, not per-peer; isolating two user groups requires two separate WG server instances, each connected to a different Nginx network interface.
- Istio `Gateway` objects shown in architecture diagrams are CRDs selecting a single shared Envoy `ingressgateway` Deployment, not separate Envoy instances; a second Istio ingress Deployment is only needed for Envoy-layer policy isolation (separate rate limits, distinct mTLS).
- Security relies on the K8s NodePort being unreachable from any host other than the Nginx instance; if the NodePort is exposed more broadly, channel isolation collapses entirely.
- Standard production uses single-NIC Nginx; multi-NIC with per-interface Nginx `server` blocks is the advanced pattern for multi-tenant or regulated deployments.
- A given hostname can belong to at most one channel; the `Gateway` CRD is a cluster-wide resource and hostname uniqueness across channels must be agreed upon by teams managing each channel.
- Public (citizen-facing) services use the same Nginx → Istio plumbing as private channels, with a public-IP Nginx NIC instead of a WG-gated interface; the Istio `Gateway` and `VirtualService` config is identical.
- TLS terminates at Nginx, with certs either wildcard (smaller inventory) or per-FQDN (common in regulated/government environments); cert strategy depends on what the customer's CA permits.
- Multiple WG servers and Nginx vhosts can coexist on a single VM/Nginx instance; each Nginx network interface carries a unique IP.

## Terminology introduced

- **PAC (Private Access Channel)** — an access path tuple of Wireguard + Nginx (with a dedicated network interface) + Istio ingress gateway, giving a defined user group access to a set of domains.
- **Resource group (RG)** — a group of Kubernetes resources associated with a set of domain names; explicitly not a user group.
- **Channel** — a logical access path binding a WG-server-defined user group to a hostname-partitioned set of resources via a specific Nginx NIC.
- **Istio Gateway CRD** — Kubernetes configuration object declaring which hostnames the shared Envoy ingress accepts; one Envoy Deployment can serve many Gateway CRDs.
- **VirtualService CRD** — Istio configuration object mapping a hostname accepted by a Gateway to a backend Kubernetes Service.
- **openg2pClusterUpstream** — Nginx upstream name pointing to the K8s NodePort on cluster nodes; used in `proxy_pass` directives.

## Cross-references

- Wireguard (VPN layer gating user-group access to Nginx interfaces)
- Nginx (reverse proxy hosting multiple vhosts/server-blocks across one or more NICs)
- Istio ingress gateway and Envoy (cluster-side routing layer)
- Kubernetes NodePort (exposed by cluster for Nginx → Istio traffic; must be firewalled)
- Let's Encrypt / ACME DNS-01 challenge (referenced for cert issuance)
- DNS and TLS Certificates page (`dns-and-certificates.md`) — cross-referenced for wildcard vs per-FQDN cert trade-offs and customer CA realities
- AWS ENI (Elastic Network Interface) — referenced as the AWS mechanism for adding secondary NICs to the Nginx host

## Notes for synthesis

- The document explicitly marks multi-NIC as an **advanced/non-standard** pattern; entity and deployment shape pages for the Nginx/reverse-proxy layer should default to single-NIC and treat multi-NIC as an optional variant.
- The NodePort firewall requirement is a critical security invariant (channel isolation collapses without it) — worth surfacing in any entity page covering the OpenG2P deployment shape or networking topology.
- The referenced `dns-and-certificates.md` page should be ingested separately; it carries the canonical treatment of wildcard vs per-FQDN cert strategy and customer CA constraints.
- The document implicitly treats TLS cert provisioning as customer-supplied in production, with self-signed/internal-CA appearing only in sandbox — this is worth cross-checking against other deployment guide pages for consistency.
- No mention of how Wireguard peer provisioning (key generation, config distribution) is operationalised; that gap may be covered in a separate ops runbook not yet ingested.
