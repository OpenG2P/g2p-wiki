---
title: Registry Thin-Wrapper Extension Pattern
type: concept
slug: concept-registry-thin-wrapper-pattern
sources:
  - raw/repos/farmer-registry/README.md
  - raw/repos/farmer-registry/helm/openg2p-farmer-registry/Chart.yaml
  - raw/repos/national-social-registry/README.md
  - raw/repos/national-social-registry/helm/openg2p-nsr/Chart.yaml
related:
  - entity-farmer-registry
  - entity-national-social-registry
  - entity-openg2p-registry-gen2-deployment
  - concept-openg2p-modules
  - concept-openg2p-deployment
tags:
  - registry
  - extension-pattern
  - helm
  - architecture
created: 2026-05-12T00:00:00.000Z
updated: 2026-05-12T00:00:00.000Z
confidence: high
source_urls:
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/c5e4dfa9caa5338ea31f80ff250b96965bbd66cd/README.md
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/c5e4dfa9caa5338ea31f80ff250b96965bbd66cd/helm/openg2p-farmer-registry/Chart.yaml
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/5de12bb1438dadcf22bd383101cb0c53c40e19e3/README.md
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/5de12bb1438dadcf22bd383101cb0c53c40e19e3/helm/openg2p-nsr/Chart.yaml
---
## Definition

The Registry thin-wrapper extension pattern is the mechanism by which the OpenG2P Registry Gen2 platform is customised for a specific domain (agriculture, national social protection, etc.) without forking the base platform. A domain extension consists of two artefacts: a **Python extension package** that adds SQLAlchemy models, Pydantic schemas, domain services, and seed configuration data; and a **Helm wrapper chart** that declares a dependency on the published base `openg2p-registry` chart and overrides only image references and ID-type configuration. Everything else — deployment templates, service accounts, ingress rules, resource limits, Keycloak wiring, RabbitMQ, Redis, ID Generator — is inherited unchanged from the base chart. Upgrading the base platform requires bumping one version string in `Chart.yaml`.

The NSR README explicitly records the four alternative patterns that were rejected: (1) single chart + `values-nsr.yaml` — no per-variant chart versioning; (2) variant `if` branches inside base chart templates — couples all variants to the base chart release cycle at the template level; (3) wrapper charts inside the base repository — ties the domain wrapper's release cadence to the base repo's branching; (4) mono-repo with per-chart tags — breaks the branch-name-equals-version convention. NSR is described as the "prototype" of this pattern; Farmer Registry is a second instantiation.

## Where it appears

- [[entity-farmer-registry]] — Agricultural domain: farmers, households, land, crops, livestock, farm inputs, membership. Foundational IDs: farmer (12-digit), household (10-digit).
- [[entity-national-social-registry]] — Social protection domain: individuals, households. Foundational IDs: individual (12-digit), household (10-digit). Explicitly the prototype of this pattern.
- [[entity-openg2p-registry-gen2-deployment]] — The base chart all thin wrappers depend on.

## Variants and decisions

- **ID-type configuration as the primary customisation point**: each domain defines its own ID types in Helm values (`idgenerator.idTypes`). The ID length difference (12-digit for individual persons, 10-digit for household/group units) distinguishes identity planes in the platform.
- **Helm map-merge limitation**: Helm 3 cannot delete a parent key from a subchart's values. NSR inherits a `farmer` id-type from base chart defaults and cannot remove it. This is a known, accepted limitation; the `farmer` type is harmless at runtime because NSR never invokes the ID generator with that type argument.
- **Python extension loading**: the extension package (`farmer-extension`, `nsr-extension`) loads into the same running processes as the base platform via Python packaging. The HTTP surface and all infrastructure remain the base platform's.
- **Release coupling**: wrapper charts track the base chart version; a base platform release requires a coordinated wrapper chart bump. Both drop the `-develop` suffix from `0.0.0-develop` in lockstep.
- **Rancher catalog delivery**: the NSR chart carries Rancher partner certification annotations, indicating this pattern is intended for production delivery via Rancher's app catalog.

## Related concepts

- [[concept-openg2p-modules]]
- [[concept-openg2p-deployment]]
- [[entity-farmer-registry]]
- [[entity-national-social-registry]]
- [[entity-openg2p-registry-gen2-deployment]]
