---
title: MinIO Standalone Installation Guide on Ubuntu VM
type: source
slug: >-
  source-gitbook-deployment-deployment-guide-minio-standalone-installation-guide-on-ubuntu-vm
sources:
  - >-
    gitbook/deployment/deployment-guide/minio-standalone-installation-guide-on-ubuntu-vm.md
related: []
tags:
  - deployment
  - minio
  - object-storage
  - ubuntu
  - standalone
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: 1614682092d660eee525683cde539abd682c72dec7549889ec5bab83583e0b85
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/deployment-guide/minio-standalone-installation-guide-on-ubuntu-vm
---
## Origin

GitBook deployment guide page at `gitbook/deployment/deployment-guide/minio-standalone-installation-guide-on-ubuntu-vm.md`, covering MinIO object storage server setup in standalone mode on Ubuntu VMs.

## Summary

This guide describes how to install and run MinIO object storage in standalone mode on a single Ubuntu 20.04+ VM (AWS EC2 or native datacenter). The setup involves creating a dedicated system user, configuring a data directory, downloading the MinIO binary, and registering a systemd service. MinIO is exposed via an API port and a web console on port 9001. The guide is positioned for development, testing, or small production use cases, with a note that the same deployment can later be scaled horizontally into a distributed multi-node cluster using erasure coding and high availability features.

## Key claims

- Minimum requirements for standalone MinIO: 2 vCPU, 4 GB RAM, 32 GB storage on Ubuntu 20.04+.
- XFS over LVM is the recommended filesystem for performance; ext4 is also acceptable initially.
- MinIO binary is installed to `/usr/local/bin/minio`; data directory is `/data/minio`, owned by a dedicated `minio-user` system account with no login shell.
- The systemd service starts MinIO with `--console-address ":9001"` and sets `MINIO_ACCESS_KEY` / `MINIO_SECRET_KEY` via `Environment=` directives.
- The web console is accessible at `http://<server-ip>:9001` using the configured access and secret key credentials.
- Default credentials in the example (`minioadmin` / `minioadmin123`) must be replaced with secure values before production use.
- Scaling to distributed MinIO requires consistent hardware across nodes and XFS on all volumes; MinIO supports erasure coding, high availability, and horizontal scalability.

## Terminology introduced

- **MinIO standalone mode** — single-node, single-drive MinIO deployment suitable for development, testing, or small production workloads.
- **Distributed MinIO** — multi-node, multi-drive MinIO cluster with erasure coding and high availability.
- **MINIO_ACCESS_KEY / MINIO_SECRET_KEY** — environment variables used to configure MinIO server credentials (equivalent to access key ID and secret in S3-compatible terminology).
- **Console address** — the separate HTTP port (`:9001`) for the MinIO web management console, distinct from the S3 API port.

## Cross-references

- Ubuntu VM (AWS EC2 or native datacenter server) as the target host platform.
- AWS EC2 mentioned as a supported VM source alongside native datacenter servers.
- systemd as the process supervisor for the MinIO service.

## Notes for synthesis

- The guide hard-codes example credentials (`minioadmin` / `minioadmin123`) in the systemd unit file; this is a security risk highlighted inline but worth flagging in any entity page about MinIO deployment.
- There is a minor typo in the guide: the `chown` command references `/data/min` rather than `/data/minio`; synthesis passes should note this as a potential copy-paste error in the source.
- The guide does not cover TLS/HTTPS configuration, firewall rules, or network-level access controls — gaps relevant to production hardening playbooks.
- No specific OpenG2P module or service is cited as the consumer of this MinIO instance; the deployment context (which OpenG2P workload uses it) is not specified in this source.
