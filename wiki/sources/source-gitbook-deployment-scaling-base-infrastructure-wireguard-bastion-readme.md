---
title: Wireguard Bastion Deployment README
type: source
slug: source-gitbook-deployment-scaling-base-infrastructure-wireguard-bastion-readme
sources:
  - gitbook/deployment/scaling/base-infrastructure/wireguard-bastion/README.md
related: []
tags:
  - wireguard
  - vpn
  - bastion
  - deployment
  - networking
  - security
  - private-access
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: 551302718936d96bafa2d180c35f15f4ac630405a93e8588808f82dd5b675a70
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/scaling/base-infrastructure/wireguard-bastion
---
## Origin

GitBook page at `gitbook/deployment/scaling/base-infrastructure/wireguard-bastion/README.md`, part of the OpenG2P deployment scaling / base infrastructure section.

## Summary

This source documents the deployment of a WireGuard (WG) bastion server as the recommended VPN mechanism for establishing private access channels to OpenG2P clusters and resources. Multiple WireGuard server instances can run on a single VM, each serving a distinct user group with scoped access. The recommended minimum setup includes two channels: one for System Administrators and one for OpenG2P Application Users (Program Managers, Service Providers, etc.). Installation is script-driven using `wg.sh` from the `openg2p-deployment` repository, and per-server iptables rules restrict each WG server's forwarding to only the Nginx interfaces it is permitted to reach.

## Key claims

- WireGuard is the recommended VPN for private access channels in OpenG2P deployments; it is fast, secure, and open-source with P2P traffic encryption.
- Multiple WireGuard servers can run on the same VM; each server controls access to the private access channels connected to it.
- At minimum two WireGuard servers are recommended: one for System Administrators and one for OpenG2P Application Users.
- Prerequisites for the WG bastion VM are: network adjacency to cluster nodes, firewall rules allowing only TCP 22 and UDP 51820–51830, and Docker installed.
- Installation uses the `wg.sh` script from `openg2p-deployment/kubernetes/wireguard`, invoked with parameters: server name, client IP subnet, port, number of peers, and cluster node subnet.
- Access scoping per WG server is enforced by editing `/etc/wireguard_<name>/rules.sh` to replace the default `FORWARD ACCEPT` rules with targeted iptables rules that allow forwarding only to specific Nginx internal IPs.
- After editing iptables rules, the WireGuard server Docker container must be restarted to apply changes.

## Terminology introduced

- **WG Bastion / WG Server** — used interchangeably; the VM-hosted WireGuard server instance acting as a VPN endpoint for a group of users.
- **Private access channel** — a WireGuard-secured network path between user clients and internal cluster resources; a WG server can host multiple such channels.
- **Routing to Nginx** — the iptables-based pattern for restricting a WG server's forwarding to specific Nginx network interfaces only.

## Cross-references

- Private access channel (referenced concept; documented at `deployment-guide/private-access-channel.md`)
- Resource Requirements / Hardware Requirements (VM sizing for WG bastion)
- `openg2p-deployment` GitHub repository (`kubernetes/wireguard` directory), `wg.sh` script
- Wireguard Access to Users (`wireguard-access-to-users.md`)
- WireGuard client installation guides for desktop and Android

## Notes for synthesis

- The source uses UDP port range 51820–51830, implying support for up to ~10 simultaneous WireGuard server instances per VM on distinct ports.
- The iptables configuration snippet shows a pattern for dual-NIC Nginx (two internal IPs); synthesis should note that the number of iptables rules scales linearly with Nginx IP count.
- No authentication or key-management details are provided here; peer key distribution is deferred to the `wireguard-access-to-users.md` child page, which is not included in this source.
