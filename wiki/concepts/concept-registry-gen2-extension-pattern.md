---
title: Registry Gen2 Extension Pattern (Domain Wrapper)
type: concept
slug: concept-registry-gen2-extension-pattern
sources:
  - raw/repos/national-social-registry/README.md
  - raw/repos/national-social-registry/helm/openg2p-nsr/Chart.yaml
  - raw/repos/national-social-registry/helm/openg2p-nsr/values.yaml
  - raw/repos/farmer-registry/README.md
  - raw/repos/farmer-registry/helm/openg2p-farmer-registry/Chart.yaml
  - raw/repos/farmer-registry/helm/openg2p-farmer-registry/values.yaml
related:
  - concept-openg2p-platform
  - concept-openg2p-deployment
  - concept-openg2p-modules
  - entity-farmer-registry
  - entity-national-social-registry
  - entity-openg2p-registry-gen2-deployment
tags:
  - registry
  - extension-pattern
  - helm
  - wrapper-chart
  - domain-variant
  - architecture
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
    https://github.com/OpenG2P/farmer-registry/blob/c5e4dfa9caa5338ea31f80ff250b96965bbd66cd/README.md
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/c5e4dfa9caa5338ea31f80ff250b96965bbd66cd/helm/openg2p-farmer-registry/Chart.yaml
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/c5e4dfa9caa5338ea31f80ff250b96965bbd66cd/helm/openg2p-farmer-registry/values.yaml
---
## Definition

The Registry Gen2 extension pattern is the architectural convention by which domain-specific registry deployments (e.g., a Farmer Registry, a National Social Registry) are created without forking the base Registry Gen2 platform. A domain variant lives in its own repository and contributes two things: (1) a Python extension package (`<domain>-extension/`) containing domain-specific SQLAlchemy models, Pydantic schemas, domain services, and seeded configuration SQL, and (2) a thin Helm wrapper chart that declares the base `openg2p-registry` Helm chart as a sub-chart dependency and overrides only image repositories and ID-type configuration. All infrastructure templates — deployments, ingress, Keycloak wiring, PostgreSQL, RabbitMQ, Celery worker topology, HPA — are inherited from the base chart unchanged. This makes upgrading the platform as simple as bumping a single dependency version in the wrapper's `Chart.yaml`.

## Where it appears

- [[entity-national-social-registry]] — canonical worked example; README explicitly documents the pattern and explains why alternative structures were rejected
- [[entity-farmer-registry]] — second concrete instance; agricultural domain with Farmer, Household, Land, Crop, Livestock, Farm Inputs, Membership models
- [[entity-openg2p-registry-gen2-deployment]] — the base chart that domain wrappers depend on
- [[source-gitbook-products-registry-registry-readme]] — product-level documentation for the Registry

## Variants and decisions

- **Why not a single chart with `values-<domain>.yaml`**: Rejected because it offers no per-variant chart versioning — all variants would always be at the same chart version as the base.
- **Why not variant `if` branches inside base templates**: Rejected as an anti-pattern that couples all variants to the base chart at the template level, making the base chart fragile.
- **Why not wrapper charts inside the base repo**: Rejected because it ties each variant's release cadence to the base repo's branching.
- **Why not a monorepo with per-chart tags**: Rejected because it breaks the branch-name-equals-version convention the project uses across all repos.
- **Chosen trade-off**: Separate repo per domain variant → independent versioning and forking; the only coupling is the declared Helm sub-chart version. This is the pattern the NSR README explicitly defends.
- **Known Helm limitation — map-merge inheritance**: Helm 3 cannot delete a parent key from a subchart's `values` via `null` assignment. As a result, NSR inherits a `farmer` ID type from the base chart's default `idTypes` map despite never using it. The recommended remediation (a `resetIdTypes` flag or post-render hook) is not yet implemented. See [[entity-national-social-registry]].
- **ID type design**: Domain variants configure the ID Generator with domain-specific ID types at distinct digit lengths (e.g., `individual`: 12-digit, `household`: 10-digit; `farmer`: 12-digit, `household`: 10-digit). Different lengths make IDs distinguishable at the ID layer without parsing context.

## Related concepts

- [[concept-openg2p-platform]]
- [[concept-openg2p-deployment]]
- [[concept-openg2p-modules]]
