---
title: Add Node to RKE2 Cluster
type: source
slug: source-gitbook-operations-deployment-deployment-guide-add-node-readme
sources:
  - gitbook/operations/deployment/deployment-guide/add-node/README.md
related: []
tags:
  - operations
  - deployment
  - kubernetes
  - rke2
  - infrastructure
created: 2026-09-13T00:00:00.000Z
updated: 2026-09-13T00:00:00.000Z
confidence: high
source_hash: 3946e8f11a962df366e6d6da82f144694e82d6625c11bd0610b19e3905dc29f3
source_urls:
  - >-
    https://docs.openg2p.org/latest/operations/deployment/deployment-guide/add-node
---
## Origin

GitBook page at `gitbook/operations/deployment/deployment-guide/add-node/README.md`, part of the OpenG2P operations/deployment documentation.

## Summary

This guide describes the laptop-orchestrated process for adding a new Ubuntu 24.04 node to an existing OpenG2P RKE2 Kubernetes cluster. The operator runs a shell script (`openg2p-add-node.sh`) from their admin laptop without `sudo`; the script SSHes into the target node and executes the join steps remotely under passwordless sudo. The new node can join as either a worker (most common) or a server (HA control-plane expansion). Configuration is supplied via `add-node-config.yaml`, which can be automatically populated from an optional AWS provisioning step. A companion `openg2p-remove-node.sh` handles graceful removal with cordon/drain/delete and an explicit confirmation prompt.

## Key claims

- The orchestration runs entirely from the admin laptop over SSH; the operator must NOT use `sudo` on the laptop — the Ubuntu 24.04 OS check runs on the remote node, not locally.
- New nodes must run Ubuntu Server 24.04 LTS amd64, meet minimum compute specs (16 vCPU / 64 GB RAM / 128 GB disk), be in the same VPC as the cluster, and have TCP 9345 open to a control-plane private IP.
- The join script stages files to `/tmp/openg2p-add-node` on the new node, then executes: validate → apt tools → ufw → RKE2 install/join → verify.
- `server_url` must be formatted exactly as `https://<private-ip>:9345` with no trailing slash.
- Source code lives in `automation/add-node/` within the `openg2p-deployment` GitHub repository.
- An optional AWS provisioning sub-flow (`openg2p-aws-provision.sh`) creates the EC2 instance and writes `aws/provision-output.yaml`, which the join script automatically overlays to supply SSH and IP fields.
- The remove-node script requires `primary_ssh_*` fields in config, asks for confirmation before cordoning/draining/deleting, and accepts `--yes` / `-y` to skip the prompt for CI use.
- `--dry-run` probes SSH and prints what would be staged/run without making changes; `--force` re-runs remote steps by clearing markers on the node.
- Laptop logs are written to `automation/add-node/logs/add-node-*.log`.

## Terminology introduced

- **RKE2** — Rancher's Kubernetes Engine 2; the Kubernetes distribution used by OpenG2P clusters.
- **worker node** — a Kubernetes node that runs workloads but does not participate in control-plane management.
- **server node** — an RKE2 control-plane node; adding one expands the HA control-plane.
- **node-token** — the RKE2 cluster join secret, retrieved from `/var/lib/rancher/rke2/server/node-token` on a control-plane.
- **provision-output.yaml** — AWS provisioning output file that auto-supplies SSH host, user, key, private IP, and instance name to the join script.
- **passwordless sudo** — required on the remote node for the laptop orchestrator to execute privileged steps without a password prompt.

## Cross-references

- `openg2p-deployment` repository, `automation/add-node/` directory
- AWS add-node provisioning sub-guide (sibling page `aws-provisioning.md`)
- Prerequisites & Procurement page (referenced for compute minimums)
- Legacy manual guide: "Adding and Removing Nodes in Cluster"

## Notes for synthesis

- This guide is tightly scoped to the operational procedure; it does not describe the overall cluster topology or how many nodes a standard deployment uses — that context lives in the prerequisites/procurement docs.
- The `--force` flag clears "markers" on the remote node to allow re-running steps, but the guide does not define what those markers are or where they are stored; this is a gap worth noting for the entity page on `openg2p-deployment`.
- The guide references a `vpc_subnet` and `wireguard_subnet` in the config YAML but does not explain their purpose in the join flow; synthesis of the broader deployment entity should clarify whether WireGuard is a mandatory dependency.
