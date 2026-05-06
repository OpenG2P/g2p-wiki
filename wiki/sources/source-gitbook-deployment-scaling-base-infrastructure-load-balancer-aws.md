---
title: AWS Network Load Balancer Setup for OpenG2P Deployment
type: source
slug: source-gitbook-deployment-scaling-base-infrastructure-load-balancer-aws
sources:
  - gitbook/deployment/scaling/base-infrastructure/load-balancer/aws.md
related: []
tags:
  - deployment
  - aws
  - load-balancer
  - networking
  - infrastructure
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: 736d3fa43186b068e4191083ea0b70905a59cec62772c7678fb8f86dc21f83ed
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/scaling/base-infrastructure/load-balancer/aws
---
## Origin

GitBook page at `gitbook/deployment/scaling/base-infrastructure/load-balancer/aws.md`, part of the OpenG2P deployment scaling documentation for base infrastructure.

## Summary

This source provides a step-by-step guide for provisioning an AWS Network Load Balancer (NLB) to front an OpenG2P environment. It defines three Target Groups — one for HTTP traffic, one for HTTPS-redirect, and one for PostgreSQL — each bound to a specific TCP port on EC2 instances within the same VPC. The NLB is then configured with three listeners (TLS:443, TCP:80, TCP:32432-via-postgres group) routing to these Target Groups, uses an ACM certificate for TLS termination, and requires a corresponding AWS Route53 DNS mapping to complete the setup.

## Key claims

- Three AWS Target Groups must be created: `openg2p-<envname>-http` (TCP:30080), `openg2p-<envname>-httpsredirect` (TCP:30081), and `openg2p-<envname>-postgres` (TCP:32432).
- All Target Groups use target type `Instance`, are bound to the environment's VPC, and share the same health check endpoint: `HTTP /healthz/ready` on port 30521.
- The HTTP target group uses **Traffic Port** for the health check port; the httpsredirect and postgres groups use an **Override** port of 30521.
- The Network Load Balancer is named `openg2p-<envname>` and must be placed in the same VPC and Security Group as the registered EC2 instances.
- NLB listener configuration: `TLS:443 → openg2p-<envname>-http`, `TCP:80 → openg2p-<envname>-httpsredirect`; an ACM certificate matching the environment domain name is required for the TLS listener.
- After NLB creation, DNS mapping must be configured in AWS Route53.
- The ARN of each Target Group must be noted after creation for use in subsequent NLB or service configuration steps.

## Terminology introduced

- **Target Group** — AWS construct grouping EC2 instances as routing destinations for a load balancer, identified by protocol, port, and health check settings.
- **NLB (Network Load Balancer)** — AWS Layer 4 load balancer used to route TCP/TLS traffic to OpenG2P instances.
- **ACM certificate** — AWS Certificate Manager TLS certificate used for terminating HTTPS on the NLB's TLS:443 listener.
- **`openg2p-<envname>`** — naming convention for environment-scoped AWS resources; `<envname>` is a placeholder for the deployment environment name.

## Cross-references

- AWS EC2 (for instance registration as NLB targets)
- AWS Route53 (for DNS mapping after NLB creation)
- AWS Certificate Manager / ACM (for TLS certificate on the NLB listener)
- AWS Security Groups (referenced as a prerequisite for NLB configuration)
- OpenG2P Kubernetes cluster nodes (the EC2 instances that expose NodePorts 30080, 30081, 30521, 32432)

## Notes for synthesis

- The guide references a PostgreSQL Target Group (TCP:32432) but the NLB listener configuration section does not explicitly list a listener for that group — only TLS:443 and TCP:80 listeners are defined. This is a gap; synthesis should flag that PostgreSQL external access via NLB may require an additional TCP listener not documented here.
- The health check port 30521 appears to be a Kubernetes NodePort for an ingress readiness probe, but this is not explained in the source; entity pages for the ingress or cluster setup should clarify its origin.
- The source uses `<envname>` as a placeholder throughout but does not define valid values or a naming convention beyond the pattern itself.
