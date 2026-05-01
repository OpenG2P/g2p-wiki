---
title: "Registry Domain Implementations: Farmer Registry vs NSR"
type: comparison
slug: comparison-registry-domain-implementations
sources:
  - raw/repos/farmer-registry/README.md
  - raw/repos/farmer-registry/helm/openg2p-farmer-registry/values.yaml
  - raw/repos/national-social-registry/README.md
  - raw/repos/national-social-registry/helm/openg2p-nsr/values.yaml
related:
  - entity-farmer-registry
  - entity-national-social-registry
  - entity-openg2p-registry-gen2-deployment
  - concept-registry-extension-pattern
  - comparison-registry-gen2-architecture
tags:
  - registry
  - farmer-registry
  - nsr
  - domain-implementation
  - comparison
created: 2026-05-01
updated: 2026-05-01
confidence: high
---

## Purpose

This comparison answers: how do the Farmer Registry and the National Social Registry (NSR) differ as domain-specific implementations built on the OpenG2P Registry Gen 2 platform, and what structural elements do they share?

## Cluster

- [[entity-farmer-registry]] — OpenG2P registry product for farmers and their agricultural assets (households, land parcels, crops, livestock, farm inputs, memberships); targets agricultural social-protection and benefit-delivery programmes.
- [[entity-national-social-registry]] — OpenG2P registry product for poor and vulnerable individuals and households at national scale; targets social-protection programme targeting, enrolment, and delivery.

## How they fit together

Both implementations follow the **registry extension pattern** described in [[concept-registry-extension-pattern]]:

1. A **Python extension package** (`farmer-extension/` or `nsr-extension/`) supplies domain-specific SQLAlchemy models, Pydantic schemas, domain services, ID generator configuration, seed SQL, and optional sample data.
2. A **thin Helm wrapper chart** (`openg2p-farmer-registry` or `openg2p-nsr`) declares a dependency on the `openg2p-registry` base chart (v`0.0.0-develop`) from [[entity-openg2p-registry-gen2-deployment]] and contributes only Docker image overrides and an `idTypes` configuration block. All Kubernetes templates, ingress rules, Keycloak init, RabbitMQ wiring, HPA settings, and DB seed sequencing are inherited from the base chart.
3. Both deploy the same **five workloads** plus one DB Seed Job: Staff Portal API, Partner API, Staff Portal UI, Celery Beat Producer, and Celery Worker.
4. The Beneficiary Portal API is present in the base chart but **disabled by default** in both implementations.
5. Both target **Kubernetes ≥ 1.23** and are registered in the **Rancher catalog** as certified partner applications, each with a `questions.yaml` operator configuration surface.
6. Both follow the same **versioning convention**: the `develop` branch carries `0.0.0-develop`; release branches carry matching SemVer with the base chart dependency bumped in lockstep.

## Distinctions

| Dimension | Farmer Registry | NSR |
|---|---|---|
| **Domain** | Agricultural — farmers and farm assets | Social protection — individuals and households |
| **Python extension package** | `farmer-extension/` | `nsr-extension/` |
| **Primary entities** | Farmer, Household, Land, Crop, Livestock, Farm input, Membership | Individual, Household |
| **Primary ID type key** | `farmer`, 12 digits | `individual`, 12 digits |
| **Household ID type key** | `household`, 10 digits | `household`, 10 digits |
| **Sample data** | Demo households, farmers, lands, crops, livestock, farm inputs | 5 demo households, 15 demo individuals |
| **Helm chart name** | `openg2p-farmer-registry` | `openg2p-nsr` |
| **Docker image prefix** | `openg2p/openg2p-farmer-registry-*` | `openg2p/openg2p-nsr-*` |
| **Inherited unused ID types** | None noted | `farmer` id-type inherited from base chart defaults but unused at runtime |

The data models diverge most visibly in scope: the Farmer Registry tracks agricultural assets at fine granularity (land parcels, crop records, livestock, farm inputs), while the NSR focuses on person and household as the only core entities.

## Open questions

- Are there other domain implementations of Registry Gen 2 beyond Farmer Registry and NSR?
- Can multiple domain implementations coexist within a single Kubernetes namespace or cluster sharing a PostgreSQL instance?
- Is there a formally documented SDK or protocol for creating new Registry Gen 2 domain extensions?
- How are domain-specific permissions and role mappings in Keycloak configured differently across implementations?
