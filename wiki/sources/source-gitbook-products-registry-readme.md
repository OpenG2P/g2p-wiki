---
title: Registry Product README (GitBook)
type: source
slug: source-gitbook-products-registry-readme
sources:
  - gitbook/products/registry/README.md
related: []
tags:
  - registry
  - platform
  - farmer-registry
  - national-social-registry
  - functional-registry
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: 8a5d617449e2a0837a8d5da42780dfe05775bda758c42bfaa1c84955df9b9f5c
source_urls:
  - 'https://docs.openg2p.org/latest/products/registry'
---
## Origin

GitBook documentation page at `gitbook/products/registry/README.md` — the top-level landing page for the OpenG2P Registry product family.

## Summary

OpenG2P Registry is an open-source platform for building functional registries (not mere databases) of individuals, non-human entities, and groups, designed as digital public infrastructure. A single deployment can host multiple named Registers (Individual, Household, Farmer, etc.), each governed by change-management workflows, version history, consent-aware data sharing, and a metadata-driven UI. The platform ships a runnable reference registry and is itself installable. Domain-specific registries — Social, Farmer, Disability, etc. — are thin extensions on top of the platform rather than forks, so all share one codebase, one Helm chart, and one set of images. The repositories are now developed on GitLab.

## Key claims

- OpenG2P Registry is described as a platform for building functional registries, not just databases.
- A single deployment hosts one or more Registers (Individual, Household, Farmer, and others).
- Registers are governed by change-management workflows, version history, consent-aware data sharing, and a metadata-driven UI.
- Domain registries (Social, Farmer, etc.) are thin extensions on the platform — not forks — and share one codebase, one Helm chart, and one image set.
- The three main repositories are `registry-platform`, `national-social-registry`, and `farmer-registry`, all now on GitLab.
- The Farmer Registry adds agricultural domain model data: farm, land, crop, livestock, and cooperative data.
- The National Social Registry targets social protection with socio-economic data used to target and enrol programmes.

## Terminology introduced

- **Functional registry** — a registry designed as digital public infrastructure, distinct from a plain database; implies governance, versioning, and interoperability features.
- **Register** — a named dataset within a Registry deployment (e.g., Individual, Household, Farmer); a deployment may host multiple Registers.
- **Extension** — the pattern by which a domain registry adds only its domain model, seed data, tests, and a thin values overlay on top of the platform, without forking.
- **Registry Platform** (`registry-platform`) — the base installable platform all domain registries extend.

## Cross-references

- OpenG2P Registry Platform (`registry-platform` repository)
- National Social Registry (`national-social-registry` repository)
- Farmer Registry (`farmer-registry` repository)
- Registry Deployment and Extension (sub-section referenced for how the platform/extension model works)
- Registry Use Case Implementation (referenced for building a custom registry on the platform)

## Notes for synthesis

- The note that repositories have moved to GitLab is significant for any entity page tracking source locations; GitHub URLs mentioned in the hint may be stale redirects or mirrors.
- The distinction between "platform" and "extension" is the core architectural claim; entity pages for Social Registry and Farmer Registry should reflect that they carry only a thin domain layer, not a full independent codebase.
- The source is an overview/landing page with minimal technical depth; deeper content is in child pages (`registry/README.md`, `farmer-registry/README.md`, `national-social-registry/README.md`).
