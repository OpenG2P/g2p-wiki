---
title: Configure IPSec VPN Gateway to Connect to External Systems using Strongswan
type: source
slug: source-gitbook-deployment-deployment-guide-configure-ipsec-vpn-strongswan
sources:
  - gitbook/deployment/deployment-guide/configure-ipsec-vpn-strongswan.md
related: []
tags:
  - deployment
  - networking
  - vpn
  - ipsec
  - strongswan
  - infrastructure
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: e832ccbf42bc75a94165044765675c8e201fabd6f86971e44bba5f34b610441e
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/deployment-guide/configure-ipsec-vpn-strongswan
---
## Origin

GitBook deployment guide at `gitbook/deployment/deployment-guide/configure-ipsec-vpn-strongswan.md`, describing how to set up an IPSec VPN gateway using StrongSwan to connect an OpenG2P cluster to an external network.

## Summary

This guide explains how to configure a dedicated virtual machine as an IPSec VPN gateway that enables OpenG2P cluster nodes to reach external network subnets over an encrypted tunnel. The gateway VM must reside on the same network as the cluster nodes and have a public IP address. StrongSwan is used as the IKEv2/IPSec implementation with pre-shared key (PSK) authentication. IP forwarding and iptables NAT masquerading are configured on the gateway to route traffic between internal nodes and the external subnet. Non-gateway cluster nodes route external-subnet traffic via the gateway's internal IP.

## Key claims

- A dedicated VM on the same cluster network, with a public IP, serves as the VPN gateway; recommended OS is Ubuntu Server 20.04 or higher.
- On AWS, **Source/Destination Check** must be disabled on the gateway EC2 instance; this is not required in other environments.
- IP forwarding must be enabled on the gateway via `/etc/sysctl.d/60-ip-forward.conf` (both IPv4 and IPv6).
- StrongSwan is installed with packages: `strongswan libcharon-extra-plugins libcharon-extauth-plugins libstrongswan-extra-plugins`.
- The IPSec tunnel uses IKEv2 with PSK authentication; Phase 1 cipher suite is `aes256-sha256-ecp521` with an 8-hour (`28800s`) IKE lifetime; Phase 2 uses `aes256-sha256-ecp256` with a 1-hour (`3600s`) lifetime.
- Dead peer detection (DPD) is configured with a 30 s delay, 120 s timeout, and `restart` action.
- The PSK credential is stored in `/etc/ipsec.secrets` mapping the gateway's internal IP to the remote VPN peer's public IP.
- iptables default FORWARD policy is set to DROP; per-node ACCEPT rules must be added explicitly for each cluster node allowed to reach the external network.
- NAT masquerading (`POSTROUTING -t nat … -j MASQUERADE`) is applied on the primary network interface to forward traffic through the tunnel.
- iptables rules must be persisted via `iptables-save > /etc/iptables/rules.v4` (using `iptables-persistent`) to survive reboots.
- All cluster nodes that need to reach the external subnet must add an IP route pointing to the gateway's internal IP (`ip route add <external-subnet> via <gateway-internal-ip>`); alternatively this route can be added to the network's global routing table.

## Terminology introduced

- **VPN Gateway** — a dedicated VM that bridges the internal cluster network and an external network via an IPSec tunnel; distinct from the cluster workload nodes.
- **PSK (Pre-Shared Key)** — the shared secret used for IKEv2 authentication between the gateway and the remote VPN peer.
- **DPD (Dead Peer Detection)** — IPSec keepalive mechanism to detect and recover from a lost tunnel peer.
- **leftsubnet / rightsubnet** — StrongSwan configuration directives that define which IP ranges are tunnelled on the local (`left`) and remote (`right`) sides of the IPSec connection.

## Cross-references

- OpenG2P Kubernetes cluster nodes (the internal network participants that need VPN-routed access)
- AWS EC2 (Source/Destination Check setting)
- StrongSwan (open-source IPSec/IKEv2 implementation)
- iptables / iptables-persistent (Linux firewall used for packet forwarding and NAT)

## Notes for synthesis

- The guide uses placeholder IPs (`3.10.x.x`, `4.10.y.y`, `10.10.node1.internalip`) throughout; synthesis consumers should treat these as illustrative, not literal.
- No mention of certificate-based authentication — only PSK is documented; this may be a limitation for production hardening.
- The guide does not address high availability or failover for the gateway VM itself.
- The `leftsubnet` is set to a `/32` (single host) rather than the full local subnet (`10.10.0.0/24`), which means only traffic originating from the gateway IP is tunnelled by default; individual node access relies on iptables FORWARD rules and NAT, not on subnet-wide IPSec encapsulation. This is an architectural choice worth flagging in any network-security entity page.
