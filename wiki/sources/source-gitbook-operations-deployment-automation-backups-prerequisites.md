---
title: 'Prerequisites: OpenG2P Backup Automation'
type: source
slug: source-gitbook-operations-deployment-automation-backups-prerequisites
sources:
  - gitbook/operations/deployment/automation/backups/prerequisites.md
related: []
tags:
  - backup
  - deployment
  - automation
  - infrastructure
  - prerequisites
  - pgbackrest
  - restic
  - etcd
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: e0869a91597b74b875545fed4b909c6c4207f873c58b3c52f1ed008fdb9a3d50
source_urls:
  - >-
    https://docs.openg2p.org/latest/operations/deployment/automation/backups/prerequisites
---
## Origin

GitBook documentation page at `gitbook/operations/deployment/automation/backups/prerequisites.md`, covering hardware sizing, network rules, secret custody, and platform readiness requirements for running `openg2p-backup.sh install`.

## Summary

This page specifies all pre-conditions that must be satisfied before the OpenG2P backup automation installer can run. It defines a dedicated backup node with hard-fail hardware minimums (4 vCPU, 8 GB RAM, 64 GB root disk) and a warn-only data volume recommendation of ≥ 1 TB mounted at `/var/lib/openg2p-backup`. Network access is restricted to a private subnet with SSH as the sole inbound protocol. Secret custody relies on three operator-held passphrases (for restic, pgBackRest, and optionally etcd) stored in mode-0600 files and never committed to the repository. The production 3-node cluster (`openg2p-prod.sh`) must be fully installed before backup install can proceed. The orchestrator runs on the operator's laptop and requires only `bash`, `ssh`, `rsync`, and optionally `aws-cli`.

## Key claims

- Backup node hard-fail minimums: 4 vCPU, 8 GB RAM, 64 GB root disk — the installer aborts if these are not met.
- Data volume size (≥ 1 TB at `/var/lib/openg2p-backup`) is warn-and-continue — the installer proceeds and reports expected retention days with a smaller volume.
- The backup node requires no public IP, no TLS certificate, and no Wireguard peer config — SSH on port 22 is the only inbound protocol.
- Three passphrases must be present: `restic.pass` (restic NFS + config repos), `pgbackrest.pass` (pgBackRest cipher), and `etcd-aescbc.key` (etcd encryption-at-rest, only if enabled).
- Passphrases are shipped to the backup host as mode-0600 files under `/etc/openg2p-backup/` and are never committed to the repository.
- If a passphrase file is absent at install time, the orchestrator auto-generates a random 32-byte passphrase and prompts the operator to move it into their keystore — but this exposes the passphrase to any process with read access to the laptop during that window.
- OpenG2P convention is to store passphrases in a per-project PKCS#12 keystore maintained by the operator.
- The AWS provisioning script (`openg2p-aws-provision.sh`) with `backup_node.enabled: true` defaults to `t3a.xlarge` (4 vCPU, 16 GB RAM) with a 1 TB gp3 volume formatted ext4 and mounted by cloud-init.
- The full production cluster install (`openg2p-prod.sh`) must complete before backup install — specifically RKE2, Postgres, and NFS must be live.
- The backup node mounts the storage node's NFS export read-only; the storage node's `/etc/exports` must allow the backup node's private IP.
- The backup host receives `pgbackrest`, `restic`, `nfs-common`, `jq`, `curl`, and `etcd-client` via apt automatically during `roles/backup-host/install.sh`.

## Terminology introduced

- `openg2p-backup.sh` — the backup automation install script for the OpenG2P platform.
- `openg2p-prod.sh` — the 3-node production platform installer; must complete before backup install.
- `openg2p-aws-provision.sh` — AWS provisioning script that can optionally provision the backup node.
- `backup-config.yaml` — backup orchestrator configuration file; `prod_config:` key points to the live cluster's `prod-config.yaml`.
- `roles/backup-host/install.sh` — the role script that apt-installs tooling on the backup host.
- PKCS#12 keystore — operator-maintained password-protected keystore used to custody the three backup passphrases.
- `/var/lib/openg2p-backup` — canonical mount point for the backup data volume.
- `/etc/openg2p-backup/` — directory on the backup host where passphrases land as mode-0600 files.

## Cross-references

- OpenG2P deployment automation (`openg2p-backup.sh`, `openg2p-prod.sh`, `openg2p-aws-provision.sh`)
- pgBackRest (Postgres backup and restore tool)
- restic (snapshot-based backup tool used for NFS and config repos)
- RKE2 (Kubernetes distribution used on the compute node; etcd runs inside it)
- NFS storage node (provides the export that the backup node mounts read-only)
- AWS provisioning for the backup node (`aws-config.example.yaml` in `openg2p-deployment` repo)

## Notes for synthesis

- The hard-fail vs warn-and-continue distinction for hardware checks is operationally significant and should be surfaced in any entity page for the backup automation.
- The passphrase auto-generation path has a noted security caveat (interception window) — worth flagging in a security or operations concept page.
- The page explicitly lists what does NOT need to be done (no DNS, no TLS, no Wireguard), which is useful context for operators unfamiliar with the platform's network topology.
- No version pins are given for `pgbackrest` or `restic`; synthesis passes covering the backup entity should cross-check the `roles/backup-host/install.sh` script for pinned versions.
