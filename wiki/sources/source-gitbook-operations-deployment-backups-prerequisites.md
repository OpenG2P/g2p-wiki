---
title: Prerequisites for OpenG2P Backup Node Install
type: source
slug: source-gitbook-operations-deployment-backups-prerequisites
sources:
  - gitbook/operations/deployment/backups/prerequisites.md
related: []
tags:
  - backup
  - deployment
  - operations
  - prerequisites
  - pgbackrest
  - restic
  - security
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: high
source_hash: 13258153dabb0f96e48e27be667368c49246b49acc5460df62c0b42c0b702097
source_urls:
  - 'https://docs.openg2p.org/latest/operations/deployment/backups/prerequisites'
---
## Origin

GitBook documentation page at `gitbook/operations/deployment/backups/prerequisites.md`, describing hardware, network, secret custody, and platform prerequisites that must be satisfied before running `openg2p-backup.sh install`.

## Summary

This document enumerates every precondition for the `openg2p-backup.sh install` command. Backup node hardware requirements are enforced as hard-fails (4 vCPU, 8 GB RAM, 64 GB root disk) except for the data volume size (≥1 TB recommended), which triggers a warn-and-continue with a projected retention estimate. Network access is exclusively over SSH between the backup node and production cluster nodes (RP, compute, storage), plus a read-only NFS mount of the storage node. Five secret files must exist on the operator's laptop at install time; missing files are auto-generated but must immediately be moved into a per-project PKCS#12 keystore. The full production platform install (`openg2p-prod.sh`) must be complete — including live RKE2, Postgres, and NFS — before backup install can proceed. No DNS, TLS, or Wireguard changes are needed for the backup node.

## Key claims

- The install script hard-fails if the backup node has fewer than 4 vCPU, less than 8 GB RAM, or less than 64 GB root disk.
- The backup data volume, mounted at `/var/lib/openg2p-backup`, should be ≥1 TB; undersizing is a warn-and-continue — the script proceeds and reports expected retention duration.
- When provisioned via `openg2p-aws-provision.sh` with `backup_node.enabled: true`, the default is a `t3a.xlarge` instance (4 vCPU, 16 GB RAM) with a 1 TB gp3 data volume formatted ext4, mounted by cloud-init.
- Backup node network topology uses only SSH (TCP 22) for orchestration to/from RP, compute, and storage, plus NFS (TCP 2049 + portmapper) for a read-only mount of the storage node's export.
- Three passphrases are required: `restic.pass` (restic NFS and config repos), `pgbackrest.pass` (pgBackRest repo cipher), and `etcd-aescbc.key` (etcd encryption-at-rest, only if enabled). Two optional files also exist: `smtp.env` (email alerts) and `rclone.conf` plus an object-store restic passphrase (for the `groups.objectstore` path).
- All secret files are shipped to the backup host as mode-0600 files under `/etc/openg2p-backup/` and are never committed to the repository.
- If a passphrase file is absent at install time, the orchestrator auto-generates a random 32-byte passphrase and writes it mode-0600, then prompts the operator to move it into the keystore; this auto-generation window is identified as a security risk if a hostile process has read access to the laptop.
- OpenG2P's convention is to maintain all passphrases in a per-project PKCS#12 keystore, separate from the repo and password-protected; custody is the operator's responsibility.
- Production prerequisites: RKE2 running on compute, Postgres running on storage (pgBackRest `stanza-create` needs a live PG), NFS export active and reachable, Helm + rancher-charts available on compute, and optionally Rancher Monitoring (`cattle-monitoring-system`) present for PrometheusRule application.
- The operator's laptop needs `bash` 4+, `ssh`, `rsync`, and `aws-cli` v2 (the latter only for the optional AWS provisioning step).
- The backup host automatically receives `pgbackrest`, `restic`, `nfs-common`, `jq`, `curl`, and `etcd-client` via `roles/backup-host/install.sh`; `etcdctl` falls back to RKE2-bundled tools on the compute node when the local binary cannot read the snapshot format.
- No DNS changes, TLS certificates, or Wireguard peer configuration are required for the backup node.

## Terminology introduced

- **openg2p-backup.sh** — the backup orchestration script that manages install, scheduling, and execution of backup operations across the OpenG2P production cluster.
- **pgBackRest** — the Postgres backup tool used by OpenG2P; requires a `pgbackrest.pass` cipher passphrase for its backup repository.
- **restic** — the general-purpose deduplicating backup tool used for NFS data and configuration repositories; requires `restic.pass`.
- **etcd-aescbc.key** — the encryption-at-rest key for Kubernetes Secrets stored in etcd; required for recovering etcd snapshots only when etcd encryption-at-rest is enabled.
- **PKCS#12 keystore** — the operator-maintained secret store where all backup passphrases and keys are kept, separate from the repository and itself password-protected.
- **backup data disk** — the dedicated storage volume mounted at `/var/lib/openg2p-backup` that holds all backup repositories.
- **warn-and-continue** — the install script's deliberate behaviour for the data volume size check: proceed with installation but inform the operator of the resulting retention window.
- **stanza-create** — the pgBackRest operation that initialises a backup repository; requires a live Postgres instance at install time.
- **groups.objectstore** — an optional backup group that enables a cloud object-store restic repository alongside local NFS-based storage.
- **roles/backup-host/install.sh** — the Ansible-style role script that installs required tooling on the backup host.

## Cross-references

- openg2p-backup.sh — the orchestration script this prerequisite document gates
- openg2p-prod.sh — production platform install script that must complete before backup install
- openg2p-aws-provision.sh — AWS provisioning script controlling backup node instance type and volume via `backup_node.enabled`
- aws-config.example.yaml — AWS provisioning configuration template with backup node tuning options
- prod-config.yaml — production cluster configuration file read by the backup orchestrator at runtime
- RKE2 — Kubernetes distribution running on the compute node; must be operational before backup install
- pgBackRest — Postgres backup tool with repository encryption dependency
- restic — general-purpose backup and deduplication tool
- Rancher Monitoring (`cattle-monitoring-system`) — optional Kubernetes monitoring stack; its presence determines whether the backup PrometheusRule is applied
- NFS — storage node export that the backup node mounts read-only for backup data access

## Notes for synthesis

- The hard-fail vs. warn-and-continue distinction for hardware checks is an explicit design decision in the install script; an entity page for the backup system should surface this behavioural contract, not just the threshold values.
- Secret custody is entirely the operator's responsibility — the automation only reads file paths and ships files. The PKCS#12 keystore is a convention, not an enforced mechanism. This gap between convention and enforcement is worth flagging on any entity page covering the backup system's security posture.
- The passphrase auto-generation path creates a brief interception window acknowledged in the source itself; synthesis should note this as a known risk and surface the mitigation (generate passphrases manually before running install).
- The `etcd-aescbc.key` requirement is conditional on etcd encryption-at-rest being enabled; any entity page must preserve this conditionality rather than listing it as unconditionally required.
- The `etcdctl` fallback to RKE2-bundled tools is an implicit coupling between the backup system and the RKE2 version deployed on compute; worth noting as a potential fragility if RKE2 is upgraded.
