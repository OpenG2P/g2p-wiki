---
title: Packaging & the Reference Registry
type: source
slug: >-
  source-gitbook-products-registry-registry-deployment-and-extension-packaging-and-reference-registry
sources:
  - >-
    gitbook/products/registry/registry/deployment-and-extension/packaging-and-reference-registry.md
related: []
tags:
  - registry
  - packaging
  - docker
  - helm
  - deployment
  - reference-registry
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: f4557a9f0604b4b1a560615f285cbe3403781aaf6f8bfc39ca0442152cc5a1a9
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/deployment-and-extension/packaging-and-reference-registry
---
## Origin

GitBook page at `gitbook/products/registry/registry/deployment-and-extension/packaging-and-reference-registry.md`, part of the OpenG2P Registry product documentation.

## Summary

The registry-platform ships a reference extension — a minimal working registry with Individual and Household registers derived from the National Social Registry model — baked directly into its Docker images. This means a bare `helm install openg2p-registry` with no overlay produces a fully functional, seedable, CI-testable registry. Seven images are published to Docker Hub under `openg2p/`, all versioned together via a single CI workflow. A single Helm chart (`openg2p-registry`) handles all deployment variants: the reference registry when installed as-is, or any domain registry via a small values overlay. Domain model selection at runtime is controlled by the `REGISTRY_EXTENSION_MODULE` environment variable, which aliases the selected Python module into `sys.modules` under the fixed import name `openg2p_registry_extensions`, allowing multiple extensions to coexist in one image without collision.

## Key claims

- The reference extension lives at `registry-platform/reference-extension` and contains an Individual register and a Household register (trimmed from the National Social Registry model).
- Seven Docker images are published: `openg2p-registry-staff-api`, `openg2p-registry-partner-api`, `openg2p-registry-bene-api`, `openg2p-registry-celery`, `openg2p-registry-db-seed`, `openg2p-registry-staff-ui`, and `openg2p-registry-sanity-tests`.
- All API and celery images install platform packages from the repo's own working tree; only `openg2p-fastapi-common` and `iam-service` are pulled by external git ref.
- There is exactly one Helm chart (`openg2p-registry`) for all registry deployments, published to `openg2p.github.io/openg2p-helm`.
- A domain registry customises deployment via a values overlay pointing at its own images — no separate chart copy is needed.
- The `REGISTRY_EXTENSION_MODULE` env var selects the active domain model at startup by aliasing the chosen module into `sys.modules["openg2p_registry_extensions"]`.
- Multiple extensions can coexist in one image since each installs under its own Python package name; the env var picks one without import-name collision.
- A single CI workflow (`build-publish.yml`) builds all images and the chart at one version per commit, keeping image tags and chart version locked together.
- The `ui-widgets` npm library is the only separately-versioned artifact.

## Terminology introduced

- **Reference extension** — the minimal, ready-to-run registry bundled in the platform images (`registry-platform/reference-extension`), containing Individual and Household registers.
- **`REGISTRY_EXTENSION_MODULE`** — environment variable that selects the active Python extension module at container startup.
- **Values overlay** — a Helm values file supplied by a domain registry to point the shared chart at its own images and configuration.
- **`openg2p_registry_extensions`** — the fixed Python import name under which the platform always expects to find the active domain extension.
- **`openg2p-registry-db-seed`** — the image responsible for database seeding, distinct from the API images.

## Cross-references

- registry-platform repository and its `docker/` Dockerfiles
- OpenG2P Helm repository (`openg2p.github.io/openg2p-helm`)
- `openg2p-fastapi-common` library (external dependency)
- `iam-service` library (external dependency)
- National Social Registry (source of the Household register model)
- Helm & Docker versioning and CI documentation (`docs.openg2p.org/operations/deployment/helm-docker-versioning-and-ci`)
- registry-platform changelog (`openg2p.github.io/openg2p-packaging/registry-platform/CHANGELOG`)
- Staff Portal UI (`openg2p-registry-staff-ui`)
- Sanity/e2e suite (`openg2p-registry-sanity-tests`)

## Notes for synthesis

- The `sys.modules` aliasing trick is a non-obvious design decision worth capturing in any entity page for registry-platform: it enables multi-extension coexistence in a single image and replaces an older `pyproject.toml` aliasing approach. The rationale section of an entity page should surface this.
- The lockstep versioning (one version per commit for all images + chart) is an intentional operational simplification; entity pages covering deployment should note that image tag and chart version are always identical.
- The source mentions the older approach of aliasing via `pyproject.toml` is replaced — synthesis passes should not document that older mechanism as current.
