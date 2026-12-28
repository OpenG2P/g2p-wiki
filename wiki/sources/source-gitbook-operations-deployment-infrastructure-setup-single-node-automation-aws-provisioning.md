---
title: AWS Provisioning for Single-Node Sandbox
type: source
slug: >-
  source-gitbook-operations-deployment-infrastructure-setup-single-node-automation-aws-provisioning
sources:
  - >-
    gitbook/operations/deployment/infrastructure-setup/single-node-automation/aws-provisioning.md
related: []
tags:
  - aws
  - provisioning
  - single-node
  - infrastructure
  - ec2
  - deployment
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: high
source_hash: 34426cff489d477477df1b23c08078d8bb2f460b62b05835babf6f70844eecde
source_urls:
  - >-
    https://docs.openg2p.org/operations/deployment/single-node-automation/aws-provisioning
---
## Origin

GitBook documentation page at `gitbook/operations/deployment/infrastructure-setup/single-node-automation/aws-provisioning.md`, part of the OpenG2P operations deployment section covering the optional AWS provisioning step for single-node sandboxes.

## Summary

This page documents the optional AWS provisioning script (`automation/single-node/aws/openg2p-aws-provision.sh`) that creates a single Ubuntu 24.04 EC2 instance (`m5a.4xlarge` by default, 16 vCPU, 64 GB RAM, 128 GB gp3 disk) along with a key pair, security group, and Elastic IP, then writes `provision-output.yaml` consumed by the main single-node install orchestrator. The provisioner is intended for users who do not already have a VM; those with existing VMs (other clouds, on-prem, manual EC2) skip this step entirely. All created resources are tagged `ManagedBy=openg2p-aws-single-node` for clean teardown, and a matching `openg2p-aws-destroy.sh` script removes all provisioner-owned resources in a defined deletion order.

## Key claims

- The provisioner is an **optional** pre-step; the single-node install workflow works with any VM, not just one created by this script.
- Default instance type is `m5a.4xlarge` (16 vCPU, 64 GB RAM, 128 GB gp3); smaller instances will fail the infra script's prerequisite check.
- An Elastic IP is allocated preferentially for Wireguard `Endpoint` stability; if EIP quota is exhausted the provisioner soft-falls back to the instance's ephemeral public IP and continues with a warning.
- `provision-output.yaml` is written next to `single-node-config.yaml` and auto-detected by `openg2p-single-node.sh` as an overlay — AWS-derived keys win on conflict but hand-edited preferences (`cluster_name`, `local_domain`, etc.) in `single-node-config.yaml` are never overwritten.
- The minimum IAM requirement is a specific set of `ec2:*` actions plus `sts:GetCallerIdentity` and `tag:GetResources`; `AmazonEC2FullAccess` plus those two extras also works.
- Security group rules are only ever added, never removed — reusing an existing SG is safe and supported via `sg_name`.
- When `vpc_id`, `subnet_id`, or `key_mode` are blank, the script presents an interactive numbered menu; `--non-interactive` mode requires all values pre-filled.
- The destroy script confirms intent by prompting the user to type the project name back, then deletes resources in a defined order: instance → EIP → security group → key pair → stray volumes/snapshots/ENIs → `provision-output.yaml`.
- Rough on-demand cost in us-east-1 is ~$512/month running 24/7; stopping the instance eliminates EC2 charges while EBS and EIP (if attached) incur minimal ongoing cost.
- The EIP survives instance stop/start, preserving the Wireguard endpoint; stopping the instance and keeping the EIP attached is the recommended cost-saving posture.

## Terminology introduced

- **`provision-output.yaml`** — machine-generated YAML file written by `openg2p-aws-provision.sh` containing `node_ip`, `node_name`, `wireguard.endpoint`, `public_ip`, `private_ip`, `ssh_host`, `ssh_user`, and `ssh_key`; consumed as an overlay by the single-node orchestrator.
- **`admin_cidr`** — config key controlling which CIDR is allowed SSH/ICMP access; defaults to `0.0.0.0/0` when blank.
- **`public_web`** — boolean config key; when `false` (default), ports 80/443 are only open to the VPC CIDR; when `true`, open to `0.0.0.0/0`.
- **`ManagedBy=openg2p-aws-single-node`** — AWS resource tag used to scope teardown to provisioner-created resources only.
- **`--probe`** — flag for `openg2p-single-node.sh` that runs only the SSH connectivity check without proceeding to install.

## Cross-references

- Single-Node sandbox install page (the parent page, covering `openg2p-single-node.sh`, `openg2p-environment.sh`, and their uninstall counterparts)
- OpenG2P single-node resource requirements (referenced for minimum sizing)
- Wireguard (used for VPN mesh between nodes; EIP stability directly affects peer configs)
- RKE2 (Kubernetes distribution implied by the single-node infra stack)

## Notes for synthesis

- This page covers only the AWS provisioning sub-step; the broader single-node install workflow lives in the parent directory page. Any entity page for the single-node deployment automation should treat this as a subordinate component.
- The Elastic IP fallback behaviour (soft-warning, not hard-failure) is a deliberate UX decision worth capturing in a deployment entity or playbook — it means a sandbox can be created without raising quotas, but Wireguard endpoint stability is sacrificed.
- Cost figures are rough estimates for us-east-1 on-demand pricing; they may become stale and should not be treated as authoritative in a synthesis page without a date qualifier.
- The source does not describe the internals of `roles/infra/run.sh` or `openg2p-environment.sh`; those are referenced but not documented here.
