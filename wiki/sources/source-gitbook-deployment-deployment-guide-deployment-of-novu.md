---
title: Deployment of Novu
type: source
slug: source-gitbook-deployment-deployment-guide-deployment-of-novu
sources:
  - gitbook/deployment/deployment-guide/deployment-of-novu.md
related: []
tags:
  - deployment
  - novu
  - kubernetes
  - helm
  - rancher
  - notifications
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: low
source_hash: e7a6cba012fdfcdbca8334abee54dfb0d4e29add6bb808e9c7fe356b398727c2
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/deployment-guide/deployment-of-novu
---
## Origin

GitBook page at `gitbook/deployment/deployment-guide/deployment-of-novu.md`, part of the OpenG2P deployment guide section.

## Summary

This page describes how to deploy Novu and its associated components on a Kubernetes cluster using the OpenG2P-maintained Novu Helm chart via the Rancher UI. Prerequisites include a completed infrastructure setup, a configured environment with common resources, a wildcard SSL certificate, and Project Owner access on the OpenG2P namespace. The installation procedure walks through adding the OpenG2P Helm repository in Rancher, selecting and installing the Novu chart with custom hostnames, and waiting for pods to reach Running state. The post-installation section is largely a placeholder — the Novu configuration steps are marked TODO.

## Key claims

- Novu is deployed via a Helm chart maintained at `https://github.com/OpenG2P/openg2p-deployment/tree/main/charts/novu`.
- The Helm repository index URL is `https://openg2p.github.io/openg2p-helm`.
- All Novu components are installed in the same Kubernetes namespace.
- Hostnames follow the pattern `<appname>.<base-hostname>` (e.g. `novu-api.qa.openg2p.org`), where the base hostname is set during Istio namespace setup.
- The `wait` Helm flag should be disabled during installation.
- The `novu.<env>.<domain>` domain (e.g. `novu.qa.openg2p.org`) must exist with a valid SSL certificate before deployment.
- Post-installation Novu configuration steps are explicitly marked as TODO — not documented.

## Terminology introduced

- **Novu** — a notification infrastructure component deployed as part of the OpenG2P stack; role and integration with other OpenG2P services is not described in this source.
- **base-hostname** — the wildcard hostname chosen during Istio namespace setup, used as the suffix for all app hostnames within an environment.

## Cross-references

- OpenG2P Helm chart repository (`openg2p-deployment`)
- Rancher UI (cluster management layer)
- Istio (namespace and ingress setup)
- Infrastructure setup guide
- Environment installation guide

## Notes for synthesis

The document is sparse on purpose and rationale — it does not explain what role Novu plays in the OpenG2P stack (e.g., which modules use it for notifications, what notification channels it supports). The post-installation configuration section is explicitly incomplete (marked TODO), so any synthesis of Novu's operational behaviour cannot draw on this source. Confidence is low because the source covers only the mechanical installation steps, not the architectural context.
