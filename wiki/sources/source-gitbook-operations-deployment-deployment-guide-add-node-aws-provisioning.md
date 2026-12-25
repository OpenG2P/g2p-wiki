---
title: AWS Add-Node Provisioning
type: source
slug: >-
  source-gitbook-operations-deployment-deployment-guide-add-node-aws-provisioning
sources:
  - gitbook/operations/deployment/deployment-guide/add-node/aws-provisioning.md
related: []
tags:
  - aws
  - ec2
  - provisioning
  - add-node
  - kubernetes
  - rke2
  - deployment
  - operations
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: b6e86054b558871aca58b9704910dfb759a29483cf721118aa07686d5da28c05
source_urls:
  - https://docs.openg2p.org/operations/deployment/deployment-guide/add-node/aws-provisioning
---
## Origin

GitBook page at `gitbook/operations/deployment/deployment-guide/add-node/aws-provisioning.md`, part of the OpenG2P operations deployment guide for adding cluster nodes.

## Summary

This source documents an optional AWS EC2 provisioning script ([`automation/add-node/aws/`](https://github.com/OpenG2P/openg2p-deployment/tree/main/automation/add-node/aws)) that creates a single Ubuntu 24.04 LTS instance in an existing VPC as a preparatory step before joining a new node to an OpenG2P RKE2 cluster. The provisioner is entirely separate from the cluster-join workflow: it only creates the VM and writes a `provision-output.yaml` handoff file consumed by the main `openg2p-add-node.sh` script. Users who already have a VM (on-prem or pre-existing EC2) skip this step entirely. The script supports interactive menus for placement/key/sizing selection, a `--dry-run` mode, a `--force` mode to replace failed launches, and a companion destroy script. All resources are tagged with `ManagedBy=openg2p-aws-add-node` to distinguish them from cluster-level infrastructure.

## Key claims

- The provisioner lives at [`automation/add-node/aws/`](https://github.com/OpenG2P/openg2p-deployment/tree/main/automation/add-node/aws) in the `openg2p-deployment` repository.
- It creates exactly one EC2 instance (Ubuntu 24.04 LTS, gp3 encrypted root volume) and writes `provision-output.yaml`; it never creates VPCs, subnets, security groups, or Elastic IPs.
- Default instance size is `t3a.2xlarge` (8 vCPU, 32 GB RAM) with a 128 GiB gp3 root disk.
- Resources are tagged `Project=<project>` and `ManagedBy=openg2p-aws-add-node`; `--force` only touches instances with the add-node managed-by tag, not general cluster instances.
- `provision-output.yaml` is auto-loaded by `openg2p-add-node.sh` for SSH and node-IP fields; the caller still must supply `server_url`, `rke2_token`, and `rke2_version` from the control plane.
- Interactive mode prompts for instance type, disk size, VPC, AZ, subnet, security group, key pair, and Name tag; selections are written back to `aws-config.yaml` for repeatable runs.
- `--non-interactive` mode requires all values to be pre-filled in config, intended for CI pipelines.
- `--dry-run` validates credentials and resolves all AWS resources but does not call `RunInstances` or write output files.
- The destroy script (`openg2p-aws-destroy.sh`) terminates only the add-node instance and removes `provision-output.yaml`; it does not remove the node from the Kubernetes cluster — that requires running `openg2p-remove-node.sh` first.
- Recommended decommission order: (1) remove from cluster, (2) clean up RKE2 on node, (3) destroy EC2 instance.

## Terminology introduced

- **provision-output.yaml** — handoff file written by the AWS provisioner containing instance ID, IPs, SSH path, and suggested node name; consumed by the add-node join script.
- **`openg2p-aws-provision.sh`** — the EC2 provisioning script.
- **`openg2p-aws-destroy.sh`** — companion script that terminates the provisioned add-node instance.
- **`ManagedBy=openg2p-aws-add-node`** — AWS resource tag used to scope `--force` and destroy operations to add-node instances only.
- **`--force`** — flag that terminates an existing add-node instance with the same Name before launching a fresh one; used to recover from failed launches.

## Cross-references

- Add Node join guide (README.md in the same directory) — the main cluster-join workflow this provisioner feeds into.
- Prerequisites & Procurement guide — defines compute node minimums the provisioner's defaults are sized against.
- `openg2p-remove-node.sh` — referenced as the tool to drain and remove a node from the cluster before destroying the EC2 instance.
- `openg2p-deployment` GitHub repository — canonical source for the automation scripts.

## Notes for synthesis

- This page is purely operational/procedural; it does not define any new OpenG2P concepts or data models.
- The step is explicitly optional — entity and deployment pages should not imply AWS provisioning is required to add nodes.
- The script's conservative tag-scoping (never touching `ManagedBy=openg2p-aws-provision` instances) suggests a sibling provisioner exists for initial cluster creation; that script is referenced but not documented in this page.
