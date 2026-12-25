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
  - extension-model
  - deployment
  - architecture
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 9cd6129d0653a92ddab7c531f396f1b73d673bd2775df68a7a200bc90b4facf7
source_urls:
  - https://docs.openg2p.org/products/registry/registry/extension/extending-into-a-new-registry
---
## Origin

GitBook page at `products/registry/registry/extension/extending-into-a-new-registry.md` in the OpenG2P documentation repo.

## Summary

A domain registry (National Social Registry, Farmer Registry, etc.) is not a fork of the platform but a small repository that adds domain-specific content on top of published platform images and a shared Helm chart. The domain repository owns the extension package (domain models, schemas, services, factory), seed SQL, field-specific tests, thin Dockerfiles, a values overlay, and a ~40-line CI stub; everything else — core logic, APIs, Celery worker, UI, IAM/Keycloak wiring, build/publish pipeline — is inherited from the `openg2p-registry` chart and `openg2p-packaging`. The activation mechanism is an environment variable (`REGISTRY_EXTENSION_MODULE`) that tells the platform which installed extension module to alias at startup, allowing one base image to serve multiple domain registries without collision or uninstallation. The tradeoff for this model is that each domain registry must pin a single platform version shared by both Docker base images and the chart dependency.

## Key claims

- A domain registry is a small repository extending the platform, not a copy or fork of it.
- The domain repository owns: the extension package, seed SQL, field-specific tests, thin Dockerfiles, a values overlay, and a ~40-line CI stub.
- The platform provides: core/APIs/Celery/UI images, the `openg2p-registry` Helm chart with all service templates and IAM/Keycloak wiring, and all build/version/publish/changelog logic via `openg2p-packaging`.
- The activation mechanism is `ENV REGISTRY_EXTENSION_MODULE=openg2p_registry_<your>_extension`; the platform aliases that module into the name its factories import at startup.
- Because the reference extension ships inside the platform image, domain extensions coexist alongside it without collision.
- Do **not** alias your package onto `openg2p_registry_extensions` in `pyproject.toml` — that was the prior (deprecated) mechanism and prevents coexistence with the reference extension.
- A domain image is a `FROM` plus a `pip install`, not a full rebuild, because the base image is already runnable.
- Each domain registry must pin one platform version (`RP_VERSION`) used for both Docker base images and the chart dependency; the two must move together.
- Worked examples: Farmer Registry (Farmer + Household with land/livestock/farm-input/cooperative), Crop Sown Registry (crop seasons + Cluster register), National Social Registry (Individual + Household with socio-economic sub-registers for targeting).

## Terminology introduced

- **Extension package** — the domain-specific Python package a domain registry contributes: domain models, schemas, services, and a factory; installed alongside the platform's reference extension.
- **Reference extension** — the stub extension already bundled inside the platform's Docker images, making those images runnable standalone without a domain extension present.
- `REGISTRY_EXTENSION_MODULE` — environment variable that specifies which installed Python module the platform should alias at startup to activate a given domain extension.
- `RP_VERSION` — the pinned platform version controlling both Docker base-image tags and the chart dependency; domain registries pin this single value.
- **Values overlay** — the domain registry's thin Helm values file that overrides only domain-specific settings on top of the platform's chart defaults.
- **openg2p-packaging** — the central repository holding all build, version, publish, and changelog logic shared across domain registries; a domain repo contributes only a ~40-line CI stub.

## Cross-references

- Building a Registry (developer zone, three-phase guide from empty repository to production)
- Anatomy of an extension (folder-by-folder breakdown of a domain registry repo)
- Extensions contract (the classes the platform resolves by register mnemonic)
- Domain registry charts (deployment README section on chart pinning)
- openg2p-registry Helm chart (platform-side chart providing all service templates and IAM wiring)
- openg2p-packaging (central build/publish/changelog pipeline)
- Farmer Registry (`github.com/OpenG2P/farmer-registry`)
- Crop Sown Registry (`github.com/OpenG2P/crop-sown-registry`)
- National Social Registry (`github.com/OpenG2P/national-social-registry`)

## Notes for synthesis

The page is authoritative on the extension model's design rationale (avoid N-way drift from forking) and the current activation mechanism (`REGISTRY_EXTENSION_MODULE`), including an explicit deprecation warning against the prior `pyproject.toml` alias approach. Entity synthesis for the registry platform should capture the coexistence model and the single-pin constraint. The three named domain registry repos are concrete references worth linking to entity pages once those are written.

## Links in the source

- [openg2p-packaging](https://github.com/OpenG2P/openg2p-packaging)
- [Farmer Registry](https://github.com/OpenG2P/farmer-registry)
- [Crop Sown Registry](https://github.com/OpenG2P/crop-sown-registry)
- [National Social Registry](https://github.com/OpenG2P/national-social-registry)
