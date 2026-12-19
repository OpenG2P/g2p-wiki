---
title: 'Registry Extension: Packaging and Extension Model'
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
  - ci
  - versioning
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 59662b130495530887a0d1079cfb99b1a10ef3064fc22b23ce415b0e0c20112a
source_urls:
  - 'https://docs.openg2p.org/latest/products/registry/registry/extension'
---
## Origin

GitBook page at `gitbook/products/registry/registry/extension/README.md`, sourced from the OpenG2P documentation repo, covering how `registry-platform` is packaged and how domain registries extend it.

## Summary

The document describes an inverted architecture model for `registry-platform`: previously it was a library that each domain registry (Farmer, NSR, etc.) embedded and re-assembled; now it is a complete, runnable registry that publishes Docker images and a Helm chart, and domain registries are thin extensions layered on top. The platform ships a reference registry (Individual + Household), a single shared Helm chart (`openg2p-registry`), runtime Docker images, a `db-seed` image for seeding, and smoke-check tests. A domain registry contributes only its domain model, seed data, tests, and a small deployment overlay. All Docker images and the Helm chart are built by a single CI workflow and carry one version per commit, so images and chart never drift relative to each other.

## Key claims

- `registry-platform` previously acted as a library; each domain registry owned its own Dockerfiles, Helm chart, and CI — this led to drift across registries.
- The current model inverts this: `registry-platform` is a complete, installable registry that publishes all build artifacts; domain registries extend it rather than re-assemble it.
- The platform includes a reference registry (Individual + Household) intended for demos, CI, and as a canonical extension example.
- One shared Helm chart (`openg2p-registry`) deploys any registry — there is no per-registry chart copy.
- Docker images are published to Docker Hub under the `openg2p/openg2p-registry-*` namespace.
- A `db-seed` image and seeding machinery are included; the reference registry's seed ships with the platform.
- A `sanity-tests` image provides smoke checks verifying a running registry's APIs are up and wired.
- All images and the Helm chart are versioned together via a single CI workflow — one version per commit.
- The authoritative versioning and CI documentation lives at the org-wide Helm & Docker versioning page (not in this document).

## Terminology introduced

- **registry-platform** — the upstream, complete registry that publishes artifacts; previously a library, now the canonical base.
- **reference registry** — the minimal Individual + Household registry shipped with `registry-platform`; serves as demo, CI target, and extension example.
- **domain registry** — a thin extension of `registry-platform` that adds only domain model, seed, tests, and deploy overlay (e.g., Farmer Registry, National Social Registry).
- **db-seed image** — Docker image carrying seeding machinery; the reference registry's seed is bundled here.
- **sanity-tests image** — smoke-check image that validates a deployed registry's APIs are live and correctly wired.
- **openg2p-registry** — the name of the shared Helm chart that deploys any registry.

## Cross-references

- Registry Platform GitHub repository (`OpenG2P/registry-platform`)
- OpenG2P Helm repository (`openg2p.github.io/openg2p-helm`)
- Registry Deployment section (sibling GitBook page)
- "Extending into a new registry" page (sibling GitBook page)
- "Building a Registry" developer guide (three-phase guide)
- Org-wide Helm & Docker versioning and CI reference

## Notes for synthesis

- The "model inversion" (library → complete platform) is a significant architectural decision that entity pages for the registry should capture under Rationale.
- The document explicitly cross-references a versioning/CI page not included in this source; entity synthesis should note that the CI/versioning details are elsewhere.
- The reference registry (Individual + Household) is both a usable registry and an extension template — worth flagging in any entity page as dual-purpose.
