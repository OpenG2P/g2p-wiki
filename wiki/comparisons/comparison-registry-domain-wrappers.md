---
title: "Registry Domain Wrappers: Farmer Registry and NSR"
type: comparison
slug: comparison-registry-domain-wrappers
sources:
  - raw/repos/openg2p-farmer-registry/README.md
  - raw/repos/openg2p-national-social-registry/README.md
related:
  - entity-farmer-registry
  - entity-national-social-registry
  - entity-openg2p-registry-gen2-deployment
  - comparison-registry-gen2-architecture
  - concept-functional-id-generation
  - source-gitbook-products-registry-farmer-registry
  - source-gitbook-products-registry-national-social-registry
  - source-gitbook-products-registry-registry-deployment-helm-chart-4-x
tags:
  - registry
  - farmer-registry
  - nsr
  - comparison
  - domain-wrapper
  - instantiation-pattern
created: 2026-05-05
updated: 2026-05-05
confidence: medium
---

## Purpose

How do Farmer Registry and NSR extend the base Registry Gen2 platform, what do they share structurally, and where do they differ? Both follow the same thin-wrapper pattern. Reading them together reveals the intended extension model for new national or domain-specific registry instantiations, and the known limitations of the pattern.

## Cluster

- [[entity-farmer-registry]] — agricultural domain registry extending Gen2 with models for farmers, households, land parcels, crops, livestock, farm inputs, and membership. Described in [[source-gitbook-products-registry-farmer-registry]].
- [[entity-national-social-registry]] — social-protection domain registry extending Gen2 with Individual and Household records. Its README explicitly describes it as a "prototype" — the canonical worked example of the domain-wrapper pattern. Described in [[source-gitbook-products-registry-national-social-registry]].

## How they fit together

Both registries follow an identical three-layer composition:

**1. Python extension package.** A `*-extension/` Python package (`farmer-extension/`, `nsr-extension/`) is installed into the service images alongside the base registry application. It contributes SQLAlchemy ORM models, Pydantic schemas, domain services, ID-type configurations, and SQL metadata and sample data scripts. The extension package is the only place domain-specific code lives; the base registry framework code is not forked.

**2. Helm wrapper chart.** A chart that declares `openg2p-registry` ([[entity-openg2p-registry-gen2-deployment]]) as a Helm subchart dependency and overrides exactly two concerns: image repositories (pointing to domain-branded image names) and `idgenerator.idTypes` (the ID type definitions for the domain). All deployment templates, service accounts, ingress rules, HPA config, and infrastructure wiring come from the base chart unchanged. Upgrading the base platform propagates to both wrappers by bumping one version number in `Chart.yaml`.

**3. Domain-branded service images.** Five Docker images (`staff-portal-api`, `partner-api`, `staff-portal-ui`, `celery`, `db-seed`) with domain-prefixed names. These images install the extension package on top of the base registry runtime; the five-service topology (staff portal API, partner API, staff portal UI, celery beat, celery worker) plus the db-seed Job is identical in both wrappers and derived entirely from the base chart templates.

Both wrappers also use a **branch-name-equals-version convention**: the `develop` branch tracks `0.0.0-develop` chart versions, and wrapper and base chart drop the `-develop` suffix together on release, keeping them aligned at the same lifecycle stage without manual coordination.

The alternatives explicitly evaluated and rejected for NSR (and by extension Farmer Registry) were: single chart with values files (no per-variant versioning), variant `if` branches inside base chart templates (coupling to base release cycle), wrapper charts inside the base repo (ties NSR's cadence to base branching), and mono-repo with per-chart tags (breaks the branch-name convention). See [[entity-national-social-registry]] for the full rationale.

## Distinctions

| Dimension | Farmer Registry | National Social Registry |
|---|---|---|
| Domain model | Farmer, Household, Land, Crop, Livestock, Farm Inputs, Membership | Individual, Household |
| ID types issued | `farmer` (12-digit), `household` (10-digit) | `individual` (12-digit), `household` (10-digit) |
| Extension package | `farmer-extension/` | `nsr-extension/` |
| Framing | Production domain instantiation | Explicitly the "prototype" — canonical worked example |
| Sample data | Seeded via `loadSampleData` flag; quantity not documented | 5 demo households, 15 demo individuals |

**Inherited ID-type bleed in NSR.** Helm 3 treats subchart map values additively — a wrapper cannot delete a key from the base chart's map via `null` assignment. NSR deployments therefore inherit the `farmer` ID type from the base chart's default `idTypes` map alongside `individual` and `household`. The `farmer` type is unused at runtime (NSR never requests a farmer-typed ID from the ID Generator) but is visible in the config surface. The recommended remediation is a `resetIdTypes` flag in the base chart or a post-render hook; neither is implemented at the available commit. See [[concept-functional-id-generation]] for the broader ID generation design.

**Domain model depth.** Farmer Registry's domain model is substantially deeper (seven entity types) than NSR's (two). This reflects the agricultural domain's richer data requirements — land parcels, crop cycles, livestock herds, and input tracking are all eligibility and targeting surfaces for agricultural programmes. NSR's two-type model (Individual, Household) is a minimal, general-purpose social registry model intended to be extended at the country level.

## Open questions

- Whether `farmer-extension/` and `nsr-extension/` share a common extension base class, or each builds independently against the base registry's model layer, is not determinable from available structural files.
- Whether additional domain registries (health registry, education registry, etc.) are planned using this same pattern is not documented in available sources.
- The exact difference between domain-branded images and the corresponding base registry images — whether they differ only in the Python extension package installed, or include other customisations — is not confirmed in available sources.
