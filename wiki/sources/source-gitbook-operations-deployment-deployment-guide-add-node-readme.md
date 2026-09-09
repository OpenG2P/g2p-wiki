---
title: Add Node to OpenG2P RKE2 Cluster
type: source
slug: source-gitbook-operations-deployment-deployment-guide-add-node-readme
sources:
  - gitbook/operations/deployment/deployment-guide/add-node/README.md
related: []
tags:
  - deployment
  - kubernetes
  - rke2
  - operations
  - infrastructure
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: 9b61347b2480706434a503e24c05a4c2aaac35411009f26befb0afffddaf8613
source_urls:
  - >-
    https://docs.openg2p.org/latest/operations/deployment/deployment-guide/add-node
---
## Origin

GitBook page at `gitbook/operations/deployment/deployment-guide/add-node/README.md` — part of the OpenG2P operations deployment guide, sourced from the `openg2p-deployment` repository's `automation/add-node/` directory.

## Summary

This guide covers adding a new Ubuntu 24.04 node to an existing OpenG2P RKE2 cluster using a laptop-side orchestrator script (`openg2p-add-node.sh`). The operator runs the script without sudo from their admin laptop; the script SSHes into the new node, stages join scripts, and installs RKE2 as either a worker or server (control-plane) node. The process has five phases: optionally provision a VM on AWS, configure `add-node-config.yaml` with SSH and cluster join parameters, optionally probe SSH connectivity, execute the join, and verify with `kubectl get nodes`. A companion script (`openg2p-remove-node.sh`) handles graceful removal — cordon, drain, delete — with a confirmation prompt unless `--yes` is passed.

## Key claims

- The orchestrator script runs on the **admin laptop without sudo**; passwordless sudo is required only on the **remote node**.
- Running the old on-node script with `sudo` on an Ubuntu 22.04 laptop incorrectly fails the OS check — the Ubuntu 24.04 check now executes on the remote node only.
- New nodes must run Ubuntu Server 24.04 LTS amd64 with at least 16 vCPU, 64 GB RAM, and 128 GB disk (matching cluster compute minimums).
- The new node must be on the same VPC as the cluster and must have TCP port 9345 open to a control-plane private IP.
- `server_url` must be formatted exactly as `https://<private-ip>:9345` with no trailing slashes.
- The join flow stages files to `/tmp/openg2p-add-node` on the remote node, then runs: validate → apt tools → ufw → RKE2 install → cluster join → verify.
- `--dry-run` probes SSH and prints what would be staged/run without making any changes; `--force` re-runs remote steps by clearing idempotency markers.
- Laptop-side logs are written to `automation/add-node/logs/add-node-*.log`.
- AWS provisioning (optional) writes `aws/provision-output.yaml` which is automatically overlaid onto `add-node-config.yaml` to supply SSH and IP fields.
- Node removal requires `primary_ssh_*` config fields pointing to a control-plane; after script completion, manual RKE2 cleanup commands are printed for the removed machine.

## Terminology introduced

- **RKE2** — Rancher's Kubernetes distribution used as the OpenG2P cluster engine; nodes join via token at `https://<control-plane>:9345`.
- **`rke2-server`** — the RKE2 role for a control-plane node; `rke2-agent` is implied for workers.
- **`node_role`** — config field accepting `worker` (most common) or `server` (HA control-plane expansion).
- **`rke2_token`** — the cluster join secret retrieved from `/var/lib/rancher/rke2/server/node-token` on an existing control-plane.
- **`--probe`** — script flag that only tests SSH connectivity and passwordless sudo without joining.
- **`--force`** — script flag that clears remote idempotency markers to allow re-running join steps.
- **`aws/provision-output.yaml`** — auto-generated file from the AWS provisioning sub-step; overlaid as config input for the join script.

## Cross-references

- `openg2p-deployment` repository, `automation/add-node/` directory
- AWS add-node provisioning sub-guide (`aws-provisioning.md`)
- OpenG2P prerequisites and procurement guide (compute minimums for the four VMs)
- Legacy manual guide: "Adding and Removing Nodes in Cluster"
- Nginx upstream and Istio ingress (post-install optional steps)

## Notes for synthesis

- The hardware minimums reference "the four VMs" from the prerequisites/procurement page — synthesis should link to that entity or concept page when available.
- The guide is explicitly laptop-orchestrated; this is a deliberate design decision (run from admin laptop, not from within the cluster) worth capturing in any entity page for the deployment automation tooling.
- Port 9345 is the RKE2 supervisor API port — distinct from the Kubernetes API (6443); this distinction matters for firewall/SG configuration and may be worth a note in any networking concept page.
- The `--yes` / `-y` flag for remove-node is called out specifically for CI/automation contexts, suggesting this script is intended for both human-operated and pipeline-driven removal workflows.
