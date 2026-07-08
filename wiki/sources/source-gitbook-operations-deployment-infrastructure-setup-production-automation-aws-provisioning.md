---
title: AWS Provisioning for Production Infrastructure
type: source
slug: >-
  source-gitbook-operations-deployment-infrastructure-setup-production-automation-aws-provisioning
sources:
  - >-
    gitbook/operations/deployment/infrastructure-setup/production-automation/aws-provisioning.md
related:
  - entity-openg2p-deployment
tags:
  - aws
  - provisioning
  - ec2
  - infrastructure
  - deployment
  - production
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: f3033df06f2f9a633fc457e4936fb35c058719fb7ec123d968c751628257d9cd
source_urls:
  - >-
    https://docs.openg2p.org/latest/operations/deployment/infrastructure-setup/production-automation/aws-provisioning
---
## Origin

GitBook page at `gitbook/operations/deployment/infrastructure-setup/production-automation/aws-provisioning.md`, describing the optional AWS provisioning step in the OpenG2P production deployment flow.

## Summary

The AWS provisioning module (`automation/production/aws/`) is an optional, separate step that creates EC2 instances (Reverse Proxy, Compute, Storage, and optionally a Backup node), security groups, an Elastic IP for the Reverse Proxy, and a key pair, then writes `provision-output.yaml` for the infrastructure orchestrator to consume. It fits into a five-step production deployment flow: Procurement → Provisioning → Infrastructure → Environment → Modules. Users who already have VMs (other clouds, on-prem, or manually created EC2) skip this step entirely. After provisioning completes in approximately 5–8 minutes, the orchestrator reads `provision-output.yaml` as an overlay atop `prod-config.yaml`, so operators never need to manually copy IPs. A matching destroy script tears down all tagged resources in ordered steps and performs a final sweep to surface any leaks.

## Key claims

- Provisioning is optional — skip it if VMs already exist from any source.
- Four node roles are created: Reverse Proxy (`t3a.medium`, 64 GB gp3), Compute/K8s (`m5a.4xlarge`, 128 GB gp3), Storage (`t3a.2xlarge`, 256 GB gp3), and optionally Backup (enabled via `backup_node.enabled: true`).
- One Elastic IP is allocated and attached to the Reverse Proxy; this is required so the Wireguard endpoint IP survives instance stop/start. Compute and Storage use dynamic public IPs (used only for SSH from operator laptops).
- The provisioner hard-fails at EIP allocation (step 2) if the AWS account is at the 5-EIP per-region quota — no instances are launched yet at that point, so no cleanup is needed.
- All resources are tagged `Project=<project>`; the destroy script uses this tag to scope deletions and never touches untagged or differently-tagged resources.
- Security groups are reused if they already exist; missing ingress rules are added but existing rules are never removed.
- When `vpc_id`, `subnet_id`, or `key_mode` are blank, the script presents interactive numbered menus and writes the selection back to `aws-config.yaml` for non-interactive re-runs. Pass `--non-interactive` for CI.
- `provision-output.yaml` is auto-generated next to `prod-config.yaml`; the orchestrator detects and loads it as an overlay, with its keys winning on conflict.
- After teardown, `provision-output.yaml` is deleted but the orchestrator's laptop-side state under `.state/` is not; run `--reset-laptop` before the next install to avoid phases being skipped.
- Key pairs are only deleted on destroy if they were created by the provisioner (tagged `ManagedBy=openg2p-aws-provision`); pre-existing keys are preserved.
- Rough on-demand cost in us-east-1 is ~$785/month running 24/7; stopping instances reduces EC2 charges to near-zero while EBS and EIP (attached) costs continue.
- Multiple environments on the same AWS account are isolated by using distinct `project:` values in `aws-config.yaml`.

## Terminology introduced

- **Reverse Proxy (RP)** — the node that holds the Elastic IP and serves as the Wireguard endpoint for all peers.
- **provision-output.yaml** — auto-generated file containing IPs, SSH paths, and Wireguard endpoint; consumed by the orchestrator as an overlay.
- **`--non-interactive` flag** — CLI option to suppress interactive menus, requiring all values pre-filled in config; intended for CI/automation.
- **`--reset-laptop` flag** — orchestrator option to clear laptop-side phase state under `.state/` before a fresh install.
- **`--keep-key` flag** — destroy-script option to force-retain the key pair even if the provisioner created it.
- **`backup_node.enabled`** — config flag that controls whether a fourth Backup node is provisioned.

## Cross-references

- OpenG2P production infrastructure orchestrator (`openg2p-prod.sh`)
- `prod-config.yaml` — operator-edited configuration file for the orchestrator
- `aws-config.yaml` — operator-edited configuration file for AWS provisioning
- Wireguard (used for the private mesh between nodes)
- OpenG2P prerequisites and procurement page
- OpenG2P environment setup (multi-node) page
- OpenG2P provisioning overview page

## Notes for synthesis

- Public ports 80/443 are explicitly **not** opened by this provisioner — the source notes they are opened later by environment automation, which is a non-obvious split worth surfacing in any entity page covering the RP or network topology.
- The destroy script's warning about VPC peering, NAT gateways, EFS, and other resources tagged with the same project name is operationally important and easy to miss.
- The source is self-contained and unambiguous; no contradictions with other known facts detected.
