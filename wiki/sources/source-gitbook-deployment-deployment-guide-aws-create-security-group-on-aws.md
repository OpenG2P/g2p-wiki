---
title: Create Security Group on AWS
type: source
slug: source-gitbook-deployment-deployment-guide-aws-create-security-group-on-aws
sources:
  - gitbook/deployment/deployment-guide/aws/create-security-group-on-aws.md
related:
  - entity-openg2p-deployment
tags:
  - aws
  - deployment
  - security
  - networking
  - ec2
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 55d63d428a45713572499d0c2ae8b33c97b3cec27f45ddb0712d530f1e896075
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/deployment-guide/aws/create-security-group-on-aws
---
## Origin

GitBook page at `gitbook/deployment/deployment-guide/aws/create-security-group-on-aws.md`, part of the OpenG2P AWS deployment guide series.

## Summary

This source describes how to create an AWS Security Group for OpenG2P EC2 instances. It explains that a security group functions as a virtual firewall controlling inbound and outbound traffic, and that it is stateful (responses to allowed inbound requests are automatically permitted). The procedure covers navigating to the EC2 dashboard, naming and associating the group with a VPC, and configuring firewall rules per the OpenG2P cluster setup firewall specification.

## Key claims

- Security groups act as virtual firewalls for EC2 instances, controlling incoming and outgoing traffic.
- Security groups are stateful: if an inbound request is allowed, the response is automatically permitted without a matching outbound rule.
- Multiple security groups can be assigned to a single EC2 instance at launch time.
- Inbound and outbound rules must be configured according to the OpenG2P cluster firewall specification (referenced externally at the OpenG2P documentation site under deployment/base-infrastructure/openg2p-cluster/cluster-setup/firewall).
- The creation flow is: EC2 dashboard → Networks & Security → Security Groups → Create Security Group → set Name, Description, VPC → configure rules → create.

## Terminology introduced

- **Security Group** — AWS construct acting as a stateful virtual firewall for EC2 instances, controlling inbound and outbound traffic rules.
- **Inbound/Outbound rules** — per-security-group rule sets specifying allowed traffic directions and ports.

## Cross-references

- OpenG2P cluster setup firewall rules (referenced in the OpenG2P documentation under base-infrastructure/openg2p-cluster/cluster-setup/firewall)
- AWS EC2 deployment guide (sibling pages in the same AWS deployment guide section)

## Notes for synthesis

The source references firewall rules hosted externally at `docs.openg2p.org` (a specific change preview URL). The actual rule set is not reproduced here; synthesis passes touching cluster networking should check the firewall page directly. This page is procedural/operational and carries no OpenG2P-specific architectural decisions beyond pointing at the cluster firewall spec.
