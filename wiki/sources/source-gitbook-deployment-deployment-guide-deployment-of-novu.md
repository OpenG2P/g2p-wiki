---
title: 'Source: Deployment of Novu'
type: source
slug: source-gitbook-deployment-deployment-guide-deployment-of-novu
sources:
  - gitbook/deployment/deployment-guide/deployment-of-novu.md
related:
  - entity-openg2p-deployment
  - entity-openg2p-helm
tags:
  - deployment
  - novu
  - kubernetes
  - helm
  - notifications
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: medium
source_hash: ac98fa29f3bfdbf6bdbe33066ed940072b0589549ff5c893f1cc5cef282677a9
source_urls:
  - https://docs.openg2p.org/operations/deployment/deployment-guide/deployment-of-novu
---
## Origin

GitBook page at `gitbook/deployment/deployment-guide/deployment-of-novu.md` — part of the OpenG2P deployment guide series.

## Summary

This page provides step-by-step instructions for deploying Novu (a notification infrastructure component) on a Kubernetes cluster using the OpenG2P-maintained Novu Helm chart from the `openg2p-deployment` repository. Deployment is performed via the Rancher UI by adding the OpenG2P Helm repository and installing the Novu chart into a chosen namespace. Prerequisites include a completed infrastructure setup, a configured multi-node environment with common resources, an available domain name (`novu.<env>.<domain>`), SSL certificate coverage, and Project Owner access on the OpenG2P namespace. Post-installation configuration of Novu is explicitly marked as TODO, indicating the guide is incomplete.

## Key claims

- Novu is deployed using the Helm chart at `https://github.com/OpenG2P/openg2p-deployment/tree/main/charts/novu`.
- All Novu components are installed in the same Kubernetes namespace.
- The OpenG2P Helm repository URL for Rancher is `https://openg2p.github.io/openg2p-helm/rancher`.
- Hostname convention for Novu sub-components follows `<appname>.<base-hostname>`, where `<base-hostname>` is the wildcard base domain configured during environment setup (e.g., `novu-api.qa.openg2p.org`).
- The Rancher install step requires disabling the `wait` flag in Helm options.
- Post-installation Novu configuration steps are not yet documented (marked TODO).

## Terminology introduced

- **Novu** — a notification infrastructure component deployed as part of the OpenG2P stack; purpose in the broader G2P context is not elaborated in this source.
- **base-hostname** — the wildcard base domain established during environment setup, used as the suffix for all service hostnames.

## Cross-references

- OpenG2P deployment infrastructure setup (production-automation)
- OpenG2P multi-node environment setup
- Rancher (Kubernetes management UI used for chart installation)
- Istio Gateway (provides wildcard domain routing at `*.<base_domain>`)
- `openg2p-deployment` repository (hosts the Novu Helm chart)

## Notes for synthesis

- The post-installation Novu configuration section is explicitly a TODO — any entity or concept page covering Novu's role in OpenG2P notifications should flag that operational configuration guidance is absent from this source.
- The source does not explain *why* Novu is used or what notification use cases it serves within OpenG2P; synthesis passes covering the notification subsystem will need to draw from other sources.
- No version numbers are pinned in this guide; the instruction to select "latest version" means the source cannot be used to derive a canonical Novu version for any given OpenG2P release.

## Links in the source

- [Novu helm chart](https://github.com/OpenG2P/openg2p-deployment/tree/main/charts/novu)
