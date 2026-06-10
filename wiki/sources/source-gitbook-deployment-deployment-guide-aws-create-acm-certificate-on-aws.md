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
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: medium
source_hash: 702739269cbacf379f1824d3bb7fafcee10f6f90d5705362592ae0cd8dfd61cb
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/deployment-guide/aws/create-acm-certificate-on-aws
---
## Origin

GitBook page at `gitbook/deployment/deployment-guide/aws/create-acm-certificate-on-aws.md`, part of the OpenG2P AWS deployment guide series. Marked WIP.

## Summary

This source describes the procedure for creating an SSL/TLS certificate using AWS Certificate Manager (ACM) in the context of OpenG2P deployments on AWS. It covers requesting a wildcard certificate, validating domain ownership, and deploying the certificate to AWS resources. The recommended validation method is AWS Route53-based DNS validation. Once issued, the certificate is used with Elastic Load Balancing to enable HTTPS for OpenG2P services.

## Key claims

- ACM is used to furnish, manage, and deploy SSL/TLS certificates for OpenG2P AWS deployments.
- Wildcard certificates are created using the `*.domain.com` notation (e.g., `*.openg2p.org`).
- Three domain validation methods are available: Email, DNS, and AWS-Managed.
- AWS Route53 DNS validation is the recommended method; it requires mapping the certificate's name and value fields in Route53.
- Successfully issued ACM certificates integrate with Elastic Load Balancing (ELB) to enable HTTPS.
- ACM certificates can be renewed, updated, and deleted from the ACM console.

## Terminology introduced

- **ACM (Amazon Certificate Manager)** — AWS service for provisioning and managing SSL/TLS certificates.
- **Wildcard certificate** — A certificate covering all subdomains under a domain, requested with a `*` prefix (e.g., `*.openg2p.org`).
- **AWS Route53 DNS validation** — The recommended ownership-validation method, which requires creating DNS records in Route53 matching values provided by ACM.
- **ELB (Elastic Load Balancing)** — The AWS service to which ACM certificates are deployed to terminate HTTPS.

## Cross-references

- AWS Route53 (DNS hosting and validation)
- Elastic Load Balancing (ELB)
- OpenG2P AWS deployment guide

## Notes for synthesis

- The page is marked WIP; content is procedural but brief with no OpenG2P-specific configuration details beyond the example domain `*.openg2p.org`.
- No mention of which specific OpenG2P components sit behind the load balancer or which subdomains are required — those details would need to come from other deployment guide pages.
