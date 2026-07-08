---
title: Create ACM Certificate on AWS
type: source
slug: source-gitbook-deployment-deployment-guide-aws-create-acm-certificate-on-aws
sources:
  - gitbook/deployment/deployment-guide/aws/create-acm-certificate-on-aws.md
related:
  - entity-openg2p-deployment
tags:
  - aws
  - tls
  - certificates
  - acm
  - deployment
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 6849bdb04e6b222df22caa881250e1ebae5a296d0b7e9a9596cefc87b1506c6a
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/deployment-guide/aws/create-acm-certificate-on-aws
---
## Origin

GitBook page at `gitbook/deployment/deployment-guide/aws/create-acm-certificate-on-aws.md`, part of the AWS deployment guide section.

## Summary

This page describes how to create an AWS Certificate Manager (ACM) certificate for use with AWS load balancer configurations. It is explicitly scoped to the legacy AWS-LB exposure pattern only — in standard production deployments, TLS terminates at a Reverse-Proxy Nginx using customer-supplied certificates, making ACM unnecessary. The procedure covers requesting a wildcard certificate via the AWS Management Console, selecting a domain validation method (Email, DNS, or AWS-Managed), and deploying the issued certificate to Elastic Load Balancing resources.

## Key claims

- ACM certificate creation is only needed for the legacy AWS NLB/ALB exposure pattern; it is not required in standard production deployments.
- Standard production TLS terminates at Reverse-Proxy Nginx with customer-supplied certificates, with no AWS load balancer in front of the cluster.
- Wildcard certificates are created by prefixing the domain with `*` (e.g., `*.openg2p.org`).
- Three domain validation methods are available: Email, DNS, and AWS-Managed; AWS Route53 validation is recommended.
- After validation, the ACM certificate is available for use with Elastic Load Balancing (ELB).
- ACM certificates are managed (renewed, updated, deleted) from the ACM console.

## Terminology introduced

- **ACM (Amazon Certificate Manager)** — AWS service for provisioning and managing SSL/TLS certificates for use with AWS services.
- **AWS-LB exposure pattern** — a legacy deployment topology where an AWS NLB/ALB fronts the cluster; contrasted with the standard Reverse-Proxy Nginx model.
- **Wildcard certificate** — a certificate covering all subdomains under a domain (e.g., `*.openg2p.org`).

## Cross-references

- DNS & TLS Certificates guide (operations/deployment/deployment-guide/dns-and-certificates)
- Make Environment Publicly Accessible using AWS LB Configuration
- Reverse-Proxy Nginx
- Elastic Load Balancing (ELB) / AWS NLB/ALB

## Notes for synthesis

- Page is marked WIP (`description: (WIP)`); content may be incomplete.
- The hint block clearly positions ACM as non-standard/legacy — any entity or concept page covering TLS/deployment should reflect that the canonical model does not use ACM.
- No technical detail is given about Route53 DNS record mapping beyond "name and values must be taken from the certificate" — the procedure is high-level only.
