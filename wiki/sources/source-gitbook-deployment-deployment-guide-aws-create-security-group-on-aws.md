---
title: Create Security Group on AWS
type: source
slug: source-gitbook-deployment-deployment-guide-aws-create-security-group-on-aws
sources:
  - gitbook/deployment/deployment-guide/aws/create-security-group-on-aws.md
related: []
tags:
  - aws
  - deployment
  - security
  - networking
  - ec2
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: 55d63d428a45713572499d0c2ae8b33c97b3cec27f45ddb0712d530f1e896075
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/deployment-guide/aws/create-security-group-on-aws
---
## Origin

This source is a GitBook page at `gitbook/deployment/deployment-guide/aws/create-security-group-on-aws.md`, part of the OpenG2P deployment guide for AWS.

## Summary

This page provides a step-by-step procedure for creating an AWS EC2 Security Group as part of OpenG2P cluster setup. It explains that a security group acts as a stateful virtual firewall controlling inbound and outbound traffic for EC2 instances. The procedure covers navigating to the EC2 dashboard, creating a named security group within a VPC, and configuring inbound and outbound rules according to the firewall rules specified in the OpenG2P cluster setup documentation.

## Key claims

- A security group is a stateful virtual firewall for EC2 instances; allowed inbound traffic automatically permits the corresponding outbound response.
- Security groups are created under the EC2 dashboard in the Networks & Security section.
- Each security group requires a Name, Description, and VPC association at creation time.
- Inbound and outbound rules must be set according to firewall rules referenced in the OpenG2P cluster setup documentation (external link to docs.openg2p.org).
- Settings should be rechecked before finalising creation.

## Terminology introduced

- **Security Group** — an AWS construct acting as a stateful virtual firewall for EC2 instances, controlling inbound and outbound traffic.
- **VPC** — Virtual Private Cloud; the network context in which a security group is created.
- **Inbound/Outbound rules** — firewall rule sets within a security group controlling allowed traffic directions.

## Cross-references

- OpenG2P cluster setup firewall rules (referenced via external docs.openg2p.org link)
- AWS EC2 dashboard
- OpenG2P base infrastructure / cluster setup

## Notes for synthesis

The firewall rules referenced in step 4 point to an external URL (`docs.openg2p.org`) rather than a raw source file, so the specific port/protocol rules are not captured in this document. The synthesis pass should cross-reference the cluster setup firewall page if ingested separately.
