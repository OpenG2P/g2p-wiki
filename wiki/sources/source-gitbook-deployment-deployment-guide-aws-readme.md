---
title: 'Deployment Guide: AWS README'
type: source
slug: source-gitbook-deployment-deployment-guide-aws-readme
sources:
  - gitbook/deployment/deployment-guide/aws/README.md
related:
  - entity-openg2p-deployment
tags:
  - deployment
  - aws
  - infrastructure
  - networking
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 2882e9b8fd54623c2fe09f1a87126a46aaa76dfc4042fcfce1e5f388680d7a91
source_urls:
  - https://docs.openg2p.org/operations/deployment/deployment-guide/aws
---
## Origin

GitBook page at `gitbook/deployment/deployment-guide/aws/README.md`, part of the OpenG2P deployment guide section covering AWS-specific tasks.

## Summary

This page is an index for manual and reference AWS deployment tasks. It explicitly notes that for standard production deployment on AWS, the correct starting point is the automated Stage 2 — Provisioning flow using `openg2p-aws-provision.sh`, which creates production VMs (Reverse Proxy, Compute, Storage, optional Backup node), networking, and a stable Elastic IP. The pages linked from this section cover older, manual approaches — specifically the AWS Load Balancer exposure pattern and individual AWS console tasks — and are not part of the supported automated flow.

## Key claims

- Standard production AWS deployments should start with Stage 2 — Provisioning, not the pages in this section.
- The `openg2p-aws-provision.sh` script provisions the Reverse Proxy, Compute, Storage, and (optionally) Backup nodes, plus networking and a stable Elastic IP for the Reverse-Proxy node.
- The AWS section covers manual/reference material for an older AWS-LB exposure pattern and four individual AWS console tasks: ACM certificate creation, security group creation, Route 53 domain mapping, and making the environment publicly accessible via AWS LB configuration.
- These manual pages are described as not part of the supported automated flow.

## Terminology introduced

- **Reverse Proxy node** — a dedicated VM role in the OpenG2P AWS deployment topology.
- **Compute node** — a dedicated VM role for compute workloads in the deployment topology.
- **Storage node** — a dedicated VM role for storage in the deployment topology.
- **Backup node** — an optional VM role enabled via `backup_node.enabled: true` in provisioning config.
- **AWS-LB exposure pattern** — an older approach to making the OpenG2P environment publicly accessible using an AWS Load Balancer, superseded by the automated provisioning flow.

## Cross-references

- Stage 2 — Provisioning (operations/deployment/infrastructure-setup/provisioning)
- ACM Certificate creation on AWS
- Security Group creation on AWS
- Domain mapping on AWS Route 53
- AWS Load Balancer configuration for public access

## Notes for synthesis

The page draws a clear distinction between the supported automated path (`openg2p-aws-provision.sh` / Stage 2 Provisioning) and the manual/legacy AWS console tasks documented here. Any entity or playbook page covering AWS deployment should reflect this hierarchy: automated provisioning is canonical; the AWS subsection pages are supplementary reference material for edge cases or older deployments.
