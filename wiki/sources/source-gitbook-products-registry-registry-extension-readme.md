---
title: Registry Extension README (GitBook)
type: source
slug: source-gitbook-products-registry-registry-extension-readme
sources:
  - gitbook/products/registry/registry/extension/README.md
related: []
tags:
  - registry
  - extension
  - packaging
  - helm
  - docker
  - deployment
created: 2026-12-25T00:00:00.000Z
updated: 2026-12-25T00:00:00.000Z
confidence: high
source_hash: a329fa97a8b7ec2b75dd3f470aeff7c30135923bd43994ca92e2e929ce5c0f4d
source_urls:
  - 'https://docs.openg2p.org/products/registry/registry/extension'
---
## Origin

GitBook documentation page at `gitbook/products/registry/registry/extension/README.md`, sourced from the OpenG2P documentation repository. Corresponds to the Extension section of the Registry product docs, referencing [`github.com/OpenG2P/registry-platform`](https://github.com/OpenG2P/registry-platform).

## Summary

This page explains how the OpenG2P Registry is packaged and extended into domain-specific registries under the current model. The key architectural shift is that `registry-platform` is now a **complete, runnable registry** (not a library) that publishes Docker images, a Helm chart, seed data, and smoke tests. Domain registries (farmer, social, disability, etc.) are thin extensions built on top of these shared artifacts rather than re-assembling the platform. The platform ships a reference registry (Individual + Household) as a canonical working example. A single CI workflow builds all images and the Helm chart in lockstep so they never drift.

## Key claims

- The model was **inverted** from the previous design: `registry-platform` was formerly a library repo that each domain registry included and built on; it now owns all Dockerfiles, the full Helm chart, build/publish CI, and seeding.
- `registry-platform` ships a **reference registry** (Individual + Household) that runs as-is for demos, CI, and as a copy template.
- A single Helm chart, `openg2p-registry`, is shared across all domain registries — there is no per-registry chart copy.
- Docker images are published under the `openg2p/openg2p-registry-*` namespace on Docker Hub.
- A `db-seed` image and machinery are included; the reference registry's seed ships with the platform.
- Smoke tests are provided via a `sanity-tests` image that verifies a running registry's APIs are up and wired.
- All Docker images and the Helm chart carry **one version per commit** — built by a single CI workflow — ensuring images and chart never drift apart.
- A domain registry extension supplies only: its domain model, seed data, tests, and a small deploy overlay.
- The Helm chart is published to the OpenG2P Helm repository at `openg2p.github.io/openg2p-helm`.
- Versioning and CI rules are documented org-wide in a separate "Helm & Docker versioning and CI" reference page.

## Terminology introduced

- **registry-platform** — the central repo (`OpenG2P/registry-platform`) that is the complete, runnable registry platform; publishes all shared artifacts.
- **reference registry** — the minimal but real registry (Individual + Household model) that ships with the platform and serves as a canonical example.
- **domain registry** — a thin extension (e.g., Farmer Registry, National Social Registry, Disability Registry) built on top of `registry-platform` artifacts; contributes only domain model, seed, tests, and deploy overlay.
- **extension** — the pattern/model by which a domain registry customises the platform without re-assembling it.
- **db-seed image** — Docker image carrying database seed data and seeding machinery.
- **sanity-tests image** — Docker image with smoke checks verifying a deployed registry's APIs are up.
- **openg2p-registry** — the name of the shared Helm chart that deploys any registry.

## Cross-references

- Registry Platform GitHub repository ([`github.com/OpenG2P/registry-platform`](https://github.com/OpenG2P/registry-platform))
- Helm chart: `openg2p-registry`, hosted at `openg2p.github.io/openg2p-helm`
- Docker Hub repositories under `openg2p/openg2p-registry-*`
- OpenG2P Registry Deployment section (sibling GitBook section)
- "Extending into a new registry" page (child page under this Extension section)
- "Building a Registry" developer zone guide (three-phase guide from empty repo to production)
- "Helm & Docker versioning and CI" org-wide reference (separate GitBook section under Releases)
- Registry Platform changelog at `openg2p.github.io/versions/registry-platform/CHANGELOG.html`

## Notes for synthesis

- The architectural inversion (library → complete platform) is a significant design change worth capturing on any entity page for `registry-platform` or the Registry entity; it explains why domain registries are thin and why the chart is centralised.
- The page explicitly defers versioning/CI details to a separate org-wide reference — the entity synthesis pass should link to that page rather than duplicate versioning rules here.
- The page does not describe the content or structure of a domain extension in detail — that is in the child page "Extending into a new registry"; the entity page should reference both.
- No contradiction with other known sources detected, but the previous "library repo" model may still be described in older pages or changelogs — worth flagging for the cross-repo pass.

## Links in the source

- [ui/staff-ui/Dockerfile](https://github.com/OpenG2P/registry-platform/blob/develop/ui/staff-ui/Dockerfile)
