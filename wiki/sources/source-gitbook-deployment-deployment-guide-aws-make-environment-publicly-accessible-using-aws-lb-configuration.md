---
title: Make Environment Publicly Accessible using AWS LB Configuration
type: source
slug: >-
  source-gitbook-deployment-deployment-guide-aws-make-environment-publicly-accessible-using-aws-lb-configuration
sources:
  - >-
    gitbook/deployment/deployment-guide/aws/make-environment-publicly-accessible-using-aws-lb-configuration.md
related: []
tags:
  - aws
  - deployment
  - networking
  - load-balancer
  - nlb
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: ea4cfb45fe4ccd98c0536a215f1a01170f9d3de697a340de395fa1b7ed91e17c
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/deployment-guide/aws/make-environment-publicly-accessible-using-aws-lb-configuration
---
## Origin

GitBook page at `gitbook/deployment/deployment-guide/aws/make-environment-publicly-accessible-using-aws-lb-configuration.md`, part of the AWS deployment guide series.

## Summary

This guide provides step-by-step instructions for exposing an OpenG2P environment publicly via an AWS Network Load Balancer (NLB) without requiring WireGuard VPN access. By default, environments are privately accessible through WireGuard; this procedure sets up an external NLB with two TCP listeners (port 443 for TLS and port 80 for HTTP-to-HTTPS redirect), backed by two IP-address-based Target Groups. A health check endpoint (`/healthz/ready` on port 30521) is used for both target groups. The procedure concludes with a DNS mapping in AWS Route53 to point the environment's public domain to the new NLB. PostgreSQL does not get its own target group; instead it is handled via a Route53 CNAME pointing to the internal NLB DNS name.

## Key claims

- All OpenG2P environments default to private access via WireGuard; this procedure is the alternative path for public exposure.
- Two Target Groups are required: `openg2p-<envname>-external-http` (TCP:30080) and `openg2p-<envname>-ext-httpsredirect` (TCP:30081), both using IP-address target type.
- Health checks for both target groups use `HTTP /healthz/ready` on port 30521.
- The external NLB is a Network Load Balancer (not ALB) named `openg2p-<envname>-external`.
- NLB listeners are `TLS:443` (forwarding to the http target group) and `TCP:80` (forwarding to the httpsredirect target group).
- TLS termination uses an ACM certificate scoped to the environment's domain name.
- PostgreSQL connectivity is handled by a Route53 record (name: `internal.<sandbox-name>`) pointing to the internal NLB DNS — no dedicated target group is created for it.
- After NLB creation, a Route53 mapping is required to make the environment reachable by domain name.

## Terminology introduced

- **WireGuard configuration** — the default private-access method for OpenG2P environments; this guide provides the alternative.
- **external-http target group** — the AWS Target Group routing live HTTPS traffic to NodePort 30080.
- **external-httpsredirect target group** — the AWS Target Group routing plain-HTTP traffic to NodePort 30081 (intended for redirect to HTTPS).
- **`/healthz/ready`** — the health check path used on port 30521 for target group liveness checks.
- **`internal.<sandbox-name>`** — the Route53 record naming convention for mapping PostgreSQL access to the internal NLB DNS.

## Cross-references

- AWS EC2 Target Groups and Network Load Balancers (AWS services, not OpenG2P entities)
- AWS Route53 (DNS mapping for both public domain and internal PostgreSQL record)
- AWS ACM (certificate management for TLS listener)
- Security Group creation guide (`create-security-group-on-aws.md`, linked in source)
- ACM certificate creation guide (`create-acm-certificate-on-aws.md`, linked in source)

## Notes for synthesis

- The guide is procedural and AWS-specific; it does not describe the Kubernetes-side configuration (why NodePorts 30080/30081/30521 are used, or what Kubernetes services expose them).
- The choice of NLB over ALB is implicit — no rationale is given; worth noting if an entity page covers deployment topology.
- The PostgreSQL handling (Route53 CNAME to internal NLB instead of a target group) is non-obvious and worth capturing in any deployment entity page.
- Naming conventions are described as variable per environment; the `openg2p-<envname>-*` pattern is a convention, not a hard requirement.
