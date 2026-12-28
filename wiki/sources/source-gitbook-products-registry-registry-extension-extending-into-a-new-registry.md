---
title: Extending into a New Registry
type: source
slug: >-
  source-gitbook-products-registry-registry-extension-extending-into-a-new-registry
sources:
  - >-
    gitbook/products/registry/registry/extension/extending-into-a-new-registry.md
related: []
tags:
  - registry
  - extension
  - platform
  - deployment
  - developer
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: high
source_hash: 03f34a358ff839b61b229e5171df2ab240bf07fcb3dc175b61c8dc8fcbe1a5a3
source_urls:
  - >-
    https://docs.openg2p.org/products/registry/registry/extension/extending-into-a-new-registry
---
## Origin

GitBook documentation page at `gitbook/products/registry/registry/extension/extending-into-a-new-registry.md`, part of the OpenG2P Registry product documentation under the Extension section.

## Summary

A domain registry (e.g., National Social Registry, Farmer Registry, disability registry) is built by extending the platform, not forking it. The extension model keeps a small domain-specific repository that adds domain models, schemas, services, and seed content on top of platform-published Docker images and Helm charts. All shared infrastructure — core APIs, Celery, UI, IAM/Keycloak wiring, CI/CD logic — is inherited from the platform. A single environment variable (`REGISTRY_EXTENSION_MODULE`) selects which extension module is active at runtime, allowing one platform image to serve multiple distinct registries without collision.

## Key claims

- A domain registry is a small repository that extends the platform, not a copy of it.
- Domain repositories own: the extension package (domain models, schemas, services, factory), seed content (SQL for register/UI/AWE metadata and sample data), repository-specific CI checks, thin Dockerfiles, and a values overlay for the Helm chart.
- The platform provides: core APIs, Celery, UI services, the seeding machinery (`db-seed`), the sanity test suite (`sanity-tests` image), all Helm service templates, IAM/Keycloak wiring, and all build/version/publish/changelog logic in `openg2p-packaging`.
- Forking causes drift — every registry would carry its own copy of templates, CI, and runtime that must be repatched individually with every platform fix.
- Extension requires pinning exactly one platform version used for both Docker base images (`RP_VERSION`) and the Helm chart dependency; both must move together.
- The platform images contain a reference extension and are runnable on their own; a domain extension installs alongside it under its own import name.
- The environment variable `REGISTRY_EXTENSION_MODULE=openg2p_registry_<your>_extension` tells the platform which module to activate at startup.
- At startup the platform aliases the specified module into the name it imports — no uninstall and no collision.
- **Warning:** do not alias the domain package onto `openg2p_registry_extensions` in `pyproject.toml` — that was the previous (now deprecated) mechanism that prevents coexistence with the reference extension.
- A domain image is a `FROM` plus a `pip install`, not a full rebuild.
- The Farmer Registry `develop` branch is the canonical up-to-date reference implementation.

## Terminology introduced

- **Extension package** — the domain-specific Python package a registry repository contributes (models, schemas, services, factory); distinct from the platform's reference extension.
- **Reference extension** — the built-in extension shipped inside platform images that makes them runnable standalone.
- **`REGISTRY_EXTENSION_MODULE`** — environment variable that selects the active extension module at container startup.
- **`RP_VERSION`** — the pinned platform version used for Docker base images.
- **`openg2p-packaging`** — the centralised repository containing all build, version, publish, and changelog CI logic shared across registries.
- **Values overlay** — the domain registry's Helm values file that overrides defaults from the upstream `openg2p-registry` chart.
- **Domain registry** — a registry for a specific government or social programme domain (e.g., Farmer Registry, National Social Registry, disability registry), built on the OpenG2P platform.

## Cross-references

- Building a Registry (developer zone, three-phase guide)
- Anatomy of an extension (developer zone, folder-by-folder detail)
- Domain registry charts (deployment documentation)
- Extensions contract (concepts, registry-extensions)
- openg2p-packaging repository (`github.com/OpenG2P/openg2p-packaging`)
- Farmer Registry (`github.com/OpenG2P/farmer-registry`, `develop` branch)
- Crop Sown Registry (`github.com/OpenG2P/crop-sown-registry`)
- National Social Registry (`github.com/OpenG2P/national-social-registry`)
- `openg2p-registry` Helm chart

## Notes for synthesis

- The deprecation warning about `openg2p_registry_extensions` alias in `pyproject.toml` signals a breaking change in the extension mechanism; entity pages for the registry platform should flag this migration point clearly.
- The claim that a domain image is "a `FROM` plus a `pip install`" is a strong architectural simplification claim — worth verifying against actual Dockerfiles in the referenced repositories.
- The page references but does not detail the "Extensions contract" page; synthesis of entity pages should cross-reference that page for the full class-resolution specification.
- `RP_VERSION` is mentioned as the Docker base image pin variable but its exact scope (e.g., whether it also gates the chart version or whether that is a separate pin) is not fully detailed here — the deployment docs page should clarify.

## Links in the source

- [openg2p-packaging](https://github.com/OpenG2P/openg2p-packaging)
- [Farmer Registry](https://github.com/OpenG2P/farmer-registry/tree/develop)
- [Crop Sown Registry](https://github.com/OpenG2P/crop-sown-registry)
- [National Social Registry](https://github.com/OpenG2P/national-social-registry)
