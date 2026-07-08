---
title: Configure IPSec VPN Gateway to Connect to External Systems using Strongswan
type: source
slug: source-gitbook-deployment-deployment-guide-configure-ipsec-vpn-strongswan
sources:
  - gitbook/deployment/deployment-guide/configure-ipsec-vpn-strongswan.md
related:
  - entity-openg2p-deployment
tags:
  - deployment
  - networking
  - vpn
  - ipsec
  - strongswan
  - security
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: e832ccbf42bc75a94165044765675c8e201fabd6f86971e44bba5f34b610441e
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/deployment-guide/configure-ipsec-vpn-strongswan
---
## Origin

GitBook deployment guide at `gitbook/deployment/deployment-guide/configure-ipsec-vpn-strongswan.md`, covering step-by-step setup of an IPSec VPN gateway using StrongSwan to connect an OpenG2P cluster to external networks.

## Summary

This guide describes how to establish an IPSec VPN tunnel between an OpenG2P cluster and an external network using StrongSwan on Ubuntu Server 20.04+. A dedicated gateway VM is provisioned on the same subnet as the cluster nodes, configured with IP forwarding, StrongSwan (IKEv2/PSK), and iptables rules that enforce per-node forwarding access and NAT masquerade. Cluster nodes that need to reach the external network add a static route pointing to the gateway's internal IP. The guide uses concrete placeholder IPs throughout to illustrate the topology.

## Key claims

- The VPN gateway must be a separate VM on the same network as the cluster nodes, with a public IP and all IPSec-required ports open.
- On AWS, the EC2 instance used as the gateway must have Source/Destination Check disabled; this step is AWS-specific.
- IP forwarding must be enabled on the gateway for both IPv4 (`net.ipv4.ip_forward = 1`) and IPv6 (`net.ipv6.conf.all.forwarding = 1`) via `/etc/sysctl.d/60-ip-forward.conf`.
- StrongSwan is configured with IKEv2, PSK authentication, Phase 1 cipher `aes256-sha256-ecp521` (28800s lifetime), and Phase 2 cipher `aes256-sha256-ecp256` (3600s lifetime) with DPD restart on timeout.
- The ipsec.conf `left` is the gateway's internal IP; `leftid` is its public IP; `right`/`rightid` is the peer's public IP; `rightsubnet` is the external network to be reached.
- PSK credentials are stored in `/etc/ipsec.secrets` keyed by the gateway internal IP and peer public IP.
- iptables default FORWARD policy is DROP; individual cluster nodes are explicitly allowed by adding ACCEPT rules for their internal IPs on the primary network interface.
- NAT masquerade (`POSTROUTING -t nat -j MASQUERADE`) is required for outbound traffic leaving the gateway.
- iptables rules must be persisted via `iptables-save` to survive reboots; `iptables-persistent` package is used.
- Each cluster node that needs VPN access must add a static route: `ip route add <external-subnet> via <gateway-internal-ip>`. Alternatively, this route can be injected into a global routing table if one exists.

## Terminology introduced

- **VPN Gateway** — a dedicated VM with a public IP that bridges the cluster's internal network and an external network over an IPSec tunnel.
- **StrongSwan** — the IPSec implementation used; installed with `libcharon-extra-plugins`, `libcharon-extauth-plugins`, and `libstrongswan-extra-plugins`.
- **PSK (Pre-Shared Key)** — the authentication method used in the IKEv2 tunnel; value stored in `/etc/ipsec.secrets`.
- **DPD (Dead Peer Detection)** — keepalive mechanism configured with 30s delay, 120s timeout, restart action.
- **leftsubnet / rightsubnet** — StrongSwan config terms for the local and remote subnets accessible through the tunnel.

## Cross-references

- OpenG2P cluster deployment (nodes referenced as the internal network requiring VPN access)
- AWS EC2 (platform-specific note on Source/Destination Check)

## Notes for synthesis

- The guide is entirely operational/procedural; it carries no OpenG2P-specific business logic.
- IP values (`10.10.0.0/24`, `192.168.0.0/24`, `3.10.x.x`, `4.10.y.y`) are illustrative placeholders, not fixed values.
- No mention of which OpenG2P services specifically require VPN access or what the external systems are — that context is absent from this source.
- The guide does not cover certificate-based authentication, only PSK; implementers connecting to stricter external systems may need an alternate auth method.
