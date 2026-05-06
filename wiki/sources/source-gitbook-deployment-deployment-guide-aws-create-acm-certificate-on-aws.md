---
title: Create ACM Certificate on AWS
type: source
slug: source-gitbook-deployment-deployment-guide-aws-create-acm-certificate-on-aws
sources:
  - gitbook/deployment/deployment-guide/aws/create-acm-certificate-on-aws.md
related: []
tags:
  - aws
  - acm
  - ssl
  - tls
  - certificates
  - deployment
  - https
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: medium
source_hash: 702739269cbacf379f1824d3bb7fafcee10f6f90d5705362592ae0cd8dfd61cb
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/deployment-guide/aws/create-acm-certificate-on-aws
---
## Origin

GitBook page at `gitbook/deployment/deployment-guide/aws/create-acm-certificate-on-aws.md`, part of the OpenG2P deployment guide for AWS.

## Summary

This source describes the procedure for creating an SSL/TLS certificate using AWS Certificate Manager (ACM) for use in OpenG2P deployments on AWS. It covers requesting a wildcard certificate, selecting a domain validation method (Email, DNS, or AWS-Managed), and the recommended approach of using AWS Route53 for DNS validation. After validation, the certificate is issued and can be associated with Elastic Load Balancing (ELB) to enable HTTPS. The page is marked as a work in progress (WIP).

## Key claims

- AWS Certificate Manager (ACM) is used to provision, manage, and deploy SSL/TLS certificates for AWS services.
- Wildcard certificates are created by prepending an asterisk to the domain name (e.g., `*.openg2p.org`).
- Three domain ownership validation methods are available: Email, DNS, and AWS-Managed.
- The recommended validation method is AWS Route53, which requires mapping certificate name and value entries in Route53.
- After successful validation, the ACM certificate can be deployed to Elastic Load Balancing (ELB) to enable HTTPS.
- ACM certificates can be managed (renewed, updated, deleted) from the ACM console.

## Terminology introduced

- **ACM (Amazon Certificate Manager)** — AWS service for provisioning and managing SSL/TLS certificates.
- **Wildcard certificate** — A certificate covering all subdomains of a domain, specified with a `*` prefix (e.g., `*.openg2p.org`).
- **ELB (Elastic Load Balancing)** — AWS service to which ACM certificates are deployed to terminate HTTPS traffic.
- **AWS Route53** — AWS DNS service used as the recommended validation method for ACM certificates.

## Cross-references

- AWS Certificate Manager (ACM)
- AWS Route53
- Elastic Load Balancing (ELB)
- OpenG2P AWS deployment guide

## Notes for synthesis

- The page is explicitly marked as WIP (`description: (WIP)`), so the procedure may be incomplete or subject to change.
- No OpenG2P-specific configuration details are provided beyond the example domain `*.openg2p.org`; the procedure is largely generic AWS guidance.
- The distinction between DNS and AWS-Managed validation methods is not explained; the source only recommends Route53 without detailing why it is preferred over the other options.
