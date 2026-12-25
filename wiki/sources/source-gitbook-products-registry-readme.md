---
title: Registry — Product README
type: source
slug: source-gitbook-products-registry-readme
sources:
  - gitbook/products/registry/README.md
related: []
tags:
  - registry
  - platform
  - functional-registry
  - extension
  - social-registry
  - farmer-registry
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 2f19e55264384d1382aa0e422d1184160feaf07eb4d2561ae6ff564837ead7ff
source_urls:
  - https://docs.openg2p.org/products/registry
---
## Origin

GitBook page at `gitbook/products/registry/README.md` — the top-level README for the OpenG2P Registry product section.

## Summary

OpenG2P Registry is an open-source platform for building **functional registries** — governed, versioned, consent-aware data stores — covering individuals, non-human entities, and groups, designed to slot into a country's digital public infrastructure. A single deployment hosts one or more typed **Registers** (Individual, Household, Farmer, etc.), each with change-management workflows, version history, consent-aware data sharing, and a metadata-driven UI. The platform ships as a runnable reference registry, and domain registries (national social, farmer, disability) are thin **extensions** on top of it rather than forks, meaning all share one codebase, one Helm chart, and one image set. The active repositories are `registry-platform`, `national-social-registry`, and `farmer-registry`.

## Key claims

- OpenG2P Registry is explicitly described as a platform for functional registries, not mere databases.
- A single deployment hosts one or more named Registers; each Register type (Individual, Household, Farmer, …) is a configuration of the same platform, not a separate product.
- Each Register is governed by change-management workflows, version history, consent-aware data sharing, and a metadata-driven UI — these are platform-level capabilities, not add-ons.
- The platform is itself installable and ships a runnable reference registry out of the box.
- Domain registries (social, farmer, disability) extend the platform by adding only domain model, seed data, tests, and a thin values overlay — they do not fork the codebase.
- All domain registries share one codebase, one Helm chart, and one set of container images with the platform.
- The active repositories are `registry-platform`, `national-social-registry`, and `farmer-registry`, flagged as now living on GitLab (though the links in the source point to github.com/OpenG2P).

## Terminology introduced

- **Functional registry** — a registry with governance workflows, version history, and consent-aware data sharing, as opposed to a plain database or list.
- **Register** — a named, typed registry instance hosted within a single platform deployment (e.g., Individual Register, Household Register, Farmer Register).
- **Extension** — the pattern by which a domain registry (farmer, social, disability) is built: a thin overlay on the platform adding only domain-specific model, seed data, and configuration, with no fork of the core codebase.

## Cross-references

- registry-platform repository
- national-social-registry repository
- farmer-registry repository
- Extension documentation (registry/extension/README.md)
- Building a registry documentation (registry/developer-zone/building-a-registry/README.md)

## Notes for synthesis

- The source contains a hint labelled "New home: GitLab" but the three repository links all resolve to `github.com/OpenG2P` — this is likely a documentation error (label says GitLab, URLs say GitHub). Entity synthesis should verify the actual hosting location before recording it authoritatively.
- The source is a brief orientation page; the Extension and Building a registry sub-documents will carry the structural and procedural detail needed for entity and playbook pages.
- No version or release numbers are mentioned; the platform is described generically.

## Links in the source

- [registry-platform](https://github.com/OpenG2P/registry-platform)
- [national-social-registry](https://github.com/OpenG2P/national-social-registry)
- [farmer-registry](https://github.com/OpenG2P/farmer-registry)
