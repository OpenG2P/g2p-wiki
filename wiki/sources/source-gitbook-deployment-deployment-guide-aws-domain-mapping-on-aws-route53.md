---
title: Domain Mapping on AWS Route53
type: source
slug: source-gitbook-deployment-deployment-guide-aws-domain-mapping-on-aws-route53
sources:
  - gitbook/deployment/deployment-guide/aws/domain-mapping-on-aws-route53.md
related:
  - entity-openg2p-deployment
tags:
  - deployment
  - aws
  - dns
  - route53
  - networking
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: low
source_hash: 9ac9929b5510d391cd1c9042ef8aeb53204c813e4ad31e281071348db46e8016
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/deployment-guide/aws/domain-mapping-on-aws-route53
---
## Origin

GitBook page at `gitbook/deployment/deployment-guide/aws/domain-mapping-on-aws-route53.md`, part of the OpenG2P deployment guide series for AWS.

## Summary

This document is an incomplete, work-in-progress guide on mapping domain names using AWS Route53 for OpenG2P deployments. It briefly introduces Route53 as a scalable DNS web service that translates domain names to IP addresses and integrates with other AWS services. The procedural content covers only the first two steps: navigating to the Route53 console and selecting a hosted zone (creating one if it does not exist), and clicking "Create Record" to map according to the environment domain. No further detail is provided.

## Key claims

- AWS Route53 is the DNS service used for domain mapping in OpenG2P AWS deployments.
- Domain mapping requires navigating to the Route53 console and selecting a hosted zone.
- If a hosted zone does not exist, it must be created before mapping can proceed.
- Records are created via the "Create Record" button, mapped according to the environment domain.

## Terminology introduced

- **hosted zone** — a Route53 container for DNS records associated with a domain, required before any record mapping can be done.

## Cross-references

- AWS Route53
- OpenG2P AWS deployment guide

## Notes for synthesis

Source is explicitly marked "WORK IN PROGRESS" and is severely incomplete — only two procedural steps are present with no detail on record types (A, CNAME, alias), target values, TTL settings, or how to map to specific OpenG2P services (load balancer, ingress, etc.). Any entity or playbook page covering AWS deployment should not rely on this source for DNS procedure detail; a more complete guide is needed.
