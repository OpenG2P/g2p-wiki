---
title: AWS Provisioning (Production Automation)
type: source
slug: >-
  source-gitbook-operations-deployment-infrastructure-setup-production-automation-aws-provisioning
sources:
  - >-
    gitbook/operations/deployment/infrastructure-setup/production-automation/aws-provisioning.md
related: []
tags:
  - deployment
  - aws
  - infrastructure
  - provisioning
  - production
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 8ac6aedfabfe0a64e4b8113bf87973684fe96d19758c9dfcaf5803601b6adb70
source_urls:
  - >-
    https://docs.openg2p.org/latest/operations/deployment/infrastructure-setup/production-automation/aws-provisioning
---
## Origin

GitBook page at `gitbook/operations/deployment/infrastructure-setup/production-automation/aws-provisioning.md`, part of the OpenG2P production deployment documentation under Operations → Deployment → Infrastructure Setup → Production Automation.

## Summary

The AWS provisioning script (`automation/production/aws/openg2p-aws-provision.sh`) is an optional, separate step in the production deployment flow that creates four EC2 instances — Reverse Proxy (t3a.medium), Compute/K8s node (m5a.4xlarge), Storage (t3a.2xlarge), and an optional Backup node — along with security groups, a key pair, and one Elastic IP for the Reverse Proxy. After successful provisioning, the script writes `provision-output.yaml` (node IPs, SSH details, Wireguard endpoint) which the infrastructure orchestrator (`openg2p-prod.sh`) auto-detects and merges as an overlay, so the user-edited `prod-config.yaml` never needs IP addresses. The Elastic IP is allocated specifically for Wireguard endpoint stability: a dynamic IP would break all distributed peer configs after any instance stop/start. All created resources are tagged `Project=<project>`, and the companion destroy script (`openg2p-aws-destroy.sh`) removes everything with that tag and releases the EIP. The provisioner supports interactive VPC/subnet/key selection when config fields are left blank, with selections written back to `aws-config.yaml` for subsequent non-interactive runs.

## Key claims

- AWS provisioning is **optional** — teams with existing VMs (other clouds, on-prem, manual EC2) skip this page and go straight to the infrastructure automation step.
- The script is located at `automation/production/aws/` and the main script is `openg2p-aws-provision.sh`.
- Three always-created instances: Reverse Proxy (`t3a.medium`, 64 GB gp3), Compute (`m5a.4xlarge`, 128 GB gp3), Storage (`t3a.2xlarge`, 256 GB gp3). A fourth Backup node is created when `backup_node.enabled: true`.
- Exactly **one Elastic IP** is allocated, associated to the Reverse Proxy; Compute and Storage use dynamic public IPs (used only for admin SSH from a laptop).
- EIP allocation fails hard (`AddressLimitExceeded`) if the account is at the AWS default 5-EIP-per-region quota; no instances are launched at that point, so there is nothing to clean up.
- The provisioner hard-fails rather than partially completes on EIP quota exhaustion.
- `provision-output.yaml` is auto-generated adjacent to `prod-config.yaml` and auto-detected by the orchestrator as an overlay; re-running provisioning regenerates it cleanly (single `.prev` archive, no timestamped churn).
- Security groups can be **reused** (pointed to by name in `aws-config.yaml`); the script verifies required ingress rules, adds any missing, and never removes existing rules.
- `admin_cidr` defaults to `0.0.0.0/0` when left blank (not the laptop's `/32`); the documentation recommends tightening to a known CIDR once Wireguard/VPN admin access is in place for stable production.
- The destroy script removes only resources tagged `Project=<project>` and explicitly handles stray EBS volumes (in `available`/`creating`/`error` state), stray snapshots, and stray ENIs tagged with the project.
- The destroy script does **not** clear orchestrator laptop-side state under `automation/production/.state/`; a `--reset-laptop` flag must be run separately before re-provisioning into the same config directory.
- Key pairs are only deleted by the destroy script if they were created by the provisioner (tagged `Project=<project>` and `ManagedBy=openg2p-aws-provision`); pre-existing user-imported keys are preserved.
- Rough on-demand cost: ~$785/month (us-east-1) running 24/7; stopping instances reduces EC2 charges to near-zero while EBS and the attached EIP remain.
- For multiple environments on the same AWS account, use a different `project:` value per environment; resources are isolated by tag.
- `jq` is explicitly **not** required (dependency deliberately avoided).

## Terminology introduced

- **provision-output.yaml** — auto-generated file written by the AWS provisioner containing node IPs, SSH paths, Wireguard endpoint, and private subnet CIDR; consumed as an overlay by the infrastructure orchestrator.
- **prod-config.yaml** — the user-edited orchestrator configuration file; intentionally does not need IP addresses when `provision-output.yaml` is present.
- **Reverse Proxy (RP)** — the publicly-reachable EC2 instance acting as the Wireguard endpoint and network gateway for the production cluster.
- **Compute node** — the K8s worker EC2 instance running OpenG2P workloads.
- **Storage node** — the dedicated EC2 instance for persistent data storage.
- **Backup node** — optional fourth EC2 instance, enabled via `backup_node.enabled: true`.
- **`admin_cidr`** — config field governing which source IP range is permitted SSH/ping access to all nodes; defaults to `0.0.0.0/0` when blank.
- **`--reset-laptop`** — orchestrator flag to clear laptop-side install state under `.state/` after teardown.
- **`--non-interactive`** — provisioner flag for CI/automation, requires all config values pre-filled.

## Cross-references

- Infrastructure automation orchestrator (`openg2p-prod.sh`) — consumes `provision-output.yaml` as an overlay.
- Provisioning overview page (parent: `provisioning.md`).
- Prerequisites / procurement page (`prerequisites-procurement.md`).
- Environment setup (multi-node) — the step following infrastructure automation.
- Wireguard — referenced as the VPN technology whose peer configs depend on the Reverse Proxy's stable EIP.
- AWS IAM — the provisioner requires a specific set of EC2 permissions (or `AmazonEC2FullAccess` + `sts:GetCallerIdentity` + `tag:GetResources`).

## Notes for synthesis

- The step numbering in the production deployment flow (1. Procurement → 2. Provisioning → 3. Infrastructure → 4. Environment → 5. Modules) is valuable context for any playbook page covering production deployment.
- The `admin_cidr` behavior change (no longer auto-detecting the laptop's `/32`) is worth flagging as a breaking change for operators who relied on old behavior — the source notes this explicitly.
- The `--reset-laptop` requirement after teardown before re-provisioning is a non-obvious operational gotcha not visible from the orchestrator's own documentation; synthesis passes covering production ops should surface it.
- Instance type defaults (`t3a.medium`, `m5a.4xlarge`, `t3a.2xlarge`) are configurable but represent the OpenG2P minimum resource footprint — relevant for sizing/capacity concept pages.
- Cost estimate ($785/month, us-east-1, on-demand) is a point-in-time figure and will drift; treat as indicative, not canonical.
