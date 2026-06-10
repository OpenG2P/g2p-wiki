---
title: Registry Thin-Wrapper Pattern
type: concept
slug: concept-registry-thin-wrapper-pattern
sources:
  - raw/repos/farmer-registry/README.md
  - raw/repos/farmer-registry/helm/openg2p-farmer-registry/Chart.yaml
  - raw/repos/farmer-registry/helm/openg2p-farmer-registry/values.yaml
  - raw/repos/farmer-registry/helm/openg2p-farmer-registry/questions.yaml
  - raw/repos/national-social-registry/README.md
  - raw/repos/national-social-registry/helm/openg2p-nsr/Chart.yaml
  - >-
    raw/repos/national-social-registry/helm/openg2p-nsr/templates/db-seed/job.yaml
  - raw/repos/national-social-registry/helm/openg2p-nsr/templates/_validate.tpl
related:
  - entity-farmer-registry
  - entity-national-social-registry
  - concept-openg2p-modules
  - concept-openg2p-deployment
  - comparison-registry-gen2-architecture
tags:
  - registry
  - extension-pattern
  - helm
  - domain-model
  - vertical
  - gen2
created: 2026-06-10T00:00:00.000Z
updated: 2026-06-10T00:00:00.000Z
confidence: high
source_urls:
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/8763b08371df96af3ba39429b3998da96bc4ed25/README.md
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/8763b08371df96af3ba39429b3998da96bc4ed25/helm/openg2p-farmer-registry/Chart.yaml
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/8763b08371df96af3ba39429b3998da96bc4ed25/helm/openg2p-farmer-registry/values.yaml
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/8763b08371df96af3ba39429b3998da96bc4ed25/helm/openg2p-farmer-registry/questions.yaml
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/2df31fb768261bca67158dd94fd83c23155495f4/README.md
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/2df31fb768261bca67158dd94fd83c23155495f4/helm/openg2p-nsr/Chart.yaml
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/2df31fb768261bca67158dd94fd83c23155495f4/helm/openg2p-nsr/templates/db-seed/job.yaml
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/2df31fb768261bca67158dd94fd83c23155495f4/helm/openg2p-nsr/templates/_validate.tpl
---
## Definition

The Registry thin-wrapper pattern is the extension mechanism by which the OpenG2P Registry Gen 2 base platform is specialised for a specific domain (agriculture, national social protection, health, etc.). A thin wrapper contributes only a Python extension package (`<domain>-extension`) that adds domain-specific SQLAlchemy models, Pydantic schemas, domain services, an ID generator type configuration with specific lengths, and seeded SQL configuration rows. Everything else — the five-service runtime topology (Staff Portal API, Partner API, Beneficiary Portal API, Celery Worker, Celery Beat Producer), the Staff Portal UI, the base API surface, access control, and operational defaults — is inherited unmodified from the base `openg2p-registry` Helm chart and base platform Docker images. The extension package is the delta applied on top of the base; the base is the substrate that does not need to be forked.

## Where it appears

- [[entity-farmer-registry]] — pure thin wrapper: `farmer-extension` Python package, zero Helm template overrides, all Kubernetes manifests from `openg2p-registry` dependency
- [[entity-national-social-registry]] — partial thin wrapper: `nsr-extension` Python package + owns its own Helm templates (deliberate deviation to enable independent evolution)
- [[source-gitbook-blogs-dynamic-registry-a-foundation-for-effective-g2p-delivery]] — describes the design philosophy behind the dynamic registry that motivates the extension model: domain-agnostic core with pluggable domain layers

## Variants and decisions

**Pure thin wrapper (Farmer Registry).** The Farmer Registry delegates all Kubernetes manifests to the `openg2p-registry` base chart dependency (pinned at `0.0.0-develop`). Upgrading the base platform is a single chart dependency version bump. No templates to maintain. The trade-off: the wrapper cannot deviate from the base chart's deployment topology or introduce deployment-level customisations without forking.

**Partial thin wrapper with owned templates (NSR).** NSR uses the `nsr-extension` Python package for domain models but owns its own Helm templates. This allows NSR to evolve independently — adding a dedicated Beneficiary Portal API deployment, configuring MinIO integration for document templates, enforcing a release-name length constraint via `_validate.tpl` — without being gated on the base chart. The trade-off: upstream security patches and base-chart features must be manually ported to the owned templates.

**Domain model extension points.** Both wrappers contribute the same three layers:
1. SQLAlchemy models + Pydantic schemas for domain entities
2. Foundational ID type configuration with domain-specific digit lengths (Farmer Registry: 12-digit farmer, 10-digit household; NSR: 12-digit individual, 10-digit household)
3. Seeded SQL configuration: register schemas, attribute lookups, and optional sample data loaded by a post-install Kubernetes Job

**DB seed as an idempotent Kubernetes Job.** Domain configuration seeding runs as a post-install/upgrade Job (`dbSeed`). NSR's seed has three independent flags (`loadSampleData`, `loadImages`, `loadTemplates`) with a soft dependency chain that the chart does not enforce — misconfiguration produces a silently incomplete seed. Both wrappers re-run the seed on every `helm upgrade` by using `before-hook-creation` delete policy.

**Release name constraint.** NSR enforces an 18-character hard cap on Helm release names via `_validate.tpl`. Root cause: `postgres-init` Jobs embed the release name twice in `metadata.name`, causing the `batch.kubernetes.io/job-name` label to overflow Kubernetes' 63-character ceiling for release names longer than 18 characters. The guard converts a cryptic mid-install Kubernetes API error into an upfront actionable failure message.

## Related concepts

- [[concept-openg2p-modules]]
- [[concept-openg2p-deployment]]
- [[comparison-registry-gen2-architecture]]
