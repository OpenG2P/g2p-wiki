---
title: Wireguard Access to Users
type: source
slug: >-
  source-gitbook-deployment-scaling-base-infrastructure-wireguard-bastion-wireguard-access-to-users
sources:
  - >-
    gitbook/deployment/scaling/base-infrastructure/wireguard-bastion/wireguard-access-to-users.md
related: []
tags:
  - deployment
  - wireguard
  - vpn
  - networking
  - security
  - bastion
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: 72cfee404f70ab9c049cde5c0ff9ec298d7a73676f301a5ebe4403954cae3921
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/scaling/base-infrastructure/wireguard-bastion/wireguard-access-to-users
---
## Origin

GitBook page at `gitbook/deployment/scaling/base-infrastructure/wireguard-bastion/wireguard-access-to-users.md`, part of the OpenG2P deployment documentation for the Wireguard Bastion setup.

## Summary

This is an administrator's guide for provisioning Wireguard VPN access to individual user devices (peers). Pre-created peer configuration files reside on the Wireguard node under `/etc/wireguard_general`; admins assign one unused config file per device, record the assignment in `assigned.txt`, and securely share the `.conf` file with the user. A hard security constraint is enforced: conf files must never be shared across users or devices, and multiple simultaneous connections using the same conf file are not supported. The guide also recommends maintaining a local Git repository to version-control `assigned.txt`.

## Key claims

- Access to the Wireguard Bastion must be provisioned per unique device (desktop, laptop, mobile phone), not per user account.
- Multiple simultaneous Wireguard connections using the same conf file are not possible.
- Pre-created peer config files are stored on the Wireguard node at `/etc/wireguard_general`.
- Admins track assignments in a file named `assigned.txt`; each entry maps a peer config slot to a peer name (e.g., `peer1 : <peer name>`).
- Conf files must never be re-assigned to a different user once assigned.
- Conf files must be shared with peers securely (the guide does not specify the secure channel).
- A local Git repository on the Wireguard node is recommended to version-control `assigned.txt`.
- SSH access to the Wireguard node is required to perform the provisioning steps.

## Terminology introduced

- **Wireguard Bastion** — the Wireguard VPN gateway node used for secure access to the OpenG2P cluster infrastructure.
- **peer** — a device (and by extension the user on it) granted VPN access via a unique Wireguard conf file.
- **peer config file** — a pre-generated Wireguard `.conf` file assigned to exactly one device; stored under `/etc/wireguard_general/peer<N>/peer<N>.conf`.
- **assigned.txt** — a tracking file on the Wireguard node that records which peer config slot has been assigned to which named user/device.

## Cross-references

- Wireguard Bastion (parent section under `deployment/scaling/base-infrastructure/wireguard-bastion/`)
- OpenG2P base infrastructure / scaling deployment layer

## Notes for synthesis

- The guide is administrative procedure only; no architecture or topology details are provided here — those would be in the parent Wireguard Bastion page.
- The mechanism for "secure sharing" of conf files is left unspecified; synthesis passes covering security or onboarding procedures should note this gap.
- The recommendation to use `git init` for a local repo is informal and not integrated with any CI/CD or central SCM; this may be worth flagging if a more rigorous change-management approach is expected.
