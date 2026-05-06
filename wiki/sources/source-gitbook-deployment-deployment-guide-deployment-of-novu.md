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
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: low
source_hash: b20fe28bc14b3ba096dced931db4c4e2e55c75d04ce5e696b7b77733441493e3
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/deployment-guide/deployment-of-novu
---
## Origin

GitBook page at `gitbook/deployment/deployment-guide/deployment-of-novu.md`, part of the OpenG2P deployment guide section.

## Summary

This page describes how to deploy Novu and its associated components on a Kubernetes cluster using the OpenG2P Novu Helm chart. All components are installed in the same namespace. The guide covers prerequisites (infrastructure setup, environment setup, DNS and SSL certificate for `novu.<env>.<domain>`), step-by-step installation via the Rancher UI by adding the OpenG2P Helm repository and deploying the `novu` chart, and a brief post-installation section. The post-installation configuration section is explicitly marked as TODO, meaning the page is incomplete.

## Key claims

- Novu is deployed on Kubernetes using the Helm chart at `https://github.com/OpenG2P/openg2p-deployment/tree/main/charts/novu`.
- The OpenG2P Helm repository index URL is `https://openg2p.github.io/openg2p-helm`.
- All Novu components are installed in the same Kubernetes namespace.
- A domain of the form `novu.<environment>.<domain>` (e.g. `novu.qa.openg2p.org`) is required, along with a wildcard SSL certificate loaded during infrastructure setup.
- Installation requires Project Owner access on the OpenG2P namespace.
- During installation, the Rancher UI `wait` flag should be disabled in Helm options.
- App hostnames follow the pattern `<appname>.<base-hostname>` using the wildcard hostname from the Istio namespace setup (e.g. `novu-api.qa.openg2p.org`).
- Post-installation configuration of Novu is not yet documented (marked TODO).

## Terminology introduced

- **Novu** — a notification infrastructure component deployed as part of the OpenG2P stack.
- **base-hostname** — the wildcard hostname chosen during Istio namespace setup, used as the suffix for all app-specific hostnames.

## Cross-references

- OpenG2P deployment Helm charts repository (`openg2p-deployment`)
- Infrastructure setup guide
- Environment installation guide
- Istio namespace setup (for base-hostname)
- Rancher UI (cluster management console)

## Notes for synthesis

- The post-installation configuration section is explicitly a TODO — no information exists in this source about how Novu is configured after deployment. Any entity or concept page about Novu notifications should flag this gap.
- The page references an "environment installation" prerequisite but does not define what common resources are included; cross-reference with the environment setup source for completeness.
- Confidence is set to `low` because the source is incomplete (TODO section) and provides only procedural installation steps with no architectural or functional detail about what Novu does within the OpenG2P platform.
