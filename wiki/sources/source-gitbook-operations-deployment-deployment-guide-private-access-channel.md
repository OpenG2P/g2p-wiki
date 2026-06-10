---
title: Private Access Channel — Deployment Guide
type: source
slug: source-gitbook-operations-deployment-deployment-guide-private-access-channel
sources:
  - gitbook/operations/deployment/deployment-guide/private-access-channel.md
related: []
tags:
  - deployment
  - networking
  - wireguard
  - nginx
  - istio
  - access-control
  - infrastructure
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 4b4624d0fb7fc8a5e3ff4de14f47246a2913d5c0f8b6fe17d194567ec6922b40
source_urls:
  - >-
    https://docs.openg2p.org/latest/operations/deployment/deployment-guide/private-access-channel
---
## Origin

GitBook page at `gitbook/operations/deployment/deployment-guide/private-access-channel.md` in the OpenG2P operations deployment guide.

## Summary

A Private Access Channel (PAC) is an access-control construct implemented as a tuple of Wireguard (VPN gateway), Nginx (network-interface-bound reverse proxy), and Istio ingress gateway. It gates which users can reach which domain groups by routing VPN traffic to a specific Nginx network interface IP, which in turn proxies only the domain names bound to that interface, forwarding to a shared Istio ingressgateway on the Kubernetes cluster. Isolation is enforced at the Wireguard and Nginx layers — Istio itself routes any hostname to any backend and does not enforce channel boundaries. The same Nginx-to-Istio plumbing is reused for public (citizen-facing) channels, but without the Wireguard layer. Multiple WG servers and Nginx vhosts can coexist on a single VM, with each WG server granting access to all channels its connected interface serves.

## Key claims

- A PAC is the tuple: Wireguard server + Nginx network interface + Istio `Gateway` CRD. The channel is defined by which Nginx NIC IP a Wireguard server routes to.
- Channel granularity is per-Wireguard-server, not per-user peer. All users on a given WG server reach all channels that WG server connects to. Splitting user groups requires separate WG servers.
- "Gateway 1 / Gateway 2" shown in diagrams are Istio `Gateway` CRDs (configuration objects), not separate Envoy Deployments. All `Gateway` CRDs select the same single Envoy `ingressgateway` pod; routing within Envoy is by Host header / SNI.
- Channel isolation depends entirely on the K8s NodePort being unreachable from the network except via the Nginx host's private IP. If the NodePort is publicly reachable, channel isolation collapses.
- A second Istio ingress Deployment is only needed when Envoy-layer policy separation is required (distinct rate limits, mTLS policies, blast-radius isolation); pure hostname-based routing across channels does not require it.
- TLS certificates are per-server-block on Nginx. Two patterns are described: one wildcard cert per channel vs. one cert per FQDN (common in regulated/government environments).
- Multi-NIC setup on AWS uses secondary ENIs attached to the Nginx instance; some instance types require a reboot.
- Public (citizen-facing) access follows the same Nginx → Istio plumbing without the Wireguard layer; it uses customer-supplied commercial/ACME certs rather than the internal CA.
- A given hostname can belong to at most one channel; channels partition the hostname namespace. The `Gateway` CRD is cluster-wide, so conflicting hostname declarations across channels create ownership conflicts.

## Terminology introduced

- **Private Access Channel (PAC)** — the Wireguard + Nginx NIC + Istio Gateway tuple that restricts domain access to a designated user group.
- **Resource group (RG)** — a group of Kubernetes resources (not user groups) associated with a set of domain names served through one channel.
- **Wireguard bastion** — the VPN server that authenticates and routes user traffic to a specific Nginx NIC, thereby granting channel access.
- **Nginx vhost / network interface binding** — an Nginx `server` block bound to a specific NIC IP, accepting only the domain names for one channel.
- **openg2pClusterUpstream** — the Nginx upstream name pointing to the K8s cluster nodes (NodePort `30080`).

## Cross-references

- Istio ingressgateway (Envoy-based)
- Wireguard VPN
- Nginx reverse proxy
- Kubernetes NodePort
- DNS & TLS Certificates guide (referenced as `dns-and-certificates.md`)
- OpenG2P cluster deployment (dev, QA, prod environment namespaces)

## Notes for synthesis

- The security model has a critical operational dependency: cloud security groups and host-level firewall (`ufw`) must restrict NodePort `30080` to the Nginx host's private IP only. This is a prerequisite for PAC isolation to hold and should be surfaced prominently in any entity or playbook covering deployment hardening.
- The guide is consistent about Istio gateway multiplicity: one Envoy is the default; a second is only justified for policy-isolation reasons. This is worth cross-checking against any entity page for the Istio/gateway deployment component.
- The public-channel pattern (same plumbing, no WG) is described inline here but may warrant its own deployment guide section or entity note if synthesis encounters it referenced from other sources.
