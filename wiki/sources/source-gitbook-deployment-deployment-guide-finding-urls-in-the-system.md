---
title: Finding URLs in the System
type: source
slug: source-gitbook-deployment-deployment-guide-finding-urls-in-the-system
sources:
  - gitbook/deployment/deployment-guide/finding-urls-in-the-system.md
related:
  - entity-openg2p-deployment
tags:
  - deployment
  - networking
  - rancher
  - virtualservice
  - urls
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 70a8664adcc3c0d87db68594de469922198435c5989a56a377c25f8e08e6ceed
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/deployment-guide/finding-urls-in-the-system
---
## Origin

GitBook page at `gitbook/deployment/deployment-guide/finding-urls-in-the-system.md`, part of the OpenG2P deployment guide.

## Summary

This source describes how to discover all configured URLs in an OpenG2P installation. The procedure relies on Rancher as the cluster management interface: an operator logs into Rancher, switches to the relevant namespace, and browses the VirtualService resources listed in the left-hand menu. Each VirtualService YAML exposes its URL(s) under the `hosts` field, from which the operator can read the exact hostname (e.g., `beneficiary.explore.openg2p.org`).

## Key claims

- OpenG2P installations expose multiple URLs for components such as the Rancher admin console, Grafana (logs/metrics), and various portals.
- The authoritative source for configured URLs is the list of Istio VirtualService resources in the cluster.
- VirtualServices are browsable through Rancher's left-hand navigation menu after selecting the target namespace.
- The hostname for a given service is found under the `hosts` key in the VirtualService YAML.

## Terminology introduced

- **VirtualService** — an Istio resource that maps hostnames to cluster services; used in OpenG2P to expose application URLs externally.
- **hosts** — the YAML field within a VirtualService that lists the DNS hostnames the service responds on.

## Cross-references

- Rancher (cluster management console used to navigate VirtualServices)
- Grafana (mentioned as one of the URL-bearing applications)
- Istio / service mesh (implied by VirtualService resource type)

## Notes for synthesis

The source is a short procedural snippet with no architectural depth. It confirms that OpenG2P deployments use Istio VirtualServices for URL routing and that Rancher is the operator's primary cluster UI. No version constraints or environment-specific caveats are stated. The example hostname (`beneficiary.explore.openg2p.org`) is illustrative, not normative.
