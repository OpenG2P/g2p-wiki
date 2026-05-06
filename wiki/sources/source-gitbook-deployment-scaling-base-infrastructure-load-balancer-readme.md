---
title: Load Balancer (Deployment Scaling Base Infrastructure)
type: source
slug: source-gitbook-deployment-scaling-base-infrastructure-load-balancer-readme
sources:
  - gitbook/deployment/scaling/base-infrastructure/load-balancer/README.md
related: []
tags:
  - deployment
  - scaling
  - load-balancer
  - infrastructure
  - kubernetes
  - nginx
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: low
source_hash: 45b46399fdcb6bf1a24f78918fd179d5af89183037ec00f9fd060bf5b802ae66
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/scaling/base-infrastructure/load-balancer
---
## Origin

GitBook page at `gitbook/deployment/scaling/base-infrastructure/load-balancer/README.md` in the OpenG2P documentation repository.

## Summary

This source provides a brief overview of load balancing in the OpenG2P deployment context. Load balancing distributes incoming network traffic across multiple pods or nodes to ensure high availability, scalability, and reliability. It also serves a security function by isolating the cluster's internal network from external users. For on-premises installations, Nginx is the recommended load balancer.

## Key claims

- Load balancing is essential for high availability, scalability, and reliability of applications running within the Kubernetes cluster.
- LB distributes incoming network traffic across multiple pods or nodes to optimise resource utilisation.
- LB prevents single points of failure.
- LB isolates the internal cluster network from external access, so users do not directly reach Kubernetes nodes.
- Nginx is recommended as the load balancer for on-premises installations.

## Terminology introduced

- **LB** — abbreviation used in this source for load balancer/load balancing in the OpenG2P deployment context.

## Cross-references

- Kubernetes (cluster platform on which load balancing operates)
- Nginx (on-prem load balancer option)
- OpenG2P base infrastructure / scaling stack

## Notes for synthesis

The source is very sparse — a single introductory paragraph with no configuration details, architecture diagrams, or port/protocol specifics. Cloud-provider LB options (AWS ELB, etc.) are not mentioned here; those may be covered in sibling pages under `deployment/scaling/base-infrastructure/`. Entity or comparison pages covering OpenG2P deployment infrastructure should treat this as a thin pointer only and seek deeper sources for actual configuration guidance.
