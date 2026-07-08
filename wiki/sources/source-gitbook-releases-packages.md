---
title: Packages — OpenG2P Module Packaging
type: source
slug: source-gitbook-releases-packages
sources:
  - gitbook/releases/packages.md
related:
  - entity-g2p-bridge
  - entity-openg2p-deployment
  - entity-pbms
  - entity-spar
tags:
  - packaging
  - helm
  - versioning
  - releases
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 5540eb7a092b7f8329585b6da0dfaffdf48edc0e56c96448c937d5a393bf3117
source_urls:
  - 'https://docs.openg2p.org/latest/releases/packages'
---
## Origin

GitBook documentation page at `gitbook/releases/packages.md` in the OpenG2P documentation repository, under the Releases section.

## Summary

Each OpenG2P module (Social Registry, PBMS, SPAR, G2P Bridge) is distributed as a Helm chart that bundles multiple sub-charts into a single deployable package. The Helm chart version is treated as the canonical module version — for example, "Social Registry 1.5.0" refers to the entire Helm package, not any individual component. For Odoo-based modules (Social Registry and PBMS), the "core" version specifically refers to the Odoo Docker image version bundled within the Helm package. Individual components within a package may carry their own independent version numbers.

## Key claims

- OpenG2P modules are delivered as Helm charts, each containing multiple sub-charts.
- The Helm chart version IS the package version for a module.
- For Odoo-based modules (Social Registry, PBMS), "core" version = the Odoo Docker image version inside the Helm package.
- The `Chart.yaml` file in the deployment repo (e.g., `openg2p-social-registry-deployment`) is the authoritative manifest of a package's contents.
- Components within a package may have independent versions separate from the top-level chart version.

## Terminology introduced

- **Module package** — a Helm chart that bundles all components (sub-charts) required to deploy one OpenG2P module.
- **Package version** — synonymous with the module's Helm chart version (e.g., Social Registry 1.5.0).
- **Core version** — for Odoo-based modules, the version of the Odoo Docker image bundled inside the Helm package.

## Cross-references

- Helm charts, versioning, and publishing (referenced as a sibling page `helm-charts.md`)
- Versioning conventions (referenced as `versioning.md`)
- Social Registry deployment repo (`openg2p-social-registry-deployment`, branch `2.0`, path `charts/openg2p-social-registry/Chart.yaml`)
- Social Registry, PBMS, SPAR, G2P Bridge (named as the primary modules following this packaging model)

## Notes for synthesis

- The source references a diagram (`module-packaging.jpg`) that is not available as text; the packaging hierarchy it depicts cannot be reconstructed from prose alone.
- The page is brief and cross-links to sibling pages for detail on Helm versioning and versioning conventions — those pages carry more specifics.
- No contradiction with other known sources, but the claim that Helm chart version = package version is worth confirming against the `helm-charts.md` source when that is ingested.
