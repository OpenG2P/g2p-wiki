---
title: Add Node — Deployment Guide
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
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: ac85290ce4329d1afab7ab3401127a216d2070c317f1477b66401322d1772e15
source_urls:
  - https://docs.openg2p.org/operations/deployment/deployment-guide/add-node
---
## Origin

GitBook page at `gitbook/operations/deployment/deployment-guide/add-node/README.md` in the OpenG2P documentation repo; source code referenced at [`automation/add-node/`](https://github.com/OpenG2P/openg2p-deployment/tree/main/automation/add-node) in the `openg2p-deployment` repository.

## Summary

This guide describes how to add a new Ubuntu 24.04 node to an existing OpenG2P RKE2 Kubernetes cluster using a laptop-based orchestrator. The operator configures `add-node-config.yaml` on their laptop, then runs `openg2p-add-node.sh` which SSHes into the target node, stages join scripts, and installs RKE2 as either a worker or a server (control-plane) role. The process is idempotent: re-running on an already-joined node syncs the RKE2 config and restarts the agent only if the config changed. A companion `openg2p-remove-node.sh` script handles graceful removal via cordon, drain, and delete. Optionally, an AWS provisioning sub-guide can create the EC2 instance before joining.

## Key claims

- The orchestrator runs on the **admin laptop without sudo**; sudo is used only on the remote node under the `ubuntu` (or configured `ssh_user`) account with passwordless sudo.
- The Ubuntu 24.04 OS version check executes on the **remote node**, not the laptop — running with `sudo` on an Ubuntu 22.04 laptop caused a false failure in older versions.
- Minimum hardware for a new worker node: Ubuntu Server 24.04 LTS amd64, 16 vCPU / 64 GB RAM / 128 GB disk, same VPC as the cluster, TCP 9345 to a control-plane private IP.
- `server_url` must be exactly `https://<private-ip>:9345` with no trailing slash.
- If the existing `/etc/rancher/rke2/config.yaml` on the node differs from the generated one, the old file is backed up as `config.yaml.bak.<timestamp>` and the RKE2 agent/server is restarted once.
- The join script accepts `--dry-run`, `--probe`, `--role`, and `--force` flags; logs are written to `automation/add-node/logs/add-node-*.log` on the laptop.
- Removal requires `primary_ssh_host` set in config and prompts for confirmation unless `--yes` / `-y` is passed.
- An optional AWS provisioning step (`openg2p-aws-provision.sh`) writes `aws/provision-output.yaml`, which is auto-overlaid onto `add-node-config.yaml` to supply `ssh_host`, `ssh_user`, `ssh_key`, `private_ip`, and `instance_name`.

## Terminology introduced

- **RKE2** — the Kubernetes distribution used by OpenG2P clusters; nodes join as either `rke2-server` (control-plane) or `rke2-agent` (worker).
- **`server_url`** — the RKE2 registration endpoint on a control-plane node (`https://<private-ip>:9345`).
- **`rke2_token`** — the cluster join token read from `/var/lib/rancher/rke2/server/node-token` on an existing control-plane.
- **`node_label`** — a Kubernetes label written into the RKE2 node config, e.g. `shouldInstallIstioIngress=true` for workers that should receive Istio ingress.
- **add-node-config.yaml** — the operator-editable YAML config file that drives the laptop orchestrator for both join and remove operations.
- **provision-output.yaml** — auto-generated output from the AWS provisioning sub-script; overlaid onto `add-node-config.yaml` automatically.

## Cross-references

- `openg2p-deployment` repository ([`automation/add-node/`](https://github.com/OpenG2P/openg2p-deployment/tree/main/automation/add-node) directory)
- AWS add-node provisioning sub-guide (`aws-provisioning.md`)
- Prerequisites & Procurement guide (`prerequisites-procurement.md`)
- Adding and Removing Nodes in Cluster (legacy manual guide)
- Istio ingress configuration
- ufw (Uncomplicated Firewall) configuration on the new node

## Notes for synthesis

- The guide notes a previous bug where the Ubuntu version check ran on the laptop instead of the remote node; this is now fixed but worth flagging in an entity page on the deployment tooling as a known historical foot-gun.
- The idempotency behaviour (config diff → backup → restart) is a non-obvious operational detail worth surfacing in any entity page covering the deployment automation.
- No mention of how to add a server (control-plane) node beyond the `--role server` flag and config field; the guide focuses on workers. Control-plane HA topology is not documented here.
