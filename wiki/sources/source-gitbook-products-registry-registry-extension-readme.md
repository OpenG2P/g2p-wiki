---
title: Registry Extension README
type: source
slug: source-gitbook-products-registry-registry-extension-readme
sources:
  - gitbook/products/registry/registry/extension/README.md
related: []
tags:
  - registry
  - extension
  - helm
  - docker
  - deployment
  - packaging
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: high
source_hash: 6cb54376aa71e554f29db3da9819b983f2046dd0e7a01c56182fc621578b3f8d
source_urls:
  - 'https://docs.openg2p.org/products/registry/registry/extension'
---
## Origin

GitBook documentation page at `gitbook/products/registry/registry/extension/README.md`, sourced from the OpenG2P documentation repository. References upstream source at [github.com/OpenG2P/registry-platform](https://github.com/OpenG2P/registry-platform).

## Summary

This page explains how the OpenG2P Registry is packaged and extended into a domain-specific registry. The model has been inverted from an earlier approach: `registry-platform` is now a complete, runnable registry that publishes Docker images and a Helm chart, rather than a library repo that each domain registry assembled independently. A domain registry (social, farmer, disability, etc.) is a thin extension that builds on top of the platform artifacts, supplying only its own domain model, seed data, tests, and a deploy overlay. All images and the chart are built by a single CI workflow and versioned together to prevent drift.

## Key claims

- `registry-platform` is now a **complete, installable registry** that ships a reference registry, Helm chart, Docker images, seeding machinery, and smoke tests — not a library.
- The **previous model** had each domain registry owning all Dockerfiles, the full Helm chart, build/publish CI, and seeding, causing drift across registries.
- The **single Helm chart** (`openg2p-registry`) deploys any registry; there is no per-registry chart copy.
- Docker images are published to Docker Hub under the `openg2p/openg2p-registry-*` repositories.
- The Helm chart is published to `openg2p.github.io/openg2p-helm`.
- A `reference-extension` directory inside `registry-platform` runs the platform images as a minimal demo/CI registry.
- The **Farmer Registry** (`develop` branch) is the recommended starting point to copy for a new domain registry.
- All Docker images and the Helm chart carry **one version per commit** from a single CI workflow — images and chart never drift from each other.
- Versioning scheme details are documented separately in the org-wide Helm & Docker versioning and CI reference.
- Step-by-step build/deploy instructions are in a separate "Building a Registry" section, not this page.

## Terminology introduced

- **Extension** — a thin domain-specific overlay (domain model, seed data, tests, deploy overlay) that builds on top of `registry-platform` artifacts rather than re-assembling the platform.
- **Reference registry** — a minimal but real registry (Individual + Household) shipped inside `registry-platform`; used for demos and CI.
- **`db-seed` image** — a Docker image carrying the seeding machinery and reference registry seed data.
- **`sanity-tests` image** — a Docker image containing smoke checks that verify a running registry's APIs are up and wired.
- **`openg2p-registry` chart** — the single Helm chart that deploys any registry variant.

## Cross-references

- `registry-platform` GitHub repository
- Farmer Registry GitHub repository (`develop` branch) — reference domain extension
- OpenG2P Helm repository (`openg2p.github.io/openg2p-helm`)
- Registry Platform changelog (`openg2p.github.io/versions/registry-platform/CHANGELOG.html`)
- Helm & Docker versioning and CI documentation (org-wide reference)
- Registry Deployment section (sibling documentation page)
- Extending into a new registry (sibling documentation page)
- Building a Registry developer zone (sibling documentation section)

## Notes for synthesis

- The architectural shift from "library repo" to "complete platform" is a significant design decision worth capturing in an entity page rationale for `registry-platform`. The old model caused chart and build logic drift across domain registries.
- The page explicitly defers versioning details to a separate org-wide document; entity synthesis should not infer versioning rules from this page alone.
- The page distinguishes between "how the model works" (this page) and "step-by-step instructions" (Building a Registry) — a useful signal for playbook vs. entity page placement.
- No specific version numbers or chart values are stated; the page intentionally avoids enumerating them.

## Links in the source

- [ui/staff-ui/Dockerfile](https://github.com/OpenG2P/registry-platform/blob/develop/ui/staff-ui/Dockerfile)
- [Farmer Registry, develop branch](https://github.com/OpenG2P/farmer-registry/tree/develop)
