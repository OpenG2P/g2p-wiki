---
title: Performance Issues in Environments
type: source
slug: >-
  source-gitbook-deployment-deployment-guide-troubleshooting-section-performance-issues-in-environments
sources:
  - >-
    gitbook/deployment/deployment-guide/troubleshooting-section/performance-issues-in-environments.md
related:
  - entity-openg2p-deployment
tags:
  - deployment
  - troubleshooting
  - performance
  - kubernetes
  - nginx
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: c2627755b5d310054640542f61021c107569c8a87c2996cd5de7029961d6b5be
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/deployment-guide/troubleshooting-section/performance-issues-in-environments
---
## Origin

GitBook page at `gitbook/deployment/deployment-guide/troubleshooting-section/performance-issues-in-environments.md`, part of the OpenG2P deployment troubleshooting guide.

## Summary

This document diagnoses slow UI performance in OpenG2P environments. It identifies two root causes: a Kubernetes node with network issues that is unreachable by other cluster nodes, and an out-of-date Nginx upstream configuration after cluster topology changes. The prescribed fixes are to ping all nodes from the Nginx node to isolate unreachable ones and restart them, and to keep the Nginx upstream config file synchronised whenever nodes are added or removed.

## Key claims

- Slow page loads when navigating the OpenG2P UI, or delayed responses to `curl`/`ping` on the environment URL, indicate a possible node or Nginx configuration problem.
- A single unreachable Kubernetes node can degrade UI performance across the entire environment.
- Nginx upstream configuration must be manually updated after any node addition or removal in the Kubernetes cluster; the system does not update it automatically.
- Pinging all Kubernetes nodes from the Nginx node is the recommended diagnostic step.
- Restarting unreachable nodes is the prescribed remediation for network-isolation failures.

## Terminology introduced

- **Nginx upstream configuration** — the Nginx config file that lists backend Kubernetes nodes; must be kept in sync with cluster membership.

## Cross-references

- Kubernetes cluster nodes
- Nginx load balancer / reverse proxy
- OpenG2P deployment environment

## Notes for synthesis

This is a narrow, operational troubleshooting note. It does not describe the overall deployment topology or explain how Nginx is configured for OpenG2P — those details are absent. The document implies a pattern where Nginx sits in front of Kubernetes worker nodes directly (not via a service mesh or cloud load balancer), but this is inferred; the source is silent on the broader architecture.
