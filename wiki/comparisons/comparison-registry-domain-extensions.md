---
title: Registry Domain Extensions — Farmer Registry vs National Social Registry
type: comparison
slug: comparison-registry-domain-extensions
sources:
  - raw/repos/farmer-registry/README.md
  - raw/repos/farmer-registry/helm/openg2p-farmer-registry/Chart.yaml
  - raw/repos/farmer-registry/helm/openg2p-farmer-registry/values.yaml
  - raw/repos/farmer-registry/helm/openg2p-farmer-registry/questions.yaml
  - raw/repos/national-social-registry/README.md
  - raw/repos/national-social-registry/helm/openg2p-nsr/Chart.yaml
  - raw/repos/national-social-registry/helm/openg2p-nsr/values.yaml
  - raw/repos/national-social-registry/helm/openg2p-nsr/questions.yaml
related:
  - concept-registry-extension-pattern
  - concept-registry-gen2-architecture
  - concept-openg2p-releases
  - entity-farmer-registry
  - entity-national-social-registry
  - entity-openg2p-registry-gen2-deployment
tags:
  - registry
  - comparison
  - farmer-registry
  - nsr
  - extension-pattern
  - domain
  - helm
created: 2026-05-07T00:00:00.000Z
updated: 2026-05-07T00:00:00.000Z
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
---
## Purpose

This comparison answers: given two known instantiations of the Registry Extension Pattern — the Farmer Registry and the National Social Registry — what do they share structurally, how do their domain models differ, and what does the comparison reveal about the pattern's constraints and flexibility?

## Cluster

- **[[entity-farmer-registry]]** — domain-specific registry for agricultural social protection programmes; extends Registry Gen 2 with seven domain entity types (Farmer, Household, Land, Crop, Livestock, Farm Inputs, Membership); two ID types (`farmer` 12-digit, `household` 10-digit).
- **[[entity-national-social-registry]]** — country-level social registry for social protection targeting; extends Registry Gen 2 with Individual and Household domain models; two ID types (`individual` 12-digit, `household` 10-digit); self-described as the canonical "prototype" of the extension pattern.

## How they fit together

Both repositories follow the same structural template derived from the base `openg2p-registry` pattern:

1. A Python extension package (`farmer-extension/` or `nsr-extension/`) containing SQLAlchemy models, Pydantic schemas, domain services, and seed SQL for the domain.
2. A Helm wrapper chart that declares `openg2p-registry` as a subchart and overrides image repositories and `idgenerator.idTypes` configuration.
3. The same five runtime services: staff-portal-api, partner-api, staff-portal-ui, celery (beat+worker in a single image), db-seed Job.
4. The same versioning convention: `0.0.0-develop` on the `develop` branch, dropping to a numbered release in lockstep with the base chart.
5. The same known Helm map-merge issue: both inherit a spurious `farmer` ID type entry from the base chart's default `idTypes` map.

Neither extension modifies the base chart's Kubernetes templates, RBAC, ingress rules, or resource defaults — all infrastructure comes from the base unchanged.

## Distinctions

| Aspect | Farmer Registry | National Social Registry |
|---|---|---|
| Programme domain | Agricultural social protection | Country-level social protection targeting |
| Primary entities | Farmer, Household, Land, Crop, Livestock, Farm Inputs, Membership | Individual, Household |
| Primary ID type | `farmer` (12 digits) | `individual` (12 digits) |
| Shared ID type | `household` (10 digits) | `household` (10 digits) |
| Extension package | `farmer-extension/` | `nsr-extension/` |
| Sample data bundled | Yes (toggled by `loadSampleData` flag) | Yes: 5 households, 15 individuals, supporting rows |
| Documented purpose | Agricultural programme targeting and delivery | National social registry prototype |
| Canonical status | Domain-specific product | Canonical worked example of the extension pattern |
| Architectural rationale documented | Minimal (README is brief) | Explicit: rejects four alternatives with rationale |
| Rancher catalog annotation | Not confirmed in ingested files | `catalog.cattle.io` `partner` certification annotation present |

**Notable asymmetry**: NSR explicitly documents and justifies the separate-repo architectural choice, rejecting four alternatives with explicit rationale. The Farmer Registry README is notably sparse on architectural rationale. This suggests NSR was designed as the reference implementation first, with the Farmer Registry following the established pattern without re-litigating the design decisions.

**Domain model depth**: The Farmer Registry domain model is more complex (7 entity types) than NSR's visible model (2 types). Whether this reflects agriculture's inherent complexity or a later-generation, more feature-rich implementation is not determinable from the ingested structural files alone.

## Open questions

- NSR describes itself as a "prototype." Is the Farmer Registry a production instance of the pattern, or is it also in prototype/pilot status?
- The Python extension packages (`farmer-extension/src/` and `nsr-extension/src/`) were not included in the ingested structural snapshot. Do the migration files reveal additional entity types or relationships not captured in the READMEs?
- Are there other Registry domain extensions in the OpenG2P ecosystem not yet ingested — for example, a school registry, health registry, or urban beneficiary registry?
- Both registries use `household` (10-digit) as a shared ID type. Is the `household` entity and its relationship to individuals/farmers defined in the base `openg2p-registry` platform, or must each extension define it independently?
