---
title: Registry Gen2 Domain Variants — Farmer Registry vs National Social Registry
type: comparison
slug: comparison-registry-gen2-domain-variants
sources:
  - raw/repos/national-social-registry/README.md
  - raw/repos/national-social-registry/helm/openg2p-nsr/Chart.yaml
  - raw/repos/national-social-registry/helm/openg2p-nsr/values.yaml
  - raw/repos/national-social-registry/helm/openg2p-nsr/questions.yaml
  - raw/repos/farmer-registry/README.md
  - raw/repos/farmer-registry/helm/openg2p-farmer-registry/Chart.yaml
  - raw/repos/farmer-registry/helm/openg2p-farmer-registry/values.yaml
  - raw/repos/farmer-registry/helm/openg2p-farmer-registry/questions.yaml
related:
  - concept-registry-gen2-extension-pattern
  - entity-farmer-registry
  - entity-national-social-registry
  - entity-openg2p-registry-gen2-deployment
tags:
  - comparison
  - registry
  - farmer-registry
  - nsr
  - domain-variant
  - helm
  - wrapper-chart
created: 2026-05-08T00:00:00.000Z
updated: 2026-05-08T00:00:00.000Z
confidence: high
source_urls:
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/5de12bb1438dadcf22bd383101cb0c53c40e19e3/README.md
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/5de12bb1438dadcf22bd383101cb0c53c40e19e3/helm/openg2p-nsr/Chart.yaml
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/5de12bb1438dadcf22bd383101cb0c53c40e19e3/helm/openg2p-nsr/values.yaml
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/5de12bb1438dadcf22bd383101cb0c53c40e19e3/helm/openg2p-nsr/questions.yaml
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/c5e4dfa9caa5338ea31f80ff250b96965bbd66cd/README.md
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/c5e4dfa9caa5338ea31f80ff250b96965bbd66cd/helm/openg2p-farmer-registry/Chart.yaml
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/c5e4dfa9caa5338ea31f80ff250b96965bbd66cd/helm/openg2p-farmer-registry/values.yaml
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/c5e4dfa9caa5338ea31f80ff250b96965bbd66cd/helm/openg2p-farmer-registry/questions.yaml
---
## Purpose

This page answers: *What is the difference between the Farmer Registry and the National Social Registry, and how do they both relate to the base Registry Gen2 platform?* It is the reference for anyone choosing between these two patterns or instantiating a new domain variant.

## Cluster

- [[entity-farmer-registry]] — Registry Gen2 instantiation for agricultural social-protection programmes; domain model covers farmers, households, land, crops, livestock, farm inputs, and membership
- [[entity-national-social-registry]] — Registry Gen2 instantiation for national social protection; domain model covers individuals and households; described in its own README as "the canonical prototype" of the wrapper pattern
- [[entity-openg2p-registry-gen2-deployment]] — the base `openg2p-registry` Helm chart that both variants wrap; owns all infrastructure templates, API surface, auth, async processing

## How they fit together

Both the Farmer Registry and NSR are thin wrappers built on the same base:

1. **Python extension package**: Each variant provides a `<domain>-extension/` Python package loaded into the same running processes as the base platform. This package adds domain-specific SQLAlchemy models, Pydantic schemas, domain services, and seeded SQL configuration. The base platform's API surface is extended at runtime by loading these domain packages — no separate HTTP processes are added.

2. **Helm wrapper chart**: Each variant has its own Helm chart in its own repository that declares `openg2p-registry` as a sub-chart dependency. The wrapper overrides only two things: Docker image repositories (the domain variant builds its own images that bundle the extension package) and `idgenerator.idTypes` (to configure domain-appropriate foundational IDs). All Kubernetes templates, service accounts, ingress rules, Celery topology, and resource limits are inherited unchanged.

3. **Lockstep versioning**: Both wrapper charts track `0.0.0-develop` during development and drop the `-develop` suffix in lockstep with the base chart on release. A single `Chart.yaml` dependency bump is the entire release handshake.

## Distinctions

| Dimension | Farmer Registry | National Social Registry |
|---|---|---|
| Domain | Agricultural social protection | National social protection (country-level) |
| Primary registrant types | Farmer (individual), Household | Individual, Household |
| Extended domain entities | Farmer, Household, Land, Crop, Livestock, Farm Inputs, Membership | Individual, Household (base only; no additional domain entities beyond the two register mnemonics) |
| Foundational ID types | `farmer` (12-digit), `household` (10-digit) | `individual` (12-digit), `household` (10-digit) |
| Sample data | Farmers + households seeded for dev/test | 5 households, 15 individuals + supporting table rows |
| Role in the platform | Domain-specific production variant | Canonical prototype / reference implementation of the extension pattern |
| Known issues | None documented in structural files | Inherits stray `farmer` ID type from base chart due to Helm map-merge limitation (harmless at runtime) |

## Open questions

- The NSR extension package (`nsr-extension/`) and Farmer extension package (`farmer-extension/`) were not present in the ingested structural snapshot — only the Helm charts and READMEs were captured. The full data model (all columns, migrations, domain services) cannot be characterised without ingesting those packages.
- It is unclear whether any other domain variants exist outside these two (e.g., urban poor registry, disability registry). The pattern is explicitly designed to be forked — a catalog of known variants would be useful.
- The `farmer` ID type inheritance issue in NSR has a known remediation path (upstream `resetIdTypes` flag or post-render hook) but neither is implemented. No ticket or timeline is visible in the available sources.
