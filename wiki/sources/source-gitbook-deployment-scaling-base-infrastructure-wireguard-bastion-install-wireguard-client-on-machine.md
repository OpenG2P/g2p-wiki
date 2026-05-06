---
title: Install WireGuard Client on Desktop
type: source
slug: >-
  source-gitbook-deployment-scaling-base-infrastructure-wireguard-bastion-install-wireguard-client-on-machine
sources:
  - >-
    gitbook/deployment/scaling/base-infrastructure/wireguard-bastion/install-wireguard-client-on-machine.md
related: []
tags:
  - deployment
  - wireguard
  - vpn
  - networking
  - bastion
  - client-setup
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: 22a5577205c243c0976a245ce51d546c965f48e35e2dcbeaef8f454f0c43e00e
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/scaling/base-infrastructure/wireguard-bastion/install-wireguard-client-on-machine
---
## Origin

GitBook page at `gitbook/deployment/scaling/base-infrastructure/wireguard-bastion/install-wireguard-client-on-machine.md`, part of the OpenG2P deployment scaling / base infrastructure section.

## Summary

This guide provides step-by-step instructions for installing and activating the WireGuard VPN client on desktop machines (Windows and Ubuntu). It covers downloading the WireGuard client, obtaining a configuration file from a System Administrator, and activating the tunnel. For Windows, activation is done via the GUI by importing a `wg.conf` file. For Ubuntu, the configuration file is placed in `/etc/wireguard/` and the tunnel is managed via `systemctl` commands. The guide also notes that each WireGuard configuration file must use a unique listening port when running multiple instances.

## Key claims

- WireGuard creates an encrypted VPN for secure communication.
- A WireGuard `.conf` file must be obtained from a System Administrator before setup.
- On Windows: install the app, import the `wg.conf` file via "Add Tunnel", and click "Activate".
- On Ubuntu: place the configuration file in `/etc/wireguard/<name>.conf` and use `sudo systemctl enable wg-quick@<name>` and `sudo systemctl start wg-quick@<name>` to activate.
- `sudo systemctl status wg-quick@<name>` can be used to verify the tunnel is running on Ubuntu.
- When using multiple WireGuard instances, each configuration file must have a unique listening port.

## Terminology introduced

- **wg-quick** — the systemd service wrapper used on Linux to manage WireGuard tunnel interfaces.
- **wg.conf** — the WireGuard configuration file containing peer keys, addresses, and endpoint settings.

## Cross-references

- WireGuard bastion host (the server-side component this client connects to)
- System Administrator (responsible for generating and distributing the WireGuard conf file)

## Notes for synthesis

None. The source is a focused operational guide with no ambiguities or contradictions.
