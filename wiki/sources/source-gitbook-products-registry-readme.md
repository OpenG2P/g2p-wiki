---
title: Registry — Product README
type: source
slug: source-gitbook-products-registry-readme
sources:
  - gitbook/products/registry/README.md
related: []
tags:
  - registry
  - functional-registry
  - platform
  - extension
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: high
source_hash: 87c9ee783ea148e989ed1e0b8a5acee0801613f5d2ddb8cc73dc283db0167267
source_urls:
  - 'https://docs.openg2p.org/products/registry'
---
## Origin

GitBook documentation page at `gitbook/products/registry/README.md`, serving as the top-level introduction to the OpenG2P Registry product.

## Summary

OpenG2P Registry is an open-source platform for building functional registries of individuals, non-human entities, and groups, intended to fit into a country's digital public infrastructure (DPI). A single deployment can host multiple named Registers (Individual, Household, Farmer, etc.), each governed by change-management workflows, version history, consent-aware data sharing, and a metadata-driven UI. The platform ships as a runnable reference registry; domain-specific registries (social, farmer, disability) are thin extensions on top of the platform rather than forks, meaning they share one codebase, one Helm chart, and one set of container images. The two named domain registries — National Social Registry and Farmer Registry — each add only their domain model, seed data, tests, and a thin Helm values overlay.

## Key claims

- OpenG2P Registry is described as a "functional registry platform," not merely a database, emphasising workflow and governance capabilities.
- A single deployment can host one or more **Registers** (Individual, Household, Farmer, etc.).
- Each Register has: change-management workflows, version history, consent-aware data sharing, and a metadata-driven UI.
- The platform is itself installable and ships a runnable reference registry out of the box.
- Domain registries (social, farmer, disability) are extensions of the platform, not forks — they share the platform codebase, Helm chart, and images.
- National Social Registry (`national-social-registry`) and Farmer Registry (`farmer-registry`) are explicitly named as domain-specific extensions.
- The core platform repository is `registry-platform` on GitHub (github.com/OpenG2P/registry-platform).
- Each domain-registry extension adds only: domain model, seed data, tests, and a thin Helm values overlay.
- Further documentation on how extensions work is available in the `registry/extension/README.md` page; a developer guide for building a custom registry is at `registry/developer-zone/building-a-registry/README.md`.

## Terminology introduced

- **Functional registry** — a registry that is more than a database; includes change-management workflows, version history, consent-aware data sharing, and a metadata-driven UI.
- **Register** — a named, governed dataset hosted within a Registry deployment (e.g., Individual Register, Household Register, Farmer Register).
- **Registry platform** — the installable base layer (`registry-platform`) from which all domain registries are extended.
- **Extension** — a domain-specific overlay on top of the registry platform; adds domain model, seed data, tests, and Helm values without forking the platform.

## Cross-references

- `registry-platform` repository (GitHub: OpenG2P/registry-platform)
- `national-social-registry` repository (GitHub: OpenG2P/national-social-registry)
- `farmer-registry` repository (GitHub: OpenG2P/farmer-registry)
- Registry Extension documentation (`registry/extension/README.md`)
- Building a Registry developer guide (`registry/developer-zone/building-a-registry/README.md`)

## Notes for synthesis

- The description explicitly frames OpenG2P Registry as DPI-fit infrastructure, which is relevant to any concept page on digital public infrastructure or G2P stack positioning.
- The extension pattern (platform + thin overlay = domain registry) is architecturally significant and should be captured in an entity page for `registry-platform` and in a concept page for the extension mechanism.
- No versioning or release information is present; confidence on deployment specifics (Helm chart name, image tags) is limited to what can be inferred from the repos.
- The page refers to downstream GitBook pages (`registry/extension/README.md`, `registry/developer-zone/building-a-registry/README.md`) that should be ingested to fully characterise the extension mechanism.

## Links in the source

- [registry-platform](https://github.com/OpenG2P/registry-platform)
- [national-social-registry](https://github.com/OpenG2P/national-social-registry)
- [farmer-registry](https://github.com/OpenG2P/farmer-registry)
