---
title: Make Environment Publicly Accessible using AWS LB Configuration
type: source
slug: >-
  source-gitbook-deployment-deployment-guide-aws-make-environment-publicly-accessible-using-aws-lb-configuration
sources:
  - >-
    gitbook/deployment/deployment-guide/aws/make-environment-publicly-accessible-using-aws-lb-configuration.md
related:
  - entity-openg2p-deployment
tags:
  - deployment
  - aws
  - networking
  - load-balancer
  - legacy
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: b84e669d8b70492f04fc8bf89b4e9f52ffe2b6d8fbb57bfedd9aef22e3402cd6
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/deployment-guide/aws/make-environment-publicly-accessible-using-aws-lb-configuration
---
## Origin

GitBook page at `gitbook/deployment/deployment-guide/aws/make-environment-publicly-accessible-using-aws-lb-configuration.md`, part of the OpenG2P deployment guide series for AWS.

## Summary

This document is a legacy/alternative guide for making an OpenG2P environment publicly accessible by configuring AWS Network Load Balancers (NLBs) directly onto cluster NodePorts, bypassing the standard Nginx reverse proxy model. The source explicitly warns that this pattern does not match current OpenG2P production architecture, which routes all traffic through a single Nginx reverse proxy with customer-supplied TLS certificates. The guide covers creating two TCP target groups (one for HTTP on port 30080, one for HTTPS-redirect on port 30081), configuring an external NLB with TLS:443 and TCP:80 listeners, attaching ACM certificates, and mapping the NLB via AWS Route53. PostgreSQL does not get a target group; instead an internal NLB DNS name is mapped directly in Route53.

## Key claims

- This pattern is explicitly marked as a **legacy / alternative** approach that does not match current OpenG2P production architecture.
- The supported production model uses a single Nginx reverse proxy node: citizen-facing services on a public channel, admin/app UIs over WireGuard VPN, all TLS-terminated at Nginx with customer-supplied certs.
- In the legacy pattern, external HTTP traffic is routed to cluster NodePort `30080`; HTTPS-redirect traffic to NodePort `30081`.
- Health checks use `HTTP : /healthz/ready` on port `30521`.
- An external Network Load Balancer named `openg2p-<envname>-external` is created with two listeners: `TLS:443` and `TCP:80`.
- TLS termination at the NLB uses an ACM certificate matched to the environment domain name.
- PostgreSQL connectivity in this pattern is handled by mapping an internal NLB DNS name to a Route53 record (`internal.sandbox-name`) rather than via a dedicated target group.
- The standard (non-legacy) flow is documented in Production Infrastructure Automation and Private Access Channel pages.

## Terminology introduced

- **Target Group** — AWS construct grouping IP-address targets for load balancer routing; named with pattern `openg2p-<envname>-external-http` / `openg2p-<envname>-ext-httpsredirect`.
- **NLB (Network Load Balancer)** — AWS Layer-4 load balancer type used in this pattern.
- **ACM certificate** — AWS Certificate Manager TLS certificate attached to the NLB listener for TLS:443 termination.
- **NodePort** — Kubernetes service exposure mechanism; ports 30080 and 30081 are the cluster entry points in this pattern.
- **`internal.sandbox-name`** — Route53 record naming convention used to resolve the internal NLB DNS for PostgreSQL access.

## Cross-references

- Nginx reverse proxy (standard production architecture)
- WireGuard VPN (private access channel for admin/app UIs)
- AWS Route53 (DNS mapping for both external NLB and internal PostgreSQL record)
- AWS ACM (TLS certificate provider for the NLB)
- Production Infrastructure Automation guide
- Private Access Channel guide
- Create Security Group on AWS guide (linked for prerequisite)
- Create ACM Certificate on AWS guide (linked for prerequisite)

## Notes for synthesis

- The document's own warning header makes the legacy status unambiguous; any entity or concept page covering OpenG2P deployment networking should note this pattern exists but is not the recommended path.
- The standard architecture (Nginx + WireGuard) is only described by reference here; the authoritative detail lives in the Production Automation and Private Access Channel pages.
- Port 30521 appears as the health-check port for both target groups — its role (likely an Istio or ingress health endpoint) is not explained in this source.
