---
title: 'Source: Resource Requirements for Scaled Up Cluster Setup'
type: source
slug: source-gitbook-deployment-scaling-hardware-requirements
sources:
  - gitbook/deployment/scaling/hardware-requirements.md
related: []
tags:
  - deployment
  - infrastructure
  - kubernetes
  - hardware
  - scaling
  - networking
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: 6ac3b8e974c67a7bfbbe59a063994843b7b143e4ad014dc822f01ce7d6c2c878
source_urls:
  - 'https://docs.openg2p.org/latest/deployment/scaling/hardware-requirements'
---
## Origin

GitBook page at `gitbook/deployment/scaling/hardware-requirements.md`, part of the OpenG2P deployment/scaling section, describing VM, networking, DNS, and certificate requirements for a scaled-up, high-availability Kubernetes cluster.

## Summary

This source specifies the infrastructure provisioning requirements for a production-grade, scaled-up OpenG2P Kubernetes deployment. It enumerates VM sizing for each infrastructure role (Wireguard Bastion, NFS Server, Rancher cluster, OpenG2P cluster, Nginx, PostgreSQL, MinIO, and Backups), with compute, memory, and storage minimums. Networking requirements call for all machines to share a single network with a public IP on the Wireguard node. Domain naming follows a `<module>.<environment>.<organisation>.<tld>` convention, with wildcard CNAME records pointing to load-balancer A records. At least one wildcard TLS certificate is required, obtainable via Let's Encrypt.

## Key claims

- All nodes must run **Ubuntu 24.04 Server**.
- **Wireguard Bastion**: 2 vCPU / 4 GB RAM / 32 GB storage (minimum 8 GB storage); multiple servers can share one node; applies to both Development and Production modes.
- **NFS Server**: 2 vCPU / 8 GB RAM / 128 GB storage (minimum 64 GB); used for persistence for both Rancher and OpenG2P clusters; actual storage size depends on usage.
- **Rancher cluster**: 8 vCPU / 32 GB RAM / 128 GB storage (minimum 32 GB); high-availability setup references the production guide.
- **OpenG2P cluster**: 16 vCPU / 64 GB RAM / 256 GB storage is the **minimum**; requirements grow with more modules or higher resilience needs; can be spread across multiple VMs each with at least 8 vCPU / 32 GB RAM / 128 GB storage.
- **Nginx**: 2 vCPU / 8 GB RAM / 64 GB storage (minimum 8 GB); multiple Nginx servers can run on one node.
- **PostgreSQL Server**: TBD; configured in Master/Slave for Production only.
- **MinIO storage**: TBD; described as a high-storage machine; Production only.
- **Backups**: TBD; high storage; Production only.
- Networking: all machines must be on the same network; public IP assigned only to the Wireguard machine.
- Domain name convention: `<module>.<environment>.<organisation>.<tld>` (e.g., `spar.dev.openg2p.org`).
- DNS mapping: an "A" record for the environment domain maps to the Load Balancer IP; a wildcard CNAME record for `*.<environment>.<org>.<tld>` maps to that A record.
- For sandbox deployments without a load balancer, the A record can map directly to at least 3 K8s cluster nodes.
- At least one wildcard TLS certificate is required; Let's Encrypt is a supported option.
- When DNS is not publicly available, Wireguard must be used to access it (configuration details marked TBD).

## Terminology introduced

- **Wireguard Bastion** — a VPN gateway node providing secure access to the cluster network.
- **NFS Server** — Network File System server used for persistent storage shared across Rancher and OpenG2P clusters.
- **Rancher cluster** — the Kubernetes management cluster running Rancher.
- **OpenG2P cluster** — the Kubernetes cluster hosting OpenG2P application modules.
- **Wildcard DNS mapping** — a CNAME record of the form `*.<environment>.<org>.<tld>` that resolves all module subdomains to a single load-balancer endpoint.

## Cross-references

- Wireguard Bastion base infrastructure documentation
- NFS Server base infrastructure documentation
- Rancher cluster base infrastructure documentation
- OpenG2P cluster base infrastructure documentation
- Nginx load balancer base infrastructure documentation
- PostgreSQL external database configuration guide
- MinIO standalone installation guide
- Production deployment guide (referenced for Rancher HA and OpenG2P cluster sizing)
- Kubernetes cluster deployment guide (best practices for dev/test/prod)
- SSL certificates using Let's Encrypt guide

## Notes for synthesis

- PostgreSQL, MinIO, and Backups VM sizing are all marked **TBD** — no numeric specs are available from this source; entity pages for those components should not assert sizing figures.
- Local DNS configuration via Wireguard is explicitly noted as TBD; a gap exists in the documentation for this scenario.
- The source distinguishes between Development and Production deployment modes for each component but does not provide separate sizing tables — the same specs apply to both modes except PostgreSQL, MinIO, and Backups (Production only).
- The source does not specify the number of Rancher cluster nodes needed for HA; it defers to the production guide.
