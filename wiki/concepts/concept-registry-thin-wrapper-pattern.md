---
title: "Registry Thin-Wrapper Deployment Pattern"
type: concept
slug: concept-registry-thin-wrapper-pattern
sources:
  - raw/repos/farmer-registry/helm/openg2p-farmer-registry/Chart.yaml
  - raw/repos/farmer-registry/helm/openg2p-farmer-registry/values.yaml
  - raw/repos/farmer-registry/helm/openg2p-farmer-registry/README.md
  - raw/repos/national-social-registry/helm/openg2p-nsr/Chart.yaml
  - raw/repos/national-social-registry/helm/openg2p-nsr/values.yaml
  - raw/repos/national-social-registry/helm/openg2p-nsr/README.md
  - raw/repos/openg2p-registry-gen2-deployment/charts/openg2p-registry/Chart.yaml
related:
  - entity-farmer-registry
  - entity-national-social-registry
  - entity-openg2p-registry-gen2-deployment
  - concept-registry-ingestion-pipeline
  - concept-json-driven-dynamic-forms
  - comparison-registry-domain-deployments
  - comparison-registry-gen2-architecture
tags: [registry, helm, deployment-pattern, architecture, concept]
created: 2026-05-01
updated: 2026-05-01
confidence: high
---

## Definition

The registry thin-wrapper pattern is the architectural convention used in OpenG2P Registry Gen 2 to produce domain-specific registries without duplicating infrastructure code. A new domain registry is built by combining two artefacts: a Python extension package that contributes domain-specific SQLAlchemy models, Pydantic schemas, domain services, ID Generator type configuration, seeding SQL, and sample data; and a Helm wrapper chart whose only function is to set Docker image references and wire in the extension's ID types. All Kubernetes infrastructure — Deployments, Services, Ingresses, Jobs, and sub-charts for PostgreSQL initialisation, Redis, the OpenG2P ID Generator, and Keycloak realm setup — is inherited unmodified from the `openg2p-registry` base chart published by the `openg2p-registry-gen2-deployment` repository. The pattern means that operators adding a new programme domain write no Kubernetes YAML and redeploy no infrastructure; they write domain models and seed SQL, build domain-branded images, and declare a two-field values override.

## Where it appears

- [[entity-farmer-registry]] — Farmer Registry implements the pattern with the `farmer-extension/` Python package, the `openg2p-farmer-registry` Helm wrapper chart, and domain models covering farmers, households, land parcels, crops, livestock, farm inputs, and membership.
- [[entity-national-social-registry]] — National Social Registry implements the pattern with the `nsr-extension/` Python package, the `openg2p-nsr` Helm wrapper chart, and domain models covering individuals and households.
- [[entity-openg2p-registry-gen2-deployment]] — The `openg2p-registry` base Helm chart that all thin-wrapper domain registries declare as their sole chart dependency; it provides every infrastructure template.

## Variants and decisions

- **Extension package scope** — The extension package can contain models and seed data only, or it can include richer domain services and business logic. Both current registries include domain services, but the boundary between base-chart services and extension-provided services is not documented in available sources. A narrower extension is easier to upgrade; a richer extension risks coupling to base chart internals.
- **ID type granularity** — Implementers choose the number of distinct foundational ID types and their digit lengths. Both current registries issue two types (person at 12 digits, household at 10 digits). Digit length is visible in the issued ID and may be load-bearing for downstream identity resolution systems; changes require coordinated migration.
- **Sample data enablement** — The DB Seed Job's `loadSampleData` flag inserts demo records at install time. This is useful for development and training but must be disabled in production deployments to avoid polluting live registers.
- **Beneficiary Portal API** — The base chart includes a Beneficiary Portal API component. Both current domain registries disable it by default. Programmes with a self-service beneficiary portal should explicitly enable and configure this component.
- **Per-component enable/disable** — Because the wrapper chart passes values through to the base chart unchanged, every component (ID Generator, Keycloak init, postgres-init, redis, individual API services) can be toggled per environment. This allows a staging environment to share an external database while production uses the bundled initialisation job.

## Related concepts

- [[concept-registry-ingestion-pipeline]] — The multi-stage async ingestion pipeline is fully provided by the base chart. All thin-wrapper domain registries inherit it without modification; partner data for any domain flows through the same pipeline.
- [[concept-json-driven-dynamic-forms]] — The Staff Portal UI and `@openg2p/registry-widgets` library are shared across all thin-wrapper domain registries. Domain-specific form schemas are expressed in JSON configuration served by the Staff Portal API, not by replacing UI components.
