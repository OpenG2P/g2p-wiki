---
title: AWS Add-Node Provisioning (GitBook)
type: source
slug: >-
  source-gitbook-operations-deployment-deployment-guide-add-node-aws-provisioning
sources:
  - gitbook/operations/deployment/deployment-guide/add-node/aws-provisioning.md
related: []
tags:
  - deployment
  - aws
  - ec2
  - node-provisioning
  - rke2
  - infrastructure
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: high
source_hash: a753195bd4b7a4f02c14e6ad79701def0673a663331f624d4c3f15201e7b9a18
source_urls:
  - >-
    https://docs.openg2p.org/operations/deployment/deployment-guide/add-node/aws-provisioning
---
## Origin

GitBook documentation page at `gitbook/operations/deployment/deployment-guide/add-node/aws-provisioning.md`, part of the OpenG2P operations deployment guide. Source code lives at [`automation/add-node/aws/`](https://github.com/OpenG2P/openg2p-deployment/tree/main/automation/add-node/aws) in the `openg2p-deployment` repository.

## Summary

This page documents an optional AWS EC2 provisioner (`openg2p-aws-provision.sh`) that creates a single Ubuntu 24.04 LTS instance in an existing VPC and writes `provision-output.yaml` for use by the downstream Add Node cluster-join workflow. It is explicitly scoped to VM creation only — cluster joining is handled by a separate script (`openg2p-add-node.sh`). The provisioner supports interactive and non-interactive modes, dry-run preview, forced re-launch, and a matching destroy script. Default sizing is `t3a.2xlarge` with a 128 GiB encrypted gp3 root volume. All created resources are tagged `ManagedBy=openg2p-aws-add-node` to prevent collision with existing cluster infrastructure tagged `ManagedBy=openg2p-aws-provision`.

## Key claims

- The provisioner is **optional**: operators who already have a VM (on-prem, another cloud, or manually created EC2) skip this step entirely.
- The add-node flow is a three-step sequence: (1) optional AWS provision, (2) cluster join via `openg2p-add-node.sh` from an admin laptop, (3) verification with `kubectl`.
- The script **never** creates VPCs, subnets, security groups, or Elastic IPs — it only creates the EC2 instance and optionally a new key pair.
- `provision-output.yaml` is auto-generated and auto-loaded by `openg2p-add-node.sh` for connection details (`ssh_host`, `ssh_user`, `ssh_key`, `node_ip`, `node_name`); operators still must supply `server_url`, `rke2_token`, and `rke2_version` from a control plane.
- The `--dry-run` flag resolves all AWS resources (VPC, SG, AMI, etc.) and prints the planned launch without calling `RunInstances` or writing any files.
- The `--force` flag only terminates instances tagged `ManagedBy=openg2p-aws-add-node` (or listed in `provision-output.yaml`), preventing accidental deletion of other cluster nodes.
- Recommended decommission order: remove from Kubernetes cluster first, then clean up RKE2 on the node, then destroy the EC2 instance — to avoid orphaned cluster state.
- The security group must allow all intra-VPC traffic for RKE2 ports (9345, 6443, 10250, etc.); the provisioner does not create or modify SG rules.
- Interactive selections (VPC, AZ, subnet, SG, key pair, instance type, disk size) are written back to `aws-config.yaml` so subsequent runs are stable without re-prompting.

## Terminology introduced

- **`provision-output.yaml`** — auto-generated file written by `openg2p-aws-provision.sh` containing instance connection details consumed by `openg2p-add-node.sh`.
- **`ManagedBy=openg2p-aws-add-node`** — EC2 tag applied to instances created by this provisioner, used to scope `--force` and destroy operations.
- **`ManagedBy=openg2p-aws-provision`** — tag on existing cluster instances; instances with this tag are never touched by the add-node provisioner.
- **`--non-interactive`** — CLI flag for CI/automation use that disables all prompts and fails if any required value is missing.
- **`--force`** — CLI flag to terminate a previous failed add-node instance and launch a fresh one.

## Cross-references

- Add Node cluster join guide (the primary downstream consumer of `provision-output.yaml`)
- `openg2p-add-node.sh` — the script that reads `provision-output.yaml` and joins the new node to the RKE2 cluster
- `openg2p-aws-destroy.sh` — companion destroy script in the same [`automation/add-node/aws/`](https://github.com/OpenG2P/openg2p-deployment/tree/main/automation/add-node/aws) directory
- `openg2p-remove-node.sh` — referenced for removing a node from Kubernetes before destroying the EC2 instance
- Prerequisites & Procurement page — defines Compute node minimums that the default instance sizing is meant to match
- RKE2 — the Kubernetes distribution whose ports (9345, 6443, 10250) must be open intra-VPC

## Notes for synthesis

- The page is tightly scoped to AWS provisioning; the actual cluster join process is documented separately in `README.md` (Add Node guide) and is not reproduced here.
- The `--dry-run` behaviour is notably thorough — it still calls AWS Describe APIs to resolve AMI/SG/VPC, making it a useful pre-flight check even in automation pipelines.
- No mention of IAM role-based instance profiles or instance metadata service configuration; operators relying on IMDSv2 may need additional steps not documented here.
- The page does not describe what happens if the SSH wait times out during provision (default 600 s) — only that `--skip-ssh-wait` bypasses it. Failure handling in that scenario is unspecified.
