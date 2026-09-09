---
title: Extending into a New Registry
type: source
slug: >-
  source-gitbook-products-registry-registry-deployment-and-extension-extending-into-a-new-registry
sources:
  - >-
    gitbook/products/registry/registry/deployment-and-extension/extending-into-a-new-registry.md
related: []
tags:
  - registry
  - extension
  - deployment
  - architecture
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: 2102c08ecf3d1becf68b083ac9d01ab43175c8bd1bfad2f40fff1a5de8735950
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/deployment-and-extension/extending-into-a-new-registry
---
## Origin

GitBook page at `gitbook/products/registry/registry/deployment-and-extension/extending-into-a-new-registry.md`, part of the OpenG2P Registry product documentation section on deployment and extension.

## Summary

A domain registry (National Social Registry, Farmer Registry, disability registry) is not a fork of the platform but a thin extension repository that layers domain-specific content on top of the platform's published images and Helm chart. The extension model is preferred over forking because it prevents drift: a single platform source of truth means a fix propagates to all registries by bumping one pinned version. The extension mechanism works by each domain extension installing under its own Python import name alongside the platform's reference extension, with an environment variable (`REGISTRY_EXTENSION_MODULE`) selecting the active one at startup. The platform aliases that module into the name its factories import, allowing a domain image to be built with a `FROM` plus a `pip install` rather than a full rebuild. Each domain repository owns its extension package, seed SQL, field-specific tests, thin Dockerfiles, a values overlay, and a ~40-line CI stub; everything else (core APIs, Celery, UI, IAM/Keycloak wiring, build and publish logic) is inherited from the platform.

## Key claims

- A domain registry is a small repository that extends the platform's published images and Helm chart — it is not a copy or fork of the platform.
- The extension model avoids drift: a platform fix reaches all registries by updating a single pinned version rather than being reapplied per registry.
- Each domain repository must pin exactly one platform version, used consistently for both the Docker base images (`RP_VERSION`) and the chart dependency.
- Platform images already contain a reference extension and are runnable standalone; domain extensions install alongside it under a distinct import name.
- The active extension is selected at runtime by the `REGISTRY_EXTENSION_MODULE` environment variable, which the platform aliases into the name its factories import.
- A domain image build is `FROM <platform-image>` plus `pip install` — no platform rebuild required.
- Aliasing a domain package onto `openg2p_registry_extensions` in `pyproject.toml` is the deprecated mechanism and must not be used, as it prevents coexistence with the reference extension.
- The Farmer Registry (Farmer/Household with land, crop, livestock, cooperative sub-registers) and National Social Registry (Individual/Household with socio-economic sub-registers) are the canonical worked examples of this pattern.
- The classes the platform resolves by register mnemonic are defined in the Extensions contract.

## Terminology introduced

- **Extension package** — the domain-specific Python package a registry repository owns; contains domain models, schemas, services, and factory.
- **Reference extension** — a built-in extension shipped inside platform images so they are runnable without a domain extension present.
- **RP_VERSION** — the environment/build variable that pins the platform version used for Docker base images; must match the chart dependency version.
- **REGISTRY_EXTENSION_MODULE** — the environment variable that selects which extension module is active at startup.
- **Extensions contract** — the specification of classes the platform resolves by register mnemonic; defined in the developer-zone concepts documentation.
- **Values overlay** — a domain repository's thin Helm values file that overrides the platform chart's defaults for that specific registry deployment.

## Cross-references

- Building a Registry (three-phase developer guide linked from this page)
- Anatomy of an extension (folder-by-folder breakdown of an extension repository)
- Extensions contract (specifies the classes a platform resolves by register mnemonic)
- Farmer Registry (`github.com/OpenG2P/farmer-registry`) — canonical worked example
- National Social Registry (`github.com/OpenG2P/national-social-registry`) — canonical worked example
- `openg2p-registry` Helm chart — provides all service templates, IAM/Keycloak wiring
- `openg2p/packaging` repository — centralises build, version, publish, and changelog logic

## Notes for synthesis

- The table of "what you own vs inherit" is a compact ownership model that would be valuable to capture in any entity page for the registry extension pattern.
- The deprecation warning about `openg2p_registry_extensions` aliasing in `pyproject.toml` is a migration trap worth surfacing prominently in any entity or concept page covering extension authoring.
- The page explicitly defers the how-to build steps to "Building a Registry" — this page is conceptual/architectural, not procedural.
- No version numbers are given for the platform; `RP_VERSION` is mentioned as a variable name but its current value is not stated here.
