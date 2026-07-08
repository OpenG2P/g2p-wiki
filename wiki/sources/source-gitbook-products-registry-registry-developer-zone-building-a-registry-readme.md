---
title: Building a Registry — Developer Zone README
type: source
slug: >-
  source-gitbook-products-registry-registry-developer-zone-building-a-registry-readme
sources:
  - >-
    gitbook/products/registry/registry/developer-zone/building-a-registry/README.md
related:
  - entity-farmer-registry
  - entity-openg2p-deployment
tags:
  - registry
  - developer-zone
  - extensibility
  - domain-registry
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: low
source_hash: 7cb8c1897d3e9cc5fa3fff5421d723d11135963e48771ceb30a1042a23f5b1fb
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/developer-zone/building-a-registry
---
## Origin

GitBook page at `gitbook/products/registry/registry/developer-zone/building-a-registry/README.md` — the index page for the "Building a Registry" developer section.

## Summary

This page is a navigation index for the developer-zone section on building domain-specific registries. It states that OpenG2P Registry is a domain-agnostic core, and that domain-specific registries (Farmer, Vehicle, Health Worker, etc.) are created by extending the core with domain-specific ORM models, Pydantic schemas, and metadata configuration. The page links to three sub-pages: a concepts section, a step-by-step guide, and a deployment design page.

## Key claims

- OpenG2P Registry is described as "domain-agnostic core."
- Domain-specific registries are built by extending the core with domain-specific ORM models, Pydantic schemas, and metadata configuration.
- The developer zone for building a registry comprises three sub-sections: concepts, a guide to building a registry, and deployment design.

## Terminology introduced

- **Domain-agnostic core** — the characterisation of OpenG2P Registry as a generic foundation that can be specialised for any domain.
- **Domain-specific registry** — a registry for a specific subject area (Farmer, Vehicle, Health Worker, etc.) built by extending the core.

## Cross-references

- OpenG2P Registry core
- Farmer Registry (cited as example domain)
- Vehicle Registry (cited as example domain)
- Health Worker Registry (cited as example domain)

## Notes for synthesis

This is a thin index page with no substantive content of its own; all detail lives in the linked sub-pages (`concepts/`, `guide-to-building-a-registry.md`, `deployment-design.md`). Confidence is `low` because the page itself contains only a one-sentence description and navigation links — the linked child pages are the authoritative sources for the extension pattern.
