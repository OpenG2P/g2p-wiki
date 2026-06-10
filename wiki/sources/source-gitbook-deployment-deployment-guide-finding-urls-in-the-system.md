---
title: Finding URLs in the System
type: source
slug: source-gitbook-deployment-deployment-guide-finding-urls-in-the-system
sources:
  - gitbook/deployment/deployment-guide/finding-urls-in-the-system.md
related: []
tags:
  - deployment
  - urls
  - rancher
  - virtualservices
  - networking
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: a64e8d273c603cc4bc02d44ac750244cb02c32fde7850aa1b38277d0e35f0a69
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/deployment-guide/finding-urls-in-the-system
---
## Origin

GitBook page at `gitbook/deployment/deployment-guide/finding-urls-in-the-system.md`, part of the OpenG2P deployment guide.

## Summary

This page explains how to discover all configured URLs in an OpenG2P installation. Operators navigate to Rancher, switch to the relevant namespace, and list VirtualServices from the left-hand menu. Each VirtualService YAML contains a `hosts` field that exposes the URL(s) for that application. The technique applies to all applications in the installation including admin consoles, OpenSearch dashboards, and portals.

## Key claims

- All application URLs in an OpenG2P installation are discoverable via Rancher's VirtualService objects.
- VirtualService YAML files contain a `hosts` parameter that holds the configured URL(s).
- URLs are namespace-scoped; operators must switch to the correct namespace before listing VirtualServices.
- Example URL format observed: `beneficiary.explore.openg2p.org`.

## Terminology introduced

- **VirtualService** — a Kubernetes/Istio resource used in OpenG2P deployments to define URL routing; the canonical place to look up configured hostnames per application.

## Cross-references

- Rancher (the cluster management UI used to browse VirtualServices)
- OpenSearch dashboards (cited as an example application with a configured URL)
- Admin console (cited as an example application with a configured URL)
- Portals (cited as an example application category with configured URLs)

## Notes for synthesis

The page is deliberately minimal — a short operational how-to with no architecture depth. The key synthesis signal is that **VirtualServices are the authoritative registry of URLs** in an OpenG2P deployment, which is worth surfacing in any entity or deployment-shape sections that reference external access URLs.
