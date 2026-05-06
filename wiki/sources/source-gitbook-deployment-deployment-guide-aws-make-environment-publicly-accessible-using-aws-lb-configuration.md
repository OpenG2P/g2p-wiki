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
  - deployment
  - aws
  - load-balancer
  - networking
  - nlb
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: ea4cfb45fe4ccd98c0536a215f1a01170f9d3de697a340de395fa1b7ed91e17c
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/deployment-guide/aws/make-environment-publicly-accessible-using-aws-lb-configuration
---
## Origin

GitBook page at `gitbook/deployment/deployment-guide/aws/make-environment-publicly-accessible-using-aws-lb-configuration.md`, part of the AWS deployment guide section.

## Summary

This guide describes how to make an OpenG2P environment publicly accessible via an AWS Network Load Balancer (NLB), bypassing the default WireGuard-based private access. It covers creating two TCP Target Groups (for HTTP traffic on port 30080 and HTTPS-redirect traffic on port 30081), then creating an external NLB with TLS (port 443) and TCP (port 80) listeners that route to those groups. Health checks for both target groups use the Nginx ingress readiness endpoint at port 30521. For PostgreSQL, no target group is needed; instead a Route53 record maps to the environment's internal NLB DNS name.

## Key claims

- By default, all OpenG2P environments are accessible only via WireGuard; this guide provides the alternative path for public access.
- Target Group `openg2p-<envname>-external-http` uses protocol/port `TCP:30080` with health check `HTTP:/healthz/ready` on port 30521 (Traffic Port).
- Target Group `openg2p-<envname>-ext-httpsredirect` uses protocol/port `TCP:30081` with health check `HTTP:/healthz/ready` on port 30521 (Override mode).
- Both target groups use IP address target type.
- The external NLB is named `openg2p-<envname>-external` and is a Network Load Balancer type.
- NLB listener `TLS:443` routes to the `external-http` target group; listener `TCP:80` routes to the `ext-httpsredirect` target group.
- An ACM certificate matching the environment domain must be selected on the TLS listener.
- PostgreSQL does not get its own target group; a Route53 CNAME/record named `internal.<sandbox-name>` pointing to the internal NLB DNS name is used instead.
- After creating the NLB, a DNS mapping in AWS Route53 is required.

## Terminology introduced

- **external-http** — Target Group name convention for the primary HTTP traffic path (`TCP:30080`) in an OpenG2P AWS deployment.
- **ext-httpsredirect** — Target Group name convention for the HTTP-to-HTTPS redirect path (`TCP:30081`).
- **internal.sandbox-name** — Route53 record naming convention used to expose the internal NLB DNS name for PostgreSQL access.

## Cross-references

- AWS EC2 Target Groups (AWS service)
- AWS Network Load Balancer / NLB (AWS service)
- AWS Route53 (AWS service)
- AWS ACM certificate — referenced in sibling guide `create-acm-certificate-on-aws.md`
- AWS Security Group — referenced in sibling guide `create-security-group-on-aws.md`
- WireGuard — mentioned as the standard private-access mechanism this guide replaces
- Nginx ingress controller — implied by the `/healthz/ready` health check endpoint on port 30521

## Notes for synthesis

- The guide explicitly notes that naming conventions may vary per environment; the `<envname>` placeholder should be treated as a variable, not a fixed value.
- Port 30521 is used for health checks for both target groups but under different modes ("Traffic Port" vs "Override") — this distinction may matter for synthesis of networking entity pages.
- No mention of internal NLB creation steps; that is assumed to pre-exist.
- The PostgreSQL routing approach (Route53 record rather than a target group) is architecturally noteworthy and differs from the HTTP/HTTPS pattern.
