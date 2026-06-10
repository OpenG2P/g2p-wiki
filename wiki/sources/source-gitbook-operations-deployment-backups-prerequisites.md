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
  - infrastructure
  - security
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: e0869a91597b74b875545fed4b909c6c4207f873c58b3c52f1ed008fdb9a3d50
source_urls:
  - 'https://docs.openg2p.org/latest/operations/deployment/backups/prerequisites'
---
## Origin

GitBook page at `gitbook/operations/deployment/backups/prerequisites.md` — part of the OpenG2P operations / deployment / backups section, describing hardware, network, secret, and platform prerequisites before running `openg2p-backup.sh install`.

## Summary

This document specifies everything an operator must have in place before installing the OpenG2P backup subsystem. The backup node is a dedicated fourth machine (separate from the 3-node production cluster) sized at minimum 4 vCPU / 8 GB RAM / 64 GB root disk, plus a ≥1 TB data volume mounted at `/var/lib/openg2p-backup`. Hardware minima are enforced as hard-fails by the install script; data-volume size is warn-only with automatic retention-period feedback. The backup node lives on the private subnet and requires no public IP, TLS certificate, or Wireguard configuration. Three passphrases (`restic.pass`, `pgbackrest.pass`, `etcd-aescbc.key`) must be present on the operator's laptop before install; the automation ships them as mode-0600 files to `/etc/openg2p-backup/` and the convention is to store them in a per-project PKCS#12 keystore. The 3-node production install (`openg2p-prod.sh`) must be fully operational — RKE2, Postgres, NFS, and Helm all healthy — before the backup install may run.

## Key claims

- Hardware minima (4 vCPU, 8 GB RAM, 64 GB root disk) are enforced as hard-fails; the install script aborts if they are not met.
- The data disk size requirement (≥1 TB) is **warn-only**: the script proceeds with a smaller volume and reports the expected retention window.
- The data volume is mounted at `/var/lib/openg2p-backup`.
- When provisioned via `openg2p-aws-provision.sh` with `backup_node.enabled: true`, the default instance type is `t3a.xlarge` (4 vCPU, 16 GB RAM) with a 1 TB gp3 volume formatted ext4.
- The backup node requires no public IP; all inbound traffic is SSH (TCP 22) from the admin laptop and the three production nodes, plus NFS (TCP 2049 + portmapper) to the storage node.
- The NFS export on the storage node is mounted **read-only** by the backup node.
- Three passphrases are required: `restic.pass` (restic NFS + config repos), `pgbackrest.pass` (pgBackRest repo cipher), and `etcd-aescbc.key` (etcd encryption-at-rest, only when enabled).
- Loss of any passphrase renders the corresponding backup set unrecoverable.
- Passphrases are never committed to the repository; they are stored under `/etc/openg2p-backup/` as mode-0600 files on the backup host.
- OpenG2P convention is to keep passphrases in a per-project PKCS#12 keystore maintained separately from the repo.
- If a passphrase file is absent at install time, the orchestrator generates a random 32-byte passphrase and writes it to the configured path, then prompts the operator to move it into the keystore.
- The 3-node production cluster (`openg2p-prod.sh`) must be fully operational before the backup install: RKE2 running on compute, Postgres running on storage, NFS export active, and Helm available on compute.
- The operator can confirm cluster health first with `./openg2p-prod.sh --probe --config prod-config.yaml`.
- The backup orchestrator reads the live cluster's `prod-config.yaml`; `prod_config:` in `backup-config.yaml` points to it (default `../production/prod-config.yaml`).
- Tools required on the operator's laptop: `bash` 4+, `ssh`, `rsync`, and `aws-cli` v2 (optional, AWS provisioning only).
- Tools installed automatically on the backup host: `pgbackrest`, `restic`, `nfs-common`, `jq`, `curl`, `etcd-client`.
- No customer DNS changes, TLS certificate procurement, or Wireguard peer configuration are needed for the backup node.

## Terminology introduced

- **openg2p-backup.sh** — the backup orchestrator script; `install` subcommand provisions the backup node.
- **openg2p-prod.sh** — the 3-node production cluster install script; must be run and complete before backup install.
- **openg2p-aws-provision.sh** — AWS infrastructure provisioning script with a `backup_node.enabled` toggle.
- **restic** — file-backup tool used for NFS and configuration repository backups.
- **pgBackRest** — Postgres backup and restore utility used for all Postgres backups.
- **stanza-create** — pgBackRest command that initialises a backup repository; requires a live Postgres instance.
- **etcd-aescbc.key** — passphrase/key for etcd encryption-at-rest; required only when that feature is enabled on the cluster.
- **PKCS#12 keystore** — password-protected container (`.p12`/`.pfx`) used by the OpenG2P convention for per-project passphrase custody.
- **backup-config.yaml** — operator-authored config file for the backup subsystem; distinct from `prod-config.yaml`.
- **RKE2** — the Kubernetes distribution used on the compute node.

## Cross-references

- openg2p-deployment repository (aws-config.example.yaml, automation/backups/, automation/production/)
- 3-node production cluster (compute node, storage node, reverse proxy / RP node)
- pgBackRest
- restic
- RKE2 (Kubernetes on compute node)
- Postgres (on storage node)
- NFS (on storage node)
- Helm and rancher-charts repo (on compute node)
- etcd (Kubernetes state store on compute node)

## Notes for synthesis

- The backup node is architecturally a **fourth machine**, distinct from the 3-node compute/storage/RP cluster; entity pages covering the deployment topology should reflect this.
- The hard-fail vs. warn-only distinction in hardware checks is operationally significant and worth surfacing in any deployment or operations playbook.
- The passphrase bootstrap security note (hostile process could intercept auto-generated passphrases during install) is a notable operator risk worth carrying into a security or operations playbook.
- The document is silent on whether the backup node participates in Kubernetes (it appears not to — purely an infrastructure/ops node accessed via SSH).
- Retention period calculation from disk size is mentioned but not specified; a synthesis pass covering backup operations should look for the companion document that describes the pruning/retention policy.
