---
title: 'Prerequisites — Backup Node Sizing, Network, and Secret Custody'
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
  - prerequisites
  - pgbackrest
  - restic
  - secrets
created: 2026-12-25T00:00:00.000Z
updated: 2026-12-25T00:00:00.000Z
confidence: high
source_hash: 68d191159a081e3986a828e95480f2b41d8b3abfcf20778f1f8b785e6b38ad24
source_urls:
  - >-
    https://docs.openg2p.org/operations/deployment/infrastructure-setup/backups/prerequisites
---
## Origin

GitBook documentation page at `gitbook/operations/deployment/backups/prerequisites.md`, part of the OpenG2P operations/deployment/backups section. Describes prerequisites that must be met before running `openg2p-backup.sh install`.

## Summary

This source specifies all pre-conditions for deploying the OpenG2P backup automation. It defines minimum hardware for the dedicated backup node (4 vCPU, 8 GB RAM, 64 GB root disk, ≥1 TB data disk), the required inbound/outbound network ports between the backup node and other platform components, and the secret-custody model for three to five passphrases that protect restic, pgBackRest, and etcd backup repositories. It also enumerates what must already be running on the production platform (RKE2, Postgres, NFS, Helm/Rancher) before the backup installer can succeed, and lists the tools the operator's laptop must carry.

## Key claims

- The backup node hardware minimums are enforced as **hard fails** at install time for vCPU (4), RAM (8 GB), and root disk (64 GB); only the data volume size (≥1 TB recommended) is warn-and-continue.
- The AWS provisioning path defaults to a `t3a.xlarge` instance (4 vCPU, 16 GB RAM) with a 1 TB gp3 data volume mounted at `/var/lib/openg2p-backup`.
- Network connectivity relies entirely on **TCP 22 (SSH)**; no TLS certificates, no Wireguard, and no public DNS hostname are required for the backup node.
- The backup node also needs **NFS read-only mount access** (TCP 2049 + portmapper) to the storage node.
- Three passphrases are mandatory: `restic.pass` (NFS + configs repos), `pgbackrest.pass` (Postgres backup repo), and implicitly `etcd-aescbc.key` if etcd encryption-at-rest is enabled; `smtp.env` and an object-store restic pass are optional.
- Passphrases are loaded from the **operator's laptop** at install time and written as mode-0600 files to `/etc/openg2p-backup/` on the backup host; they are never committed to the repository.
- If a passphrase file is absent at install time, the orchestrator **auto-generates a random 32-byte passphrase** and prompts the operator to move it to their keystore — but this window is a security risk; pre-generating passphrases before running `install` is recommended.
- OpenG2P's convention for passphrase storage is a per-project **PKCS#12 keystore** maintained separately from the repo.
- The production platform (`openg2p-prod.sh`) must be fully installed and healthy before backup install: RKE2 running, Postgres running, NFS export active, Helm available, and optionally Rancher Monitoring present for PrometheusRule deployment.
- The backup orchestrator reads `prod-config.yaml` from the laptop; `backup-config.yaml` sets `prod_config: <path>` with default `../production/prod-config.yaml`.
- The operator's laptop only needs `bash` 4+, `ssh`, `rsync`, and optionally `aws-cli` v2; all backup-host tooling (`pgbackrest`, `restic`, `nfs-common`, `jq`, `curl`, `etcd-client`) is apt-installed automatically by the install role.
- The distro `etcd-client` provides `etcdctl` but not always `etcdutl`; etcd verify falls back to RKE2-bundled tools on the compute node when the local binary cannot read the snapshot format.

## Terminology introduced

- **openg2p-backup.sh** — the backup orchestrator script run from the operator's laptop.
- **openg2p-prod.sh** — the production platform install script; must complete before backup install.
- **openg2p-aws-provision.sh** — optional AWS infrastructure provisioning script; supports `backup_node.enabled: true`.
- **backup-config.yaml** — backup-specific configuration file; references `prod-config.yaml` via `prod_config:` key.
- **`/var/lib/openg2p-backup`** — the mount point for the backup data volume on the backup node.
- **`/etc/openg2p-backup/`** — directory on the backup host where passphrases are stored at mode 0600.
- **[`roles/backup-host/install.sh`](https://github.com/OpenG2P/openg2p-deployment/blob/main/automation/backups/roles/backup-host/install.sh)** — Ansible/shell role that installs tooling on the backup host.
- **restic.pass / pgbackrest.pass / etcd-aescbc.key / smtp.env** — named passphrase/key files the backup automation expects on the operator's laptop.
- **groups.objectstore** — optional configuration group that enables object-store backup via rclone + restic.
- **PKCS#12 keystore** — OpenG2P's recommended secret-storage convention for operator-held passphrases.
- **warn-and-continue** — install behaviour applied to the data volume size check (proceeds with a retention estimate rather than aborting).
- **hard fail** — install behaviour applied to vCPU, RAM, and root-disk checks (aborts install if unmet).

## Cross-references

- pgBackRest (Postgres backup tool)
- restic (file/NFS backup tool with deduplication and encryption)
- RKE2 (Kubernetes distribution used for the compute node)
- NFS (storage node export consumed read-only by the backup node)
- Rancher Monitoring / `cattle-monitoring-system` (optional; required for PrometheusRule application)
- etcd (Kubernetes control-plane store; snapshotted by RKE2 restart)
- AWS provisioning automation ([`aws-config.example.yaml`](https://github.com/OpenG2P/openg2p-deployment/blob/main/automation/production/aws/aws-config.example.yaml), `openg2p-deployment` repository)
- PrometheusRule (Kubernetes custom resource for alerting; backup install optionally applies one)
- rclone (object-store sync tool used in the optional `groups.objectstore` path)

## Notes for synthesis

- The secret-custody section is security-critical and somewhat nuanced: auto-generation of passphrases at install time is a convenience feature but explicitly flagged as a security risk. Any playbook or entity page covering backup operations should reproduce this warning.
- The document distinguishes between AWS-path deployment (public IP, SG-locked) and on-prem deployment (private subnet/VPN); synthesis passes covering deployment topology should capture this duality.
- The NFS firewall note (ufw rules added by the `nfs` install step) implies the install steps are ordered and interdependent — `install --component nfs` must precede backup install if the storage node uses ufw restrictions.
- No version pins are given for pgBackRest, restic, or rclone; the apt-install approach means versions track the Ubuntu 24.04 LTS package repos, which may be a source of drift over time.
- The fallback from `etcdutl` to RKE2-bundled tools is a potential fragility if the RKE2 snapshot format diverges from the distro etcd-client's capabilities.
