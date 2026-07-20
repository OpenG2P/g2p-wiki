---
title: Full Rebuild — Disaster Recovery Runbook
type: source
slug: source-gitbook-operations-deployment-backups-restoration-full-rebuild
sources:
  - gitbook/operations/deployment/backups/restoration/full-rebuild.md
related: []
tags:
  - disaster-recovery
  - backups
  - restoration
  - operations
  - deployment
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: high
source_hash: ea3127d6847b59ff04f8bc6549b511dad58b392a4fc41e40c54fd3a643b4f19b
source_urls:
  - >-
    https://docs.openg2p.org/latest/operations/deployment/backups/restoration/full-rebuild
---
## Origin

GitBook page at `gitbook/operations/deployment/backups/restoration/full-rebuild.md`, part of the OpenG2P operations / deployment / backups / restoration section.

## Summary

This is the authoritative OpenG2P disaster recovery runbook for the scenario in which production nodes are destroyed or unreachable (hardware loss, region-down event). It prescribes a ten-step process: provision fresh AWS nodes, run the production install to get a clean cluster, reinstall backup tooling, then restore PostgreSQL data, Kubernetes resources (via the Rancher Backup Operator), NFS-backed PVC data, and optionally object store data and platform-level identity config (WireGuard keys, local CA). The runbook is explicit about what is unrecoverable: if the backup host is also destroyed, all backups are lost; WireGuard admin client configs are deliberately excluded from backups by design. End-to-end recovery time on the reference AWS sizing is empirically 45–90 minutes, and operators are instructed to validate this figure quarterly via DR drills.

## Key claims

- Recovery requires four categories of credential material gathered before starting: original infra config files (`aws-config.yaml`, `prod-config.yaml`, `backup-config.yaml`), all keystore passphrases (`restic.pass`, `pgbackrest.pass`, `etcd-aescbc.key`, `objectstore-restic.pass`, `rclone.conf`), WireGuard admin client `.conf` files (not in backups by design), and any customer-supplied TLS cert+key files.
- If the backup host is also destroyed, recovery is not possible — the automation does not implement offsite/3-2-1 replication; that is an operator responsibility.
- The production install (`openg2p-prod.sh`) produces a clean cluster with no customer data; subsequent restore steps layer customer state on top.
- PostgreSQL is restored via `openg2p-backup.sh restore --component pg`, which stages restored data at `/var/lib/openg2p-backup-restore/pg-<ts>/` on the storage node, then requires the cutover steps from the Postgres PITR runbook.
- Kubernetes resources (Secrets, Helm release state, CRs, PV+PVC objects with original `claimRef` bindings) are restored by applying a Rancher Backup Operator `Restore` CR that transitions `Pending → Running → Done`; errors identify the offending GVK via `kubectl describe`.
- NFS-backed PVC data is restored per-PVC via restic to a staging directory on the backup host, then must be manually pushed to the new storage node's live NFS export.
- Fresh helmfile install creates new NFS UUIDs that do not match backup UUIDs; the recreated PVs from the Rancher Restore reference the original UUID paths. The default resolution (Option A) is to restore data into the path the recreated PV expects.
- Object store restore (`--component objectstore`) is opt-in and only applies when `groups.objectstore` was enabled before the disaster.
- Platform-level config restore (WireGuard server keys, local CA, dnsmasq) is optional; most operators accept regenerating these and redistributing to admin laptops.
- Data loss window: anything written to PG since the last backup, anything written to NFS since the last nightly backup (up to 24 h), in-flight requests at the moment of disaster, and Prometheus history (out of scope for this automation).
- Empirical end-to-end recovery time on AWS t3a.xlarge: 45–90 minutes, broken down as ~5 min provisioning, 18–25 min install, ~5 min backup install, 5–15 min PG restore, 5–10 min Rancher Restore, 1–10 min per NFS PVC.
- Operators are directed to validate their actual recovery time via a quarterly DR rehearsal procedure (`drills.md`).

## Terminology introduced

- `restic.pass` — passphrase protecting Restic-encrypted backup repositories (NFS and object store).
- `pgbackrest.pass` — passphrase protecting pgBackRest-encrypted Postgres backup repositories.
- `etcd-aescbc.key` — encryption-at-rest key for etcd; required only when encryption-at-rest was enabled on the original cluster.
- `objectstore-restic.pass` — passphrase for the object store Restic repository.
- `rclone.conf` — rclone configuration file for object store replication, required when `groups.objectstore` was enabled.
- `groups.objectstore` — config flag that enables object store (MinIO/S3) as a backup group within the OpenG2P backup automation.
- `backup-config.yaml` — central configuration file for the OpenG2P backup/restore tooling; references prod config and backup node address.
- `provision-output.yaml` — output artefact of `openg2p-aws-provision.sh` containing the new instance IPs after reprovisioning.
- `openg2p-aws-provision.sh` — AWS infrastructure provisioning script for the OpenG2P production topology.
- `openg2p-prod.sh` — OpenG2P production platform install automation script.
- `openg2p-backup.sh` — OpenG2P backup/restore CLI; the `install`, `restore`, `run`, and `status` subcommands each manage a phase of the lifecycle.
- Restore CR — a `restore.resources.cattle.io` Kubernetes Custom Resource applied by the Rancher Backup Operator to re-materialise cluster state from a backup tarball.
- `.pvc-mapping.yaml` — inventory file at `/var/lib/openg2p-backup/nfs/.pvc-mapping.yaml` on the backup host that maps PVC identifiers to their NFS-backed restic snapshot paths.
- `tls.method: provided` — config option indicating that customer-supplied TLS certificates are in use (as opposed to Let's Encrypt or self-signed), requiring the operator to supply cert+key during rebuild.
- 3-2-1 replication — three copies of data on two media types with one offsite; explicitly listed as an operator responsibility outside the scope of this automation.

## Cross-references

- OpenG2P production automation (`openg2p-prod.sh`) — the full platform install that creates the base clean cluster.
- OpenG2P backup automation (`openg2p-backup.sh`) — the CLI used for every restore operation in this runbook.
- Rancher Backup Operator — the Kubernetes operator that materialises Secrets, CRs, and PV/PVC objects from a backup tarball via the Restore CR.
- Keycloak — identity provider restored as part of the Rancher Restore step; admin login with original SAML credentials is a post-restore sanity check.
- PostgreSQL / pgBackRest — primary database and its backup tool; Step 4 calls into the Postgres PITR runbook for the cutover procedure.
- RKE2 — the Kubernetes distribution used by OpenG2P; its cluster CA is regenerated on fresh install (restoring the original is optional Step 8).
- WireGuard — VPN used for admin access; server keys regenerated on fresh install, client configs excluded from backups by design.
- Restic — backup tool for NFS PVC data and object store data.
- cert-manager — TLS certificate management; Issuers and Certificates are recreated by the Rancher Restore CR.
- Istio — service mesh; its configs are among the CRs recreated by the Rancher Restore CR.
- MinIO / S3 — object store; restored in optional Step 7.
- Helm / helmfile — Kubernetes packaging; Helm release secrets restored by Rancher Backup mean `helm list` reflects the pre-disaster state after Step 5.
- AWS — reference infrastructure; provisioning commands target AWS, though the runbook notes equivalents exist for non-AWS.
- Quarterly DR rehearsal (`drills.md`) — cross-referenced as the validation mechanism for recovery time estimates.
- Postgres PITR runbook (`postgres-pitr.md`) — referenced for the PG cutover steps in Step 4.
- Single-PVC restoration runbook (`single-pvc.md`) — referenced for pushing NFS data to the live export in Step 6.
- Backups README (`../README.md`) — referenced for what the backup automation does not cover (offsite replication).

## Notes for synthesis

- The backup host being a single point of failure is architecturally significant and explicitly called out: if the backup host is lost, recovery is impossible. This constraint should surface in any entity or playbook page covering the backup subsystem.
- The NFS UUID mismatch (fresh install UUIDs ≠ backup UUIDs) is a non-trivial operational hazard. Option A (restore into the original UUID path) is the default but requires that the Rancher Restore has already recreated PVs referencing those paths — ordering dependency between Step 5 and Step 6 is load-bearing.
- WireGuard admin client configs being deliberately excluded from backups is a design decision worth capturing in any deployment or backup entity page; operators who lose their only admin laptop after a disaster cannot recover VPN access from backups.
- The 45–90 minute RTO estimate is empirical and hardware-specific; the runbook explicitly defers to operator-measured values from DR drills. Any synthesis page citing an RTO figure should carry this caveat.
- Step 8 (restoring original WireGuard keys and local CA) is framed as optional, but its omission requires re-distributing credentials to all admin laptops — the operational impact is real and worth noting in a deployment entity page.
- The source does not describe what happens if the Rancher Restore CR errors on a GVK conflict beyond "investigate per-resource" — this is a gap in the runbook that synthesis should flag if a more detailed troubleshooting page does not exist.
