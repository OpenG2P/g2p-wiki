---
title: Packaging & the Reference Registry
type: source
slug: >-
  source-gitbook-products-registry-registry-extension-packaging-and-reference-registry
sources:
  - >-
    gitbook/products/registry/registry/extension/packaging-and-reference-registry.md
related: []
tags:
  - registry
  - packaging
  - helm
  - ci-cd
  - extensions
  - versioning
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: high
source_hash: 36822872ca64ad260967d34896e3ad43103aface4cb9f89be6ddc01a4db84e0c
source_urls:
  - >-
    https://docs.openg2p.org/products/registry/registry/extension/packaging-and-reference-registry
---
## Origin

GitBook documentation page at `gitbook/products/registry/registry/extension/packaging-and-reference-registry.md`, part of the OpenG2P Registry product docs under the Extension section.

## Summary

This document describes how `registry-platform` ships a **reference extension** (a minimal Individual + Household register) baked into the default images, enabling the platform to run without any overlay or configuration. It explains the `REGISTRY_EXTENSION_MODULE` environment variable mechanism that selects the active domain model at startup by aliasing the chosen module into `sys.modules` under the fixed name `openg2p_registry_extensions`. Versioning is handled by a single CI workflow (`build-publish.yml`) that builds all images and the Helm chart at one version per commit, with the UI widgets library being the only separately-versioned artefact whose updates reach the staff UI one build later.

## Key claims

- `registry-platform` bundles a **reference extension** at `registry-platform/reference-extension`, containing an Individual register and a Household register (trimmed from the National Social Registry model).
- The reference extension is baked into the images, so `helm install openg2p-registry` (no overlay) brings up a working registry that seeds itself and passes a sanity suite.
- Developers building a new registry should **not** copy the reference extension; instead they should copy the **Farmer Registry (`develop` branch)**, which is more complete and current.
- At startup, each entrypoint checks the env var `REGISTRY_EXTENSION_MODULE` (defaulting to `openg2p_registry_reference_extension`) and aliases it into `sys.modules` as `openg2p_registry_extensions`, so platform code always imports under a fixed name.
- Multiple extensions can coexist in one image without name collision; the env var selects which one is active, eliminating the need for a `pip uninstall` step.
- This `sys.modules` aliasing replaces an older approach that aliased every extension onto the same import name via `pyproject.toml`.
- A single CI workflow (`build-publish.yml`) builds all images and the Helm chart at **one version per commit**, rewriting every chart image tag to that version so images and chart are locked together.
- The `ui-widgets` npm library (`@openg2p/registry-widgets`) is the only separately-versioned artefact.
- Widget changes reach the staff UI **one build later**: on a `develop` push that changes widgets, the npm workflow publishes a new version and commits a pin update with `[skip ci]`, while the concurrent image build uses the old pin; the new widgets land in the image on the next `develop` build.
- On release-candidate branches, the image build waits for the widgets release before proceeding.

## Terminology introduced

- **Reference extension** — the minimal built-in registry (Individual + Household) shipped with `registry-platform` for demo and CI purposes; not intended as a copy template.
- **`REGISTRY_EXTENSION_MODULE`** — environment variable that selects the active domain extension at runtime by naming the Python module to alias into `sys.modules`.
- **`openg2p_registry_extensions`** — the fixed import name that platform code uses to load the domain model, regardless of the actual installed package name.
- **`build-publish.yml`** — the single CI workflow responsible for building all Registry images and the Helm chart at one unified version per commit.
- **`ui-widgets` / `@openg2p/registry-widgets`** — the npm library for staff UI widgets, versioned independently from the main image build.

## Cross-references

- Registry Platform deployment (Helm chart, Docker images, hostnames) — referenced as `../deployment/README.md`
- Farmer Registry (`develop` branch) — recommended starting point for building a custom registry
- Building a Registry developer guide — `../developer-zone/building-a-registry/README.md`
- Helm & Docker versioning and CI — `../../../../releases/helm-docker-versioning-and-ci/`
- Registry Platform changelog — `https://openg2p.github.io/versions/registry-platform/CHANGELOG.html`

## Notes for synthesis

- The `sys.modules` aliasing mechanism is a notable runtime extensibility pattern specific to the Registry platform; entity pages for the Registry should capture this as part of the extension/domain-model lifecycle.
- The "one build later" lag for widget changes is an important operational nuance that could affect developers expecting immediate UI updates after a widgets commit to `develop`.
- The explicit warning against copying the reference extension (and the pointer to Farmer Registry instead) is a strong practitioner signal worth surfacing in any playbook or developer guide for building a new registry.

## Links in the source

- [Farmer Registry, develop branch](https://github.com/OpenG2P/farmer-registry/tree/develop)
