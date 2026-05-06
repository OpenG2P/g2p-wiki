---
title: Functional ID Generation
type: concept
slug: concept-functional-id-generation
sources:
  - raw/repos/farmer-registry/helm/openg2p-farmer-registry/values.yaml
  - raw/repos/national-social-registry/helm/openg2p-nsr/values.yaml
  - >-
    raw/repos/openg2p-registry-gen2-deployment/charts/openg2p-registry/Chart.yaml
  - source-gitbook-products-registry-registry-design-functional-id-generation
related:
  - entity-farmer-registry
  - entity-national-social-registry
  - entity-openg2p-registry-gen2-deployment
  - concept-registry-data-model
  - concept-registry-thin-wrapper-pattern
tags:
  - functional-id
  - id-generation
  - registry
  - async
  - idgenerator
  - farmer
  - household
created: 2026-05-06T00:00:00.000Z
updated: 2026-05-06T00:00:00.000Z
confidence: high
source_urls:
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/c5e4dfa9caa5338ea31f80ff250b96965bbd66cd/helm/openg2p-farmer-registry/values.yaml
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/5de12bb1438dadcf22bd383101cb0c53c40e19e3/helm/openg2p-nsr/values.yaml
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-deployment/blob/a535f89e8ec52b9d62fcc5fca40b91d42a814a4c/charts/openg2p-registry/Chart.yaml
  - null
---
## Definition

Functional ID Generation is an opt-in, asynchronous two-stage pipeline in Registry Gen2 that assigns human-readable, domain-specific identifiers to registry records after they are committed. A functional ID (e.g., `FAR-00001`, `HH-00045`) is distinct from the system-generated UUID primary key: it is a public-facing, domain-meaningful identifier of a configurable format and digit-length. Functional IDs are enabled per register via configuration; when enabled, committed records trigger an async job that calls the OpenG2P ID Generator service (bundled as a Helm sub-chart) to allocate and assign the functional ID. The ID type — including its prefix, digit count, and issuing algorithm — is configured via `idgenerator.idTypes` in the Helm values. The two-stage async design means a record may exist briefly without a functional ID after commit; the system handles the gap.

## Where it appears

- [[entity-farmer-registry]] — two ID types configured: `farmer` (12-digit foundational ID) and `household` (10-digit foundational ID); the distinct lengths encode that individual- and household-level enrolment are separate identity planes
- [[entity-national-social-registry]] — two ID types: `individual` (12-digit) and `household` (10-digit); a spurious inherited `farmer` type is present due to Helm map-merge limitations (harmless at runtime)
- [[entity-openg2p-registry-gen2-deployment]] — the ID Generator is a conditional sub-chart (`condition: idgenerator.enabled`); can be replaced by an external ID Generator service by setting the flag to false and pointing at an external URL
- [[source-gitbook-products-registry-registry-design-functional-id-generation]] — specifies the opt-in, async two-stage design; format configurability; the difference between functional IDs and system UUIDs

## Variants and decisions

- **Opt-in per register** — not all registers need functional IDs. Registers that are purely internal lookup tables (`TABLE` type in the data model) typically do not have functional IDs configured.
- **12-digit individual / 10-digit household** — the Farmer Registry and NSR both use these same digit lengths, suggesting a platform-wide convention for individual vs household ID planes. Whether this is enforced by the platform or merely a convention is not confirmed.
- **In-cluster vs external ID Generator** — the deployment chart includes the ID Generator as an optional sub-chart. For deployments where a national ID Generator service already exists, the sub-chart is disabled and the URL is pointed at the external service.
- **Gap**: the async gap between commit and functional ID assignment means external systems that immediately query for a functional ID may not find one. How the platform signals readiness or handles this window is not documented in available sources.

## Related concepts

- [[concept-registry-data-model]] — functional IDs are attributes of register records; the ID type configuration is metadata loaded at install time
- [[concept-registry-thin-wrapper-pattern]] — ID type configuration is the primary domain-specific override in wrapper charts
