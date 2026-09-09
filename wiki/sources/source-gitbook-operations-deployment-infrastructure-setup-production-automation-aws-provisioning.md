---
title: AWS Provisioning for Production Infrastructure
type: source
slug: >-
  source-gitbook-operations-deployment-infrastructure-setup-production-automation-aws-provisioning
sources:
  - >-
    gitbook/operations/deployment/infrastructure-setup/production-automation/aws-provisioning.md
related: []
tags:
  - aws
  - provisioning
  - infrastructure
  - production
  - ec2
  - wireguard
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: df8ee9e8dd6e8d3dcb05efd857eda4c6067db7b86bbec8ddbe3728e646d99cbc
source_urls:
  - >-
    https://docs.openg2p.org/latest/operations/deployment/infrastructure-setup/production-automation/aws-provisioning
---
## Origin

GitBook page at `gitbook/operations/deployment/infrastructure-setup/production-automation/aws-provisioning.md`, part of the OpenG2P production deployment automation documentation.

## Summary

This source documents the optional AWS provisioning step (`automation/production/aws/`) that creates EC2 instances, security groups, and an Elastic IP for a production OpenG2P deployment. It sits at step 2 of a five-step production deployment flow (Procurement → Provisioning → Infrastructure → Environment → Modules). The provisioner creates four node roles — Reverse Proxy (RP), Compute/K8s, Storage, and optionally a Backup node — tagged uniformly for later teardown. After provisioning, it writes `provision-output.yaml` containing IPs and SSH paths that the infrastructure orchestrator (`openg2p-prod.sh`) consumes automatically. The source also covers IAM permissions, EIP quota behaviour, security-group reuse, teardown, rough cost estimates, and common troubleshooting scenarios.

## Key claims

- The AWS provisioning step is **optional** — operators with existing VMs (other clouds, on-prem, or manually created EC2 instances) skip it and go directly to the infrastructure automation step.
- Four EC2 instance roles are created: Reverse Proxy (`t3a.medium`, 4 GB RAM, 64 GB gp3), Compute/K8s (`m5a.4xlarge`, 64 GB RAM, 128 GB gp3), Storage (`t3a.2xlarge`, 32 GB RAM, 256 GB gp3), and an optional Backup node.
- Only the Reverse Proxy node receives an Elastic IP; the reason is that the RP's public IP is baked into every Wireguard peer config as the `Endpoint`, so it must survive instance stop/start.
- The provisioner hard-fails at step 2 (before any instances are launched) if the EIP quota is exhausted (`AddressLimitExceeded`), leaving no partial cleanup required.
- All resources are tagged `Project=<project>`, and the destroy script (`openg2p-aws-destroy.sh`) removes everything with that tag — including stray EBS volumes, snapshots, and ENIs — then lists any remaining tagged resources for operator review.
- `provision-output.yaml` is auto-generated and loaded as an overlay by the orchestrator; operators never need to manually copy IPs into `prod-config.yaml`.
- The destroy script does **not** clear the orchestrator's laptop-side state under `.state/`; operators must run `--reset-laptop` before re-provisioning into the same config directory.
- `admin_cidr` defaults to `0.0.0.0/0` (open SSH from any IP) when left blank; it previously attempted to auto-detect the laptop's current `/32` but that behaviour was removed because it broke login on network changes.
- Rough cost for all three nodes running 24/7 in us-east-1 is approximately $785/month on-demand.
- For CI/automation, `--non-interactive` mode requires all values pre-filled; interactive mode presents numbered menus and writes selections back to `aws-config.yaml` for future non-interactive runs.

## Terminology introduced

- **Reverse Proxy (RP)** — the public-facing EC2 node that terminates Wireguard and acts as the network ingress point for the cluster.
- **Elastic IP (EIP)** — AWS static public IP allocated to the RP to keep the Wireguard endpoint address stable across instance stop/start cycles.
- **`provision-output.yaml`** — auto-generated file written by the AWS provisioner containing node IPs and SSH paths; consumed by the infrastructure orchestrator as an overlay.
- **`admin_cidr`** — the CIDR block from which SSH (TCP/22) and ICMP are allowed into all nodes' security groups.
- **Backup node** — an optional fourth EC2 instance enabled via `backup_node.enabled: true` in the config.
- **`openg2p-aws-provision.sh`** — the provisioning script residing at `automation/production/aws/`.
- **`openg2p-aws-destroy.sh`** — the teardown script that removes all project-tagged AWS resources.
- **`--reset-laptop`** — orchestrator flag that clears laptop-side state markers before a fresh install run.

## Cross-references

- OpenG2P production infrastructure automation (`openg2p-prod.sh` orchestrator)
- Wireguard (used for private overlay networking between nodes)
- Prerequisites / Procurement step (step 1 in the production deployment flow)
- Infrastructure setup automation (step 3, the immediate consumer of `provision-output.yaml`)
- Environment setup multi-node guide (steps 4–5)
- AWS EC2 service (instances, security groups, EIPs, EBS volumes, key pairs)

## Notes for synthesis

- The source explicitly positions this as one optional sub-path of a broader provisioning step; a `source-gitbook-operations-deployment-infrastructure-setup-production-automation` page (if it exists) is the natural parent.
- The `admin_cidr` default-behaviour change (from auto-detect `/32` to `0.0.0.0/0`) is a deliberate UX decision worth capturing in any entity or concept page covering the provisioner, since operators accustomed to the old behaviour may be confused.
- Cost figures are for us-east-1 on-demand and will drift; treat as order-of-magnitude, not authoritative pricing.
- The note about `.state/` not being cleared on teardown is an operationally important gotcha that should surface in any playbook covering production re-provisioning cycles.
