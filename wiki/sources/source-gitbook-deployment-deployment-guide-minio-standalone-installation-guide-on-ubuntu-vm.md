---
title: MinIO Standalone Installation Guide on Ubuntu VM
type: source
slug: >-
  source-gitbook-deployment-deployment-guide-minio-standalone-installation-guide-on-ubuntu-vm
sources:
  - >-
    gitbook/deployment/deployment-guide/minio-standalone-installation-guide-on-ubuntu-vm.md
related:
  - entity-openg2p-deployment
tags:
  - minio
  - object-storage
  - deployment
  - ubuntu
  - installation
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 1614682092d660eee525683cde539abd682c72dec7549889ec5bab83583e0b85
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/deployment-guide/minio-standalone-installation-guide-on-ubuntu-vm
---
## Origin

GitBook deployment guide at `gitbook/deployment/deployment-guide/minio-standalone-installation-guide-on-ubuntu-vm.md`, covering MinIO standalone installation on Ubuntu VMs.

## Summary

This guide describes installing MinIO object storage in standalone mode on a single Ubuntu 20.04+ VM (AWS EC2 or bare metal). It covers system prerequisites (2vCPU, 4 GB RAM, 32 GB storage), the step-by-step installation process including binary download, systemd service creation, and startup. The guide recommends XFS over LVM for storage performance. It notes that the standalone setup is appropriate for development, testing, or small production use cases, with a path to scale into a distributed cluster later.

## Key claims

- MinIO standalone mode runs as a single-node object storage server on Ubuntu 20.04+.
- The recommended filesystem is XFS over LVM; ext4 is noted as acceptable initially.
- MinIO is installed as a binary from `dl.min.io` and managed via a systemd service unit.
- The service runs under a dedicated `minio-user` system account with no login shell.
- The MinIO API server and web console listen on separate ports: API on the default port, console on `:9001`.
- Access credentials are configured via `MINIO_ACCESS_KEY` and `MINIO_SECRET_KEY` environment variables in the systemd unit; the guide warns these defaults must be changed.
- The standalone setup can later be migrated to a multi-node distributed configuration with erasure coding and high availability.
- Distributed scaling requires consistent hardware across nodes and XFS on all volumes.

## Terminology introduced

- **Standalone mode** — single-node MinIO deployment, as opposed to a distributed/erasure-coded cluster.
- **Distributed MinIO** — multi-node setup enabling erasure coding, HA, and horizontal scalability.
- **MINIO_ACCESS_KEY / MINIO_SECRET_KEY** — environment variables that set the root credentials for the MinIO instance.

## Cross-references

- MinIO object storage (external dependency referenced throughout OpenG2P deployment guides)
- Ubuntu VM deployment infrastructure

## Notes for synthesis

The guide uses the legacy `MINIO_ACCESS_KEY`/`MINIO_SECRET_KEY` environment variable names; newer MinIO versions use `MINIO_ROOT_USER`/`MINIO_ROOT_PASSWORD`. A synthesis pass covering MinIO integration should flag this potential discrepancy. There is a typo in the guide: the `chown` command targets `/data/min` instead of `/data/minio` — worth noting as a documentation defect.
