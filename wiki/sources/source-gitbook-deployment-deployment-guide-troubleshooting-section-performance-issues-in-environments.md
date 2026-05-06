---
title: Performance Issues in Environments (Troubleshooting)
type: source
slug: >-
  source-gitbook-deployment-deployment-guide-troubleshooting-section-performance-issues-in-environments
sources:
  - >-
    gitbook/deployment/deployment-guide/troubleshooting-section/performance-issues-in-environments.md
related: []
tags:
  - deployment
  - troubleshooting
  - performance
  - kubernetes
  - nginx
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: c2627755b5d310054640542f61021c107569c8a87c2996cd5de7029961d6b5be
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/deployment-guide/troubleshooting-section/performance-issues-in-environments
---
## Origin

GitBook page at `gitbook/deployment/deployment-guide/troubleshooting-section/performance-issues-in-environments.md`, part of the OpenG2P deployment troubleshooting guide series.

## Summary

This document describes symptoms, causes, and solutions for performance degradation in OpenG2P environments. Slow UI page loads and delayed `curl`/`ping` responses are the primary symptoms. The root cause is typically a Kubernetes cluster node that has become unreachable by other nodes or an outdated Nginx upstream configuration following cluster topology changes. The prescribed remediation is to ping all Kubernetes nodes from the Nginx node, restart any unreachable ones, and keep the Nginx upstream configuration file in sync whenever nodes are added or removed.

## Key claims

- Slow UI response and delayed HTTP/ping responses are the observable symptoms of this class of performance issue.
- An unreachable node within the Kubernetes cluster's internal network is a primary cause of environment-wide slowness.
- Failing to update the Nginx upstream configuration after adding or removing a Kubernetes node can cause performance degradation.
- The diagnostic step is to ping all Kubernetes nodes from the Nginx node to identify unreachable ones.
- Restarting unreachable nodes is the recommended first remediation action.
- Keeping the Nginx upstream configuration current is a required operational hygiene step when cluster membership changes.

## Terminology introduced

- **Nginx upstream configuration** — the Nginx config file that lists the Kubernetes nodes used as upstream backends; must be manually updated when nodes are added or removed.

## Cross-references

- Kubernetes cluster (node management)
- Nginx (load balancer / reverse proxy node in the OpenG2P deployment topology)
- OpenG2P environment UI

## Notes for synthesis

The document is brief and prescriptive. It does not specify which Nginx configuration file path to update, nor does it describe automation or monitoring to detect node unreachability proactively. There is no reference to cluster autoscaler or cloud-provider node health checks. Synthesis passes covering the deployment topology or operations runbook should note this gap.
