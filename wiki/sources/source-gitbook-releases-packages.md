---
title: Packages — OpenG2P Module Packaging
type: source
slug: source-gitbook-releases-packages
sources:
  - gitbook/releases/packages.md
related: []
tags:
  - packaging
  - helm
  - versioning
  - deployment
  - releases
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: 5540eb7a092b7f8329585b6da0dfaffdf48edc0e56c96448c937d5a393bf3117
source_urls:
  - 'https://docs.openg2p.org/latest/releases/packages'
---
## Origin

GitBook page at `gitbook/releases/packages.md` in the OpenG2P documentation repository, under the Releases section.

## Summary

Each OpenG2P module (Social Registry, PBMS, SPAR, G2P Bridge) is distributed as a Helm chart that bundles multiple sub-charts into a single deployable package. The Helm chart version is treated as the canonical package version for the module — for example, "Social Registry 1.5.0" refers to the Helm chart version of the entire package, not any individual component. For Odoo-based modules (Social Registry and PBMS), the "core" version specifically refers to the Odoo Docker image version included within the Helm package. The authoritative list of components in a package is defined in the `Chart.yaml` file of the corresponding deployment repository.

## Key claims

- Every OpenG2P module is delivered as a Helm chart that includes several sub-charts.
- The Helm chart version of a module is the package version of that module.
- For Odoo-based modules (Social Registry, PBMS), the "core" version refers to the Odoo Docker image version within the Helm package.
- The `Chart.yaml` file in the module's deployment repository defines the contents of the Helm package.
- Social Registry 2.0 Helm chart is located at `openg2p-social-registry-deployment/tree/2.0/charts/openg2p-social-registry` on GitHub.

## Terminology introduced

- **Package** — the deployable unit for an OpenG2P module; equates to a Helm chart that bundles multiple sub-charts.
- **Package version** — the version of the module's top-level Helm chart.
- **Core version** (Odoo modules) — the version of the Odoo Docker image included within the Helm package.

## Cross-references

- Social Registry deployment repository (`openg2p-social-registry-deployment`)
- PBMS (Programme and Beneficiary Management System)
- SPAR (Social Payments Account Registry)
- G2P Bridge
- Helm charts versioning and publishing page (`gitbook/releases/helm-charts.md`)
- Versioning conventions page (`gitbook/releases/versioning.md`)

## Notes for synthesis

The source references a figure (`module-packaging.jpg`) that illustrates the packaging hierarchy but the image content is not available in text form — the exact sub-chart structure is not described in prose. The `Chart.yaml` link is the canonical source for package contents and should be consulted when building entity pages for specific modules.
