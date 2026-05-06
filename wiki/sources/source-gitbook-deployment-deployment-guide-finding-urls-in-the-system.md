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
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: a64e8d273c603cc4bc02d44ac750244cb02c32fde7850aa1b38277d0e35f0a69
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/deployment-guide/finding-urls-in-the-system
---
## Origin

GitBook page at `gitbook/deployment/deployment-guide/finding-urls-in-the-system.md`, part of the OpenG2P deployment guide.

## Summary

This source describes how to discover all configured URLs in an OpenG2P installation. Because multiple applications (admin console, OpenSearch dashboards, portals, etc.) are exposed via URLs, operators need a way to enumerate them. The method uses Rancher to list Kubernetes VirtualServices in the relevant namespace, then inspect each VirtualService's YAML to read the `hosts` field, which contains the configured URL.

## Key claims

- OpenG2P installations expose multiple application URLs, including admin console, OpenSearch dashboards, and portals.
- URLs are discoverable by logging into Rancher, switching to the target namespace, and listing VirtualServices from the left-hand menu.
- Each VirtualService YAML contains a `hosts` parameter that holds the configured URL(s).
- An example URL format is `beneficiary.explore.openg2p.org`.

## Terminology introduced

- **VirtualService** — a Kubernetes (Istio) resource used in OpenG2P deployments to configure and expose application URLs; browsable via Rancher's namespace view.

## Cross-references

- Rancher (cluster management UI used to navigate namespaces and VirtualServices)
- OpenSearch dashboards (one of the applications whose URL can be found this way)
- Admin console (another application exposed via a VirtualService URL)

## Notes for synthesis

The source is brief and procedural; it describes only the discovery method, not how VirtualServices are created or managed. No information is given about authentication requirements to access Rancher or whether VirtualServices are created manually or via Helm charts.
