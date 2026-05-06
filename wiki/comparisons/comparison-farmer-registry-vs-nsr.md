---
title: Farmer Registry vs National Social Registry — Comparison
type: comparison
slug: comparison-farmer-registry-vs-nsr
sources:
  - raw/repos/farmer-registry/README.md
  - raw/repos/farmer-registry/helm/openg2p-farmer-registry/Chart.yaml
  - raw/repos/farmer-registry/helm/openg2p-farmer-registry/values.yaml
  - raw/repos/farmer-registry/helm/openg2p-farmer-registry/questions.yaml
  - raw/repos/national-social-registry/README.md
  - raw/repos/national-social-registry/helm/openg2p-nsr/Chart.yaml
  - raw/repos/national-social-registry/helm/openg2p-nsr/values.yaml
  - raw/repos/national-social-registry/helm/openg2p-nsr/questions.yaml
  - source-gitbook-products-registry-farmer-registry
  - source-gitbook-products-registry-national-social-registry
related:
  - entity-farmer-registry
  - entity-national-social-registry
  - concept-registry-thin-wrapper-pattern
  - concept-functional-id-generation
  - concept-registry-gen2-architecture
tags:
  - farmer-registry
  - nsr
  - comparison
  - domain-registry
  - thin-wrapper
created: 2026-05-06T00:00:00.000Z
updated: 2026-05-06T00:00:00.000Z
confidence: high
source_urls:
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/c5e4dfa9caa5338ea31f80ff250b96965bbd66cd/README.md
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/c5e4dfa9caa5338ea31f80ff250b96965bbd66cd/helm/openg2p-farmer-registry/Chart.yaml
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/c5e4dfa9caa5338ea31f80ff250b96965bbd66cd/helm/openg2p-farmer-registry/values.yaml
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/c5e4dfa9caa5338ea31f80ff250b96965bbd66cd/helm/openg2p-farmer-registry/questions.yaml
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/5de12bb1438dadcf22bd383101cb0c53c40e19e3/README.md
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/5de12bb1438dadcf22bd383101cb0c53c40e19e3/helm/openg2p-nsr/Chart.yaml
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/5de12bb1438dadcf22bd383101cb0c53c40e19e3/helm/openg2p-nsr/values.yaml
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/5de12bb1438dadcf22bd383101cb0c53c40e19e3/helm/openg2p-nsr/questions.yaml
  - null
  - null
---
## Purpose

This page answers: *how do the Farmer Registry and the National Social Registry differ, and what does the comparison reveal about the thin-wrapper pattern and its variation space?*

## Cluster

- [[entity-farmer-registry]] — agricultural social-protection registry; targets farmers, households, and farm-related assets; built on the OpenG2P Registry Gen2 platform with a `farmer-extension/` Python package
- [[entity-national-social-registry]] — country-level socioeconomic registry; targets poor and vulnerable individuals and households; built on the same platform with an `nsr-extension/` Python package; explicitly described as the "prototype" (canonical worked example) of the pattern

## How they fit together

Both entities apply the [[concept-registry-thin-wrapper-pattern]] identically: a separate repo declares `openg2p-registry` (base chart `0.0.0-develop`) as a Helm subchart dependency, supplies domain-branded Docker images (built from domain-specific Python extension packages), and overrides only `idgenerator.idTypes` in the Helm values. Neither wrapper adds Kubernetes templates, new services, or infrastructure configuration beyond what the base chart provides. Their version lifecycles are linked: both track `0.0.0-develop` on `develop` branches and drop the `-develop` suffix in lockstep with the base chart on release. At runtime they produce identical deployment topologies (five services + one db-seed job).

## Distinctions

| Dimension | Farmer Registry | National Social Registry |
|---|---|---|
| **Domain** | Agricultural social protection | National socioeconomic population database |
| **Extension package** | `farmer-extension/` | `nsr-extension/` |
| **Primary domain objects** | Farmer, Household, Land, Crop, Livestock, Farm Inputs, Membership | Individual, Household |
| **Registers exposed** | Farmer Register, Household Register | Individual Register, Household Register |
| **Individual ID type** | `farmer` — 12-digit | `individual` — 12-digit |
| **Household ID type** | `household` — 10-digit | `household` — 10-digit |
| **Spurious inherited ID type** | None | `farmer` (inherited from base chart defaults; harmless at runtime) |
| **Sample data volume** | Not quantified in sources | 5 demo households, 15 demo individuals |
| **Programme focus** | Agricultural subsidy / input distribution | Multi-programme social-protection targeting |
| **Described as "prototype"** | No | Yes — NSR README explicitly describes it as the canonical worked example of the wrapper pattern |
| **Rancher certification** | Yes (`catalog.cattle.io/certified: partner`) | Yes (same annotation) |

**Domain model depth** — the Farmer Registry's domain model is richer (7 entity types vs 2 for NSR). This reflects that agricultural programmes track physical assets (land parcels, livestock, crops) in addition to the persons enrolled. NSR, by contrast, focuses on socioeconomic identity — it is a population registry, not an assets registry.

**The `farmer` id-type in NSR** — NSR inherits a `farmer` id-type entry from the base chart's default `idTypes` map because Helm 3's map-merge semantics cannot delete a parent key via subchart override. This is a known limitation documented in the NSR README. The entry is harmless because NSR never issues IDs of type `farmer`, but it may cause confusion in the Rancher UI's ID-type picker.

## Open questions

- **Cross-registry search** — whether the DCI sync-search endpoint (`POST /dci/registry/sync/search`) is configured differently between Farmer Registry and NSR deployments is not documented. Both inherit the partner API surface from the base chart; whether they expose different data models in search results depends on their `IncomingModelSemanticPatterns` configuration.
- **Extension package depth** — the structural files for `farmer-extension/` and `nsr-extension/` were not included in the ingested snapshot. The number of SQLAlchemy models, migration files, and domain services in each package is therefore unconfirmed.
- **Upgrade path divergence** — if a country deploys a customised version of either wrapper (adding local fields to the extension package), upgrading the base chart becomes a manual merge operation. Neither README documents a recommended upgrade path for customised instances.
