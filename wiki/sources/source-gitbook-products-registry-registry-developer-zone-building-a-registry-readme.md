---
title: Building a Registry — Developer Zone Overview
type: source
slug: >-
  source-gitbook-products-registry-registry-developer-zone-building-a-registry-readme
sources:
  - >-
    gitbook/products/registry/registry/developer-zone/building-a-registry/README.md
related: []
tags:
  - registry
  - developer
  - implementation
  - phases
  - extension
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: high
source_hash: b0e4811c4748a70aea83e2c962716214ad35c29689b29eab5961cd8fddaee211
source_urls:
  - >-
    https://docs.openg2p.org/products/registry/registry/developer-zone/building-a-registry
---
## Origin

GitBook page at `gitbook/products/registry/registry/developer-zone/building-a-registry/README.md` — the landing page for the "Building a Registry" section of the OpenG2P Registry developer zone.

## Summary

This page is the entry point for implementers taking a new registry from zero to production on the OpenG2P Registry Platform. It defines a three-phase path (Build → Sandbox → Production), establishes the extension-not-fork principle, lists prerequisites, maps which platform conventions are inherited versus which the implementer must uphold, and points to reference material and four worked example registries. The Farmer Registry (`develop` branch) is designated as the canonical reference implementation.

## Key claims

- The implementer's path is split into three sequential phases: **1. Build your registry** (domain modelling, extension code, images and chart — no cluster needed until end), **2. Run it in a sandbox** (install with demo data, dashboards, maps; pass sanity suite), **3. Go to production** (install empty, with real country pack, all demo switches off).
- The platform publishes runnable images and a Helm chart; a registry adds only its domain on top. Implementers must not copy platform code, templates, or CI — that is characterised as "the old model."
- Prerequisites before starting: domain model on paper, GitHub repository with GitHub Actions, access to an OpenG2P environment with commons-services (Phase 2 onwards), and a country pack.
- All OpenG2P services follow the conventions in "Creating a New Platform Service," covering naming, IAM separation, Keycloak clients and roles, AWE, audit, one Helm chart, versioning/CI, `questions.yaml`, the Rancher catalogue, sanity tests, uninstall script, and docs in GitBook.
- For a registry extension, most platform conventions are **inherited** (backend on `openg2p-fastapi-common`, Keycloak clients and roles, non-root images, sanity suite, idempotent migrations). The implementer's own responsibilities are: naming derived from one slug, IAM registration description, pin discipline (`RP_VERSION` and chart dependency move together), idempotent seed SQL in `meta_data/`, a clean uninstall script, and docs in GitBook.
- The nuance checklist in "Creating a New Platform Service" calls out AWE opt-in, fail-closed partner-key fetch, and `TEST_`-tagged data as the items new registries most commonly get wrong.
- Four worked example registries are provided: Farmer Registry (two registers — Farmer + Household — recommended starting point), Crop Sown Registry (activity register, append-only), National Social Registry (Individual + Household with socio-economic sub-registers), Disability Registry (single register, eight sub-registers, built to SPDCI Disability Registry data objects).
- A registry with a single register is explicitly stated to be a normal shape requiring no special handling; the prevalence of two-register examples does not imply a household register is mandatory.

## Terminology introduced

- **Register** — a subject-level data store within a registry (e.g., Farmer register, Household register); distinct from the registry as a whole.
- **Extension** / **extension package** — the layer an implementer writes on top of platform images and chart to add their domain; the unit of customisation.
- **Activity register** — an append-only register that records events/activities rather than maintaining current state (e.g., crop season records in Crop Sown Registry).
- **Country pack** — the geography and reference dataset bundle that a registry carries; either a real country pack or the sample one.
- **`RP_VERSION`** — the platform version pin that must move together with the chart dependency.
- **Section screen** — a UI construct in the staff portal where fields (widgets) are arranged; referenced in context of the Widget Reference.
- **Base models** — the platform-provided SQLAlchemy/Pydantic models that an extension builds on.
- **`meta_data/`** — directory in an extension package containing seed SQL that is re-run on every upgrade (must be idempotent).
- **Sanity suite** — the platform-provided smoke check tests that run on every install and upgrade, independent of extension fields.

## Cross-references

- Build your registry (Phase 1) — `build-your-registry.md`
- Run in a sandbox (Phase 2) — `run-in-a-sandbox.md`
- Go to production (Phase 3) — `go-to-production.md`
- Creating a New Platform Service — `platform/platform-services/creating-a-new-service.md`
- Anatomy of an extension — `anatomy-of-an-extension.md`
- Contracts that fail silently — `contracts-that-fail-silently.md`
- Widget Reference — registry design / UI engineering design
- Registry concepts (register, section, tab, change request vocabulary) — `concepts.md`
- Extension overview (how the platform is packaged) — `extension/README.md`
- Farmer Registry — GitHub `OpenG2P/farmer-registry`, `develop` branch
- Crop Sown Registry — GitHub `OpenG2P/crop-sown-registry`
- National Social Registry — GitHub `OpenG2P/national-social-registry`
- Disability Registry — GitHub `OpenG2P/disability-registry`

## Notes for synthesis

- This is a landing/overview page; substantive implementation details live in the three phase sub-pages and the reference pages it links to. Any entity or playbook page for the Registry Platform should treat this as a structural index, not a primary facts source.
- The explicit statement that household registers are not mandatory is worth surfacing in any registry concept page, since the worked examples could otherwise mislead.
- The inherited-vs-owned table is a useful input for characterising the boundary between platform responsibilities and implementer responsibilities in an entity page for the Registry Platform.
- The "nuance checklist" items (AWE opt-in, fail-closed partner-key fetch, `TEST_`-tagged data) are flagged as the most common failure modes for new registries — worth propagating to any playbook covering registry commissioning.

## Links in the source

- [Farmer Registry, develop branch](https://github.com/OpenG2P/farmer-registry/tree/develop)
- [Source](https://github.com/OpenG2P/crop-sown-registry)
- [Source](https://github.com/OpenG2P/national-social-registry)
- [Source](https://github.com/OpenG2P/disability-registry)
