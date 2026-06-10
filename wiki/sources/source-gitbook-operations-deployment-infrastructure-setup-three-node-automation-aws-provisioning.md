---
title: AWS Provisioning (Optional) — Three-Node Infrastructure
type: source
slug: >-
  source-gitbook-operations-deployment-infrastructure-setup-three-node-automation-aws-provisioning
sources:
  - >-
    gitbook/operations/deployment/infrastructure-setup/three-node-automation/aws-provisioning.md
related: []
tags:
  - deployment
  - aws
  - infrastructure
  - provisioning
  - three-node
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 716fc6a6020ba1677bbd6e26244124556ac2e31bf14783eedbb66ca3c520412b
source_urls:
  - >-
    https://docs.openg2p.org/latest/operations/deployment/infrastructure-setup/three-node-automation/aws-provisioning
---
## Origin

GitBook page at `gitbook/operations/deployment/infrastructure-setup/three-node-automation/aws-provisioning.md`, documenting the optional AWS provisioning step for OpenG2P's three-node production deployment.

## Summary

The AWS provisioning step is an optional, pre-infrastructure script (`automation/production/aws/openg2p-aws-provision.sh`) that creates three EC2 instances (Reverse Proxy, Compute/K8s, Storage), three security groups, and one Elastic IP for the RP, then writes `provision-output.yaml` for the orchestrator to consume. It sits at step 2 in the five-step production deployment flow (Procurement → Provisioning → Infrastructure → Environment → Modules) and is skippable if the operator already has VMs from another cloud or on-premises. All created resources are tagged with a configurable `Project=` value that the companion destroy script uses to locate and remove them cleanly. The provisioner supports interactive VPC/subnet/key selection by default and a `--non-interactive` flag for CI pipelines.

## Key claims

- The AWS provisioning step is **optional**: operators who already have VMs (any cloud, on-prem, manual EC2) skip it entirely and go straight to the infrastructure automation.
- Three EC2 instances are created by default: `t3a.medium` (RP / Reverse Proxy, 4 GB RAM, 64 GB gp3), `m5a.4xlarge` (Compute/K8s, 64 GB RAM, 128 GB gp3), `t3a.2xlarge` (Storage, 32 GB RAM, 256 GB gp3).
- Only the RP node receives an Elastic IP; Compute and Storage use AWS dynamic public IPs. The EIP is required because it is the stable Wireguard `Endpoint` IP written into every peer config — a dynamic IP would change on instance stop/start and break all distributed peer configs.
- The provisioner **hard-fails** at step 2 (before any instances are launched) if the EIP quota is exhausted (`AddressLimitExceeded`), leaving no partial state to clean up.
- The script allocates one EIP per run; the default AWS per-region EIP quota is 5.
- All resources are tagged `Project=<project>` so the destroy script (`openg2p-aws-destroy.sh`) can find and remove them; a final sweep lists anything still tagged to surface leaks.
- The destroy script only deletes the SSH key pair if the provisioner created it (tagged `ManagedBy=openg2p-aws-provision`); pre-existing imported keys are preserved.
- After provisioning, `provision-output.yaml` is written as a sibling to `prod-config.yaml`; the orchestrator auto-detects and loads it as an overlay, so the operator's `prod-config.yaml` never needs IPs or SSH paths.
- When reusing existing security groups, the script adds missing ingress rules but **never removes** existing rules.
- Interactive VPC/subnet/key-mode selection is the default; selections are written back to `aws-config.yaml` so subsequent runs are non-interactive.
- The orchestrator's laptop-side state under `automation/production/.state/` is not cleared by teardown — operators must run `--reset-laptop` before re-provisioning into the same config directory.
- Approximate on-demand cost in us-east-1 running 24/7 is ~$785/month; stopping instances drops EC2 charges to near-zero while EBS costs continue.

## Terminology introduced

- **RP (Reverse Proxy)** — the first of the three nodes; receives the Elastic IP; hosts the Wireguard endpoint.
- **`provision-output.yaml`** — auto-generated file written by `openg2p-aws-provision.sh` containing all IPs, SSH host/user/key paths, private subnet, and Wireguard endpoint; consumed by the orchestrator as an overlay.
- **`aws-config.yaml`** — operator-edited configuration for the provisioner (region, project name, VPC/subnet, instance types, disk sizes, SG names).
- **`openg2p-aws-provision.sh`** — the provisioning script in `automation/production/aws/`.
- **`openg2p-aws-destroy.sh`** — the teardown script that removes all `Project=<project>`-tagged resources.
- **`--non-interactive`** — flag to suppress all interactive prompts; requires all config values pre-filled; used in CI.
- **`--reset-laptop`** — orchestrator flag to clear laptop-side state before re-provisioning into a previously-used config directory.

## Cross-references

- Three-node infrastructure automation (the `README.md` step 1 referenced as "Step 1 of the infrastructure automation")
- OpenG2P prerequisites / procurement page (`operations/deployment/prerequisites-procurement.md`)
- Environment setup multi-node page (`operations/deployment/environment-setup-multi-node.md`)
- Provisioning overview page (`operations/deployment/infrastructure-setup/provisioning.md`)
- Wireguard (referenced as the VPN technology whose peer configs embed the RP's public IP)

## Notes for synthesis

- The page is purely operational/procedural and does not describe any OpenG2P application logic; entity or concept pages should reference it only as a deployment prerequisite.
- Instance sizing and approximate costs are point-in-time values (us-east-1, on-demand); they will drift as AWS pricing changes.
- The source does not specify which Ubuntu AMI version is used; AMI selection appears to happen interactively or via `aws-config.yaml` fields not fully documented here.
- The IAM permission list is authoritative as stated but could diverge from the actual script — synthesis passes that build entity pages for the deployment automation should verify against the script itself.
