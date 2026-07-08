---
title: 'Prerequisites: Backup Node Setup for OpenG2P Deployment'
type: source
slug: source-gitbook-operations-deployment-backups-prerequisites
sources:
  - gitbook/operations/deployment/backups/prerequisites.md
related:
  - entity-openg2p-deployment
tags:
  - deployment
  - backup
  - infrastructure
  - operations
  - prerequisites
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: cf5aa7d3bd9d6a51e3f3ee37d4bcdcf76ce52cf54c57ea3e34e665ba19ce620f
source_urls:
  - 'https://docs.openg2p.org/latest/operations/deployment/backups/prerequisites'
---
## Origin

GitBook page at `gitbook/operations/deployment/backups/prerequisites.md`, describing hardware, network, secret custody, and dependency requirements before running `openg2p-backup.sh install`.

## Summary

This source specifies all prerequisites for installing the OpenG2P backup automation (`openg2p-backup.sh install`). It covers hardware sizing for the dedicated backup node (4 vCPU, 8 GB RAM, 64 GB root, ≥1 TB data volume), network connectivity requirements between the backup node and the rest of the production cluster, and the three passphrases that must be present on the operator's laptop at install time. The production platform must already be fully operational before backup installation can proceed. The operator's laptop also requires a minimal toolset (`bash` 4+, `ssh`, `rsync`, and optionally `aws-cli` v2).

## Key claims

- The backup node hardware minimums (4 vCPU, 8 GB RAM, 64 GB root disk) are enforced as hard-fails by the install script; a data volume smaller than 1 TB is warn-and-continue, with reduced retention.
- The AWS provisioning path (`openg2p-aws-provision.sh` with `backup_node.enabled: true`) defaults to a `t3a.xlarge` instance with a 1 TB gp3 volume mounted at `/var/lib/openg2p-backup`.
- The backup node requires inbound SSH (TCP 22) from the admin laptop CIDR and from the RP, compute, and storage security groups; it requires outbound SSH to those nodes and NFS (TCP 2049 + portmapper) to the storage node.
- Three secret files are required on the operator's laptop: `restic.pass`, `pgbackrest.pass`, and (if etcd encryption-at-rest is enabled) `etcd-aescbc.key`. These are shipped to `/etc/openg2p-backup/` on the backup host as mode-0600 files and are never committed to the repository.
- If a passphrase file is missing at install time, the orchestrator auto-generates a random 32-byte passphrase and prompts the operator to store it — but this window is a security risk if hostile processes have read access to the laptop.
- OpenG2P convention is to keep passphrases in a per-project PKCS#12 keystore maintained separately from the repository.
- Production-platform prerequisites before backup install: RKE2 running on compute, Postgres running on storage, NFS export active, Helm and rancher-charts available on compute.
- The backup orchestrator reads `prod-config.yaml` from the live cluster; the default relative path `../production/prod-config.yaml` matches the standard repo layout.
- The backup node does not require customer DNS, TLS certificates, or Wireguard peer configuration — its only inbound port is SSH.

## Terminology introduced

- **openg2p-backup.sh** — the backup automation installation script.
- **openg2p-prod.sh** — the production platform installation script; must run before backup install.
- **backup node** — dedicated host for running pgBackRest and restic backup tooling, separate from compute, storage, and RP nodes.
- **restic** — open-source backup tool used for NFS and config repo backups.
- **pgBackRest** — Postgres backup and restore tool; uses a separate repo cipher passphrase.
- **etcd-aescbc.key** — encryption-at-rest key for etcd-stored Kubernetes Secrets.
- **PKCS#12 keystore** — password-protected file format used by OpenG2P convention to custody backup passphrases outside the repository.
- **stanza-create** — pgBackRest operation that initialises a backup stanza; requires a live Postgres instance.
- **`/var/lib/openg2p-backup`** — standard mount point for the backup data disk.

## Cross-references

- openg2p-deployment repository (automation/production/aws/aws-config.example.yaml)
- openg2p-aws-provision.sh (AWS provisioning automation)
- Production deployment (compute node with RKE2, storage node with Postgres and NFS, reverse proxy node)
- pgBackRest, restic (external backup tools)
- RKE2 (Kubernetes distribution used on compute node)

## Notes for synthesis

- The source does not specify retention policy details beyond noting that a smaller data volume triggers shorter retention — a synthesis pass covering backup configuration should look for the pruning/retention config in adjacent backup documentation.
- The hard-fail vs. warn-only distinction for disk sizing is a notable operational design choice worth surfacing in any entity page covering the backup subsystem.
- The passphrase auto-generation behaviour is a security-relevant edge case: the window during install where a newly generated passphrase is readable by hostile processes is explicitly flagged as a risk in the source but no mitigation beyond pre-generating passphrases is offered.
- The source references `roles/backup-host/install.sh` for tool installation on the backup host but does not document that script's contents here.
