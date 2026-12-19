---
title: Packaging & the reference registry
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
  - reference-extension
  - ci
  - versioning
  - helm
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 4a662f580855934eb794cee0965e38f76dcb2518b41a680ec8710dd4258ba09d
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/extension/packaging-and-reference-registry
---
## Origin

GitBook page at `gitbook/products/registry/registry/extension/packaging-and-reference-registry.md`, part of the Registry product extension documentation.

## Summary

`registry-platform` ships with a **reference extension** — a minimal, real registry containing Individual and Household registers — baked into its images so the platform can run, demo, and pass a CI sanity suite with no overlay chart required. A single environment variable, `REGISTRY_EXTENSION_MODULE`, selects which domain extension is active at runtime by aliasing the chosen module into `sys.modules` under a fixed import name, allowing multiple extensions to coexist in one image without naming collision. All images and the Helm chart are built and versioned together by a single CI workflow (`build-publish.yml`) at one version per commit, with the sole exception of the `ui-widgets` npm library, which is separately versioned and causes the staff UI image to pick up widget changes one build after they are published.

## Key claims

- `registry-platform` bundles a reference extension at `registry-platform/reference-extension` based on a trimmed National Social Registry model, with Individual and Household registers.
- Running `helm install openg2p-registry` with no overlay brings up a working registry, seeds it, and runs a sanity suite — no additional configuration required.
- The platform imports its domain model by the fixed name `openg2p_registry_extensions`; at startup each entrypoint aliases `sys.modules["openg2p_registry_extensions"]` to the module named by `REGISTRY_EXTENSION_MODULE`.
- The reference extension installs under `openg2p_registry_reference_extension`; images default `REGISTRY_EXTENSION_MODULE` to that name.
- Multiple extensions can coexist in a single image — the env var selects one with no `pip uninstall` step and no import-name collision.
- This mechanism replaces an older approach that aliased every extension onto the same import name via `pyproject.toml`.
- A single workflow (`build-publish.yml`) builds all images plus the Helm chart at one version per commit, keeping them locked together.
- `ui-widgets` (`@openg2p/registry-widgets`) is the only separately versioned artifact; it is an npm library.
- When widget changes are pushed to `develop`, the npm publish workflow and the image build workflow run side by side; the staff UI image picks up the new widgets on the **next** build of `develop` (or a manual run), not the same one.
- On release-candidate branches the image build waits for the widgets release before proceeding.

## Terminology introduced

- **reference extension** — the minimal registry (Individual + Household registers) bundled with `registry-platform` for demo, CI, and copy-ready use.
- **`REGISTRY_EXTENSION_MODULE`** — environment variable that selects the active domain extension by Python module name at startup.
- **`openg2p_registry_extensions`** — the fixed import name used throughout platform code for the domain model; resolved via `sys.modules` alias at entrypoint startup.
- **domain extension** — a custom registry extension that replaces or supplements the reference extension; installs under its own Python package name.
- **`ui-widgets` / `@openg2p/registry-widgets`** — the npm library for staff UI widgets, versioned independently from the main image/chart build.

## Cross-references

- Registry Platform deployment (Helm chart, hostnames, image naming)
- Staff portal UI (consumes `@openg2p/registry-widgets` at a pinned version)
- Helm & Docker versioning and CI guide (versioning scheme and lockstep rules)
- Registry Platform changelog (released versions)
- National Social Registry (data model that the reference extension's registers are borrowed and trimmed from)

## Notes for synthesis

- The `REGISTRY_EXTENSION_MODULE` / `sys.modules` aliasing pattern is the core extension mechanism for the registry platform; entity pages for the registry should document this as the primary extensibility surface.
- The one-build lag for widget updates is a non-obvious deployment behaviour worth flagging in any entity page covering the staff UI or the CI pipeline.
- The source explicitly states this replaces an older `pyproject.toml` alias approach — worth noting as a design decision in an entity rationale section if that history matters.
