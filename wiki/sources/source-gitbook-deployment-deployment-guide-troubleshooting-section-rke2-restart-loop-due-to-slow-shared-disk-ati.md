---
title: RKE2 Restart Loop due to Slow Shared Disk (ATI Environment)
type: source
slug: >-
  source-gitbook-deployment-deployment-guide-troubleshooting-section-rke2-restart-loop-due-to-slow-shared-disk-ati
sources:
  - >-
    gitbook/deployment/deployment-guide/troubleshooting-section/rke2-restart-loop-due-to-slow-shared-disk-ati.md
related: []
tags:
  - deployment
  - troubleshooting
  - rke2
  - etcd
  - storage
  - ati
  - infrastructure
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 0c7c48ebaef90d5abd8c17ea1a1f7391468d04e420d6c8f8d9275fc11cdbdeb6
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/deployment-guide/troubleshooting-section/rke2-restart-loop-due-to-slow-shared-disk-ati
---
## Origin

GitBook troubleshooting page under the OpenG2P deployment guide at `gitbook/deployment/deployment-guide/troubleshooting-section/rke2-restart-loop-due-to-slow-shared-disk-ati.md`, documenting a specific infrastructure incident in the ATI environment.

## Summary

Both the `openg2pati` OpenG2P cluster and the `rancher` Rancher cluster in the ATI environment suffered continuous rke2-server restart loops and high pod restart counts caused by disk I/O latency on the shared XCP-ng host. All 17 VMs across both clusters, databases, MinIO, and NFS shared a single RAID 10 volume backed by 6 consumer-grade Crucial BX500 SSDs on an HPE E208i-a controller with no write cache and no TRIM support. After approximately 13 months of continuous operation, the drives exhausted all clean blocks and began stalling writes for 300–400 ms; etcd requires writes to complete within ~10 ms, so it timed out, rke2 lost leader elections, and every restart cascaded into full pod disruption. The drives remained SMART-healthy with ~92% reported life remaining, making the fault non-obvious without IO pressure diagnostics. Temporary relief is achieved by scaling down Prometheus monitoring and allowing idle SSD recovery time; the permanent fix requires migrating Kubernetes control-plane VMs to data-centre-grade SSDs on a separate storage resource.

## Key claims

- All 17 VMs in the ATI environment run on a single XCP-ng host sharing one RAID 10 volume (6 × Crucial BX500 1 TB consumer SSDs, HPE E208i-a controller).
- The HPE E208i-a controller has no write cache and does not pass TRIM to the drives.
- Consumer SSDs without TRIM accumulate write stalls after full block utilisation; write latency reached 300–400 ms in this incident.
- etcd requires disk writes to complete in approximately 10 ms; exceeding this causes `request timed out` / `context deadline exceeded` errors and leader election loss.
- rke2-server restarted 78 times in a single day; `cattle-system` pods accumulated 90+ restarts with exit code 255 and startup probe failures.
- Disk showed 100% utilisation at only ~1 MB/s, confirming saturation rather than fault.
- etcd DB size (~35 MB vs 2.1 GB quota) and node memory/CPU were not contributing factors.
- Temporary mitigation: scale down `prometheus-rancher-monitoring-prometheus` StatefulSet to 0 replicas and move Xen Orchestra backup jobs to off-hours; a full host-idle period of 1–2 hours can allow internal SSD cleanup but relief lasts only hours to days.
- Permanent fix: add separate data-centre SSDs (e.g. Samsung PM893, Micron 5400 PRO) as a distinct XCP-ng SR and migrate control-plane VMs onto it; keep heavy writers (monitoring, DB, MinIO, NFS) off etcd storage.
- Crucal BX500 1 TB drives are rated for 360 TB written; monthly monitoring of `Percent_Lifetime_Remain` and `Total_LBAs_Written` is recommended.

## Terminology introduced

- **ATI environment** — a named OpenG2P deployment environment hosting both an OpenG2P cluster (`openg2pati`) and a Rancher cluster (`rancher`) on a single XCP-ng hypervisor host.
- **XCP-ng** — the open-source Xen-based hypervisor used to host ATI environment VMs.
- **SR (Storage Repository)** — XCP-ng term for a storage pool; the shared RAID volume is exposed as `Local storage` SR.
- **VBD_WR / VBD_WSECT** — Xen hypervisor metrics for per-VM write operations and write sectors, used via `xentop` to identify heavy-writing VMs.
- **rke2-server** — the systemd service for the RKE2 Kubernetes distribution's control-plane component, which embeds etcd.

## Cross-references

- RKE2 (Rancher Kubernetes Engine 2) — the Kubernetes distribution used in OpenG2P deployments.
- Rancher — the cluster management platform co-deployed with OpenG2P in this environment.
- Rancher Monitoring (Prometheus) — identified as the primary heavy disk writer contributing to the saturation.
- Xen Orchestra — the XCP-ng management UI used for VM backup and snapshot scheduling.
- MinIO — deployed alongside OpenG2P in the ATI environment and sharing the degraded storage.

## Notes for synthesis

- This page is narrowly scoped to a single named environment (ATI) and a specific hardware configuration; claims about write-latency thresholds and consumer SSD degradation patterns are general infrastructure facts, not OpenG2P-specific.
- The source does not describe which OpenG2P application components (beyond Rancher Monitoring/Prometheus) were affected or their recovery sequence after stabilisation.
- The 13-month / ~67 TB per drive estimate is an inference in the source, not a measured value; synthesis should treat it as illustrative rather than authoritative.
- No information is given about whether this hardware configuration is typical across other OpenG2P environments or unique to ATI.
