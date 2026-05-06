---
title: Domain Mapping on AWS Route53
type: source
slug: source-gitbook-deployment-deployment-guide-aws-domain-mapping-on-aws-route53
sources:
  - gitbook/deployment/deployment-guide/aws/domain-mapping-on-aws-route53.md
related: []
tags:
  - deployment
  - aws
  - dns
  - route53
  - networking
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: low
source_hash: 9ac9929b5510d391cd1c9042ef8aeb53204c813e4ad31e281071348db46e8016
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/deployment-guide/aws/domain-mapping-on-aws-route53
---
## Origin

GitBook page at `gitbook/deployment/deployment-guide/aws/domain-mapping-on-aws-route53.md`, part of the OpenG2P deployment guide AWS subsection.

## Summary

This page provides a brief guide for mapping domain names to OpenG2P deployments using AWS Route 53, Amazon's scalable DNS web service. It explains that Route 53 translates human-readable domain names into IP addresses and integrates with other AWS services. The documented procedure is incomplete (marked "WORK IN PROGRESS") and covers only the first two high-level steps: navigating to the Route 53 hosted zone console and creating a DNS record. No further configuration details, record types, or environment-specific values are provided.

## Key claims

- AWS Route 53 is the DNS service used for domain mapping in OpenG2P AWS deployments.
- Domain mapping requires a hosted zone in Route 53; if one does not exist, it must be created before records can be added.
- DNS records are created via the "Create Record" button in the Route 53 hosted zone console.
- Record mapping should be done according to the specific environment's domain.

## Terminology introduced

- **Hosted zone** — a Route 53 container for DNS records belonging to a specific domain, referenced as the starting point for domain mapping.

## Cross-references

- AWS Route 53 (external AWS service)
- OpenG2P deployment guide (AWS section)

## Notes for synthesis

The source is explicitly marked "WORK IN PROGRESS" and is substantively incomplete — only two procedural steps are mentioned with no record-type guidance, TTL values, load balancer or ingress IP details, or screenshots. Confidence is set to `low` because the content is sparse and cannot be relied upon as a complete procedure. The synthesis pass should flag this page as needing completion and cross-reference it with any other AWS networking or DNS sources once they are ingested.
