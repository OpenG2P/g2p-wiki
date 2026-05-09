---
title: Registry Gen2 Architecture
type: concept
slug: concept-registry-gen2-architecture
sources:
  - raw/repos/openg2p-registry-gen2-core/README.md
  - raw/repos/openg2p-registry-gen2-apis/README.md
  - raw/repos/openg2p-registry-gen2-deployment/README.md
  - >-
    raw/repos/openg2p-registry-gen2-deployment/charts/openg2p-registry/Chart.yaml
  - raw/repos/farmer-registry/README.md
  - raw/repos/national-social-registry/README.md
related:
  - comparison-registry-gen2-components
  - comparison-domain-registry-instantiations
  - concept-openg2p-modules
  - concept-openg2p-deployment
  - concept-g2p-rpc-envelope
  - concept-async-processing-celery
  - entity-openg2p-registry-gen2-core
  - entity-openg2p-registry-gen2-apis
tags:
  - registry
  - gen2
  - architecture
  - polyrepo
  - thin-wrapper
  - extension-point
created: 2026-05-09T00:00:00.000Z
updated: 2026-05-09T00:00:00.000Z
confidence: high
source_urls:
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-core/blob/825743f3e915676030502ecfd7082f0f34ca83f6/README.md
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-apis/blob/cab0a3af4061d5223bb42795706ccad7856b095b/README.md
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-deployment/blob/a535f89e8ec52b9d62fcc5fca40b91d42a814a4c/README.md
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-deployment/blob/a535f89e8ec52b9d62fcc5fca40b91d42a814a4c/charts/openg2p-registry/Chart.yaml
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/c5e4dfa9caa5338ea31f80ff250b96965bbd66cd/README.md
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/5de12bb1438dadcf22bd383101cb0c53c40e19e3/README.md
---
## Definition

Registry Gen2 is a polyrepo platform built on two architectural principles: (1) the generic registry engine and domain-specific configuration must be independently versioned; and (2) long-running data processing must be asynchronous and staged. The platform splits into a shared infrastructure cluster (seven repos: core, APIs, Celery, deployment, standards, staff portal UI, UI widgets) that forms the base, and thin-wrapper repositories (Farmer Registry, NSR, and future national contexts) that contribute only domain-specific data models, Docker images, and Helm value overrides. This design allows a new national deployment to be stood up by creating one Python extension package and one wrapper Helm chart — without touching the base platform at all.

## Where it appears

- [[comparison-registry-gen2-components]] — how the seven base repos fit together and what each owns
- [[comparison-domain-registry-instantiations]] — how Farmer Registry and NSR instantiate the platform via thin wrappers
- [[entity-openg2p-registry-gen2-core]] — the staged ingestion pipeline at the centre of the architecture
- [[entity-openg2p-registry-gen2-apis]] — the HTTP controller layer with four distinct audience-facing surfaces
- [[entity-openg2p-registry-gen2-deployment]] — the Helm umbrella chart
- [[source-gitbook-products-registry-registry-use-case-implementation]] — use case implementation guide for the registry

## Variants and decisions

**Why polyrepo?** Domain-specific registries (Farmer, NSR) get independent release cadences and independent semantic versioning. Alternatives explicitly rejected: a single chart with `values-nsr.yaml` (no per-variant chart versioning), variant `if` branches inside base chart templates (couples all variants to the base release cycle), and a mono-repo with per-chart tags (breaks the branch-name-equals-version convention) ([[entity-national-social-registry]]).

**The five-service canonical topology** (staff-portal-api, partner-api, bene-portal-api, celery-beat, celery-worker) is defined once in the base Helm chart. Every domain-specific wrapper inherits this topology; domain customisation happens at the image and config layers, not the template layer.

**Asynchronous staged ingestion** is first-class: the Partner API is write-and-forget (raw staging only), and the two-stage Beat+Worker pipeline runs asynchronously. This keeps HTTP response latency predictable and allows each pipeline stage to be independently scaled and throttled ([[entity-openg2p-registry-gen2-core]]).

**The `data_model` extension point**: A single `POST /partner/ingest_data` endpoint accepts any partner's payload. The `?data_model=` query parameter selects the classification, enrichment, and Jinja template pipeline to apply. New data models are configured via database records (`IncomingModelSignaturePatterns`, `IncomingPayloadEnricher`, `IncomingTemplate`) rather than code — operators add new partner integrations without deploying new API code ([[entity-openg2p-registry-gen2-core]], [[entity-openg2p-registry-gen2-apis]]).

**The JSON widget schema extension point**: Staff portal forms are rendered from stored `SectionConfig` JSON documents by the `@openg2p/registry-widgets` library. Registry administrators reconfigure form layouts by editing a JSON document — no frontend deployment required. The `SectionBuilder` dual-panel tool ships inside the library for authoring these configurations ([[entity-openg2p-registry-gen2-ui-widgets]]).

**The core/APIs boundary**: `openg2p-registry-gen2-core` owns all business logic and database schema; `openg2p-registry-gen2-apis` is a stateless HTTP translation layer. This boundary ensures the four API surfaces (staff, partner, bene, agency) always see a consistent version of the domain logic — no per-surface business logic drift.

## Related concepts

- [[concept-openg2p-modules]]
- [[concept-openg2p-deployment]]
- [[concept-g2p-rpc-envelope]]
- [[concept-async-processing-celery]]
- [[concept-openg2p-interoperability]]
- [[comparison-registry-gen2-components]]
- [[comparison-domain-registry-instantiations]]
