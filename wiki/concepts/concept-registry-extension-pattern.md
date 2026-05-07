---
title: Registry Extension Pattern (Thin Wrapper)
type: concept
slug: concept-registry-extension-pattern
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
  - concept-registry-gen2-architecture
  - concept-openg2p-deployment
  - concept-openg2p-releases
  - comparison-registry-domain-extensions
  - entity-farmer-registry
  - entity-national-social-registry
  - entity-openg2p-registry-gen2-deployment
tags:
  - registry
  - extension
  - wrapper
  - helm
  - farmer-registry
  - nsr
  - domain
  - pattern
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
## Definition

The Registry Extension Pattern is the architectural mechanism by which domain-specific registries are instantiated from the OpenG2P Registry Gen 2 base platform without forking it. Each extension is a separate repository containing two artefacts: (1) a Python domain package that adds SQLAlchemy models, Pydantic schemas, domain services, and seeded SQL configuration for the target domain, and (2) a Helm wrapper chart that declares the base `openg2p-registry` chart as a subchart dependency and overrides only Docker image references and ID type configuration. The base platform contributes all infrastructure concerns — API surface, auth integration, Celery topology, PostgreSQL, RabbitMQ, db-seed sequencing — unchanged. Upgrading the base platform for a domain extension is a single version bump in the wrapper chart's `Chart.yaml`. Two domain extensions exist in the current corpus: Farmer Registry (agricultural programmes) and the National Social Registry (country-level social protection targeting).

## Where it appears

- [[entity-farmer-registry]] — agricultural extension: Farmer, Household, Land, Crop, Livestock, Farm Inputs, Membership domain models; two ID types (farmer 12-digit, household 10-digit); `farmer-extension/` Python package; Helm wrapper chart
- [[entity-national-social-registry]] — national social protection extension: Individual and Household domain models; `nsr-extension/` Python package; explicitly documented as the canonical "prototype" of this pattern; Rancher `partner` certification annotation
- [[entity-openg2p-registry-gen2-deployment]] — the base umbrella chart that both extensions depend on; provides all Kubernetes templates, RBAC, ingress rules, and resource defaults
- [[comparison-registry-domain-extensions]] — side-by-side comparison of the two known extensions

## Variants and decisions

- **Separate repo chosen over alternatives**: NSR explicitly documents and rejects four alternatives — `values-nsr.yaml` overlay (no per-variant chart versioning), `if`-branch templates in the base chart (couples all variants to base's release cycle), wrapper charts inside the base repo (ties NSR's cadence to base repo branching), and monorepo with per-chart tags (breaks the branch-name-equals-version convention). The chosen pattern — separate repo, published base chart as dependency — keeps extensions independently versioned and forkable for new national contexts.
- **Image override only**: Wrapper charts supply only new Docker image repository references; all Kubernetes Deployment templates, ServiceAccounts, Ingress rules, HPA config, and resource limits are inherited unchanged from the base chart.
- **Helm map-merge limitation (known issue)**: Helm 3 cannot delete a parent subchart map key via `null` assignment. Both NSR and Farmer Registry inherit a spurious `farmer` ID type from the base chart's default `idTypes` map. This is a known, accepted limitation. The recommended fix — a sentinel key or `resetIdTypes` flag in the base chart — is not yet implemented.
- **Lockstep versioning**: Extension wrapper charts version in lockstep with the base chart. Independent versioning of wrappers at different pace is not supported by the current convention.

## Related concepts

- [[concept-openg2p-releases]] — the versioning convention governing the lockstep release
- [[concept-registry-gen2-architecture]] — the base architecture that extensions layer on
- [[concept-openg2p-deployment]] — Helm subchart dependency pattern in the deployment model
