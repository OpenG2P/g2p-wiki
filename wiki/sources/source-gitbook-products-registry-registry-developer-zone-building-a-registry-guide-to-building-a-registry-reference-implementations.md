---
title: 'Reference Implementations: Building a Registry'
type: source
slug: >-
  source-gitbook-products-registry-registry-developer-zone-building-a-registry-guide-to-building-a-registry-reference-implementations
sources:
  - >-
    gitbook/products/registry/registry/developer-zone/building-a-registry/guide-to-building-a-registry/reference-implementations.md
related:
  - entity-farmer-registry
  - entity-id-generator
  - entity-national-social-registry
  - entity-openg2p-deployment
  - entity-openg2p-helm
tags:
  - registry
  - gen2
  - developer-guide
  - reference-implementation
  - domain-extension
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 42cc807ea35676bfb941fd20149ce94737e5226347a7f90626be13ec8fe03c67
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/developer-zone/building-a-registry/guide-to-building-a-registry/reference-implementations
---
## Origin

GitBook page at `gitbook/products/registry/registry/developer-zone/building-a-registry/guide-to-building-a-registry/reference-implementations.md`, part of the OpenG2P Registry developer zone guide for building a registry.

## Summary

This page catalogues the concrete repositories that implement the Registry Gen2 extension pattern, dividing them into two categories: platform modules (not to be forked for new domain implementations) and domain extension examples (intended as working templates). The platform modules are openg2p-registry-gen2-core, openg2p-registry-gen2-apis, openg2p-registry-gen2-celery, openg2p-registry-gen2-staff-portal-ui, and openg2p-helm. The domain extension examples — farmer-registry and national-social-registry — follow an identical monorepo layout and serve as copy-and-adapt starting points. A reference table maps key implementation areas (import alias, app bootstrap, domain factory, model pattern, domain service, metadata SQL, Docker build, Helm wrapper, CI workflows) to the specific files where each pattern is demonstrated.

## Key claims

- Platform modules (gen2-core, gen2-apis, gen2-celery, gen2-staff-portal-ui, openg2p-helm) are not to be forked for new domain implementations; they are depended upon.
- `farmer-registry` and `national-social-registry` are the two published domain extension examples and are intended as working templates.
- Both domain extension repos follow an identical layout: `{variant}-extension/`, `docker/`, `helm/openg2p-{variant}/`, and path-scoped CI.
- The domain factory entry point is `register_domain/factory/g2p_register_domain_factory.py`.
- Metadata is supplied via SQL at `meta_data/register-metadata/g2p_register_definitions.sql`.
- When building a new domain registry, the implementer replaces domain models, metadata content, image names, and ID-generator keys.
- Published product docs for Farmer Registry and National Social Registry describe domain-specific models and deployment details, not the generic build process.

## Terminology introduced

- **Platform modules** — the Gen2 core repositories that provide shared infrastructure; not to be forked per domain.
- **Domain extension** — a variant-specific overlay repository that extends the platform modules for a particular registry use case.
- **Domain factory** — the Python class (`g2p_register_domain_factory.py`) that registers domain-specific models and services with the platform core.
- **Domain service** — service classes following the naming pattern `g2p_register_domain_service_*.py` that encapsulate domain business logic.
- **Metadata SQL** — a SQL file (`g2p_register_definitions.sql`) that seeds the metadata engine with domain-specific field definitions.

## Cross-references

- openg2p-registry-gen2-core (platform module, Core ORM, services, metadata engine)
- openg2p-registry-gen2-apis (platform module, Staff portal API and partner API)
- openg2p-registry-gen2-celery (platform module, Celery workers and beat producers)
- openg2p-registry-gen2-staff-portal-ui (platform module, Staff portal frontend)
- openg2p-helm (base Helm chart for the registry)
- Farmer Registry (domain extension example)
- National Social Registry (domain extension example)

## Notes for synthesis

- The page is explicitly variant-agnostic but uses farmer-registry and national-social-registry as the canonical templates. Entity pages for these two domain extensions should note they are reference implementations, not just products.
- The split between "platform modules (do not fork)" and "domain extensions (use as template)" is a key architectural constraint that entity pages for gen2 modules should carry prominently.
- The reference table of file areas (factory, service, metadata SQL, etc.) is the closest thing to a formal extension contract; entity or concept pages describing the extension pattern should point here.
