---
title: Landing Page For OpenG2P (Deployment)
type: source
slug: >-
  source-gitbook-deployment-scaling-base-infrastructure-openg2p-cluster-landing-page-for-openg2p
sources:
  - >-
    gitbook/deployment/scaling/base-infrastructure/openg2p-cluster/landing-page-for-openg2p.md
related: []
tags:
  - deployment
  - helm
  - landing-page
  - rancher
  - openg2p-cluster
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: 24c646fcb9b900a36aa6558a8128d8919719ee0faa93b5027d7f9b1eb4ab79b0
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/scaling/base-infrastructure/openg2p-cluster/landing-page-for-openg2p
---
## Origin

GitBook page at `gitbook/deployment/scaling/base-infrastructure/openg2p-cluster/landing-page-for-openg2p.md`, part of the OpenG2P deployment documentation for base infrastructure.

## Summary

This document describes how to deploy the Landing Page component for an OpenG2P environment using Helm charts. All components are installed within the same namespace. It specifies the prerequisites that must be satisfied before installation — including infrastructure setup, environment with common resources, a domain name with SSL certificate, and project owner access — and then provides step-by-step instructions for installing via the Rancher UI, including adding the OpenG2P Helm repository and configuring the chart.

## Key claims

- The Landing Page is deployed using Helm charts via the OpenG2P Helm repository at `https://openg2p.github.io/openg2p-helm/rancher`.
- All components are installed in the same namespace.
- Prerequisites include: completed infrastructure setup, environment installation with common resources, a domain `registry.<env>.<domain>` (e.g. `registry.qa.openg2p.org`) with SSL certificate, and Project Owner access on the OpenG2P namespace.
- Installation via Rancher UI involves adding the `openg2p` repository, selecting the namespace, navigating to Apps → Charts, and installing the "Landing Page" Helm chart.
- The Rancher UI supports displaying prerelease versions of OpenG2P apps via the "Include Prerelease Versions" preference in the user avatar menu.
- During installation, the `wait` flag should be removed before completing the install.

## Terminology introduced

- **Landing Page** — a named Helm chart component deployed as part of the OpenG2P base cluster infrastructure.
- **Project Owner access** — a Rancher-level permission required on the OpenG2P namespace prior to installation.

## Cross-references

- Infrastructure setup (referenced as prerequisite)
- Environment installation with common resources (referenced as prerequisite)
- OpenG2P Helm repository (`openg2p-helm`)
- Rancher UI / Rancher admin console

## Notes for synthesis

The source is concise and covers only the Rancher UI installation method; it mentions "the following methods" in the intro but only documents one. Other installation methods (e.g., `kubectl`, ArgoCD, or CLI) may exist but are not described here. The domain pattern uses `registry.<env>.<domain>`, which is the same subdomain prefix used by the Social Registry — synthesis passes should note whether this Landing Page is registry-specific or environment-wide.
