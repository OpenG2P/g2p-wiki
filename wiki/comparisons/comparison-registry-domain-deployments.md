---
title: "Registry Gen 2 Domain Deployments — Farmer Registry vs National Social Registry"
type: comparison
slug: comparison-registry-domain-deployments
sources:
  - raw/repos/farmer-registry/README.md
  - raw/repos/farmer-registry/helm/openg2p-farmer-registry/Chart.yaml
  - raw/repos/farmer-registry/helm/openg2p-farmer-registry/values.yaml
  - raw/repos/farmer-registry/helm/openg2p-farmer-registry/README.md
  - raw/repos/national-social-registry/README.md
  - raw/repos/national-social-registry/helm/openg2p-nsr/Chart.yaml
  - raw/repos/national-social-registry/helm/openg2p-nsr/values.yaml
  - raw/repos/national-social-registry/helm/openg2p-nsr/README.md
related:
  - entity-farmer-registry
  - entity-national-social-registry
  - entity-openg2p-registry-gen2-deployment
  - concept-registry-thin-wrapper-pattern
  - comparison-registry-gen2-architecture
tags: [registry, farmer-registry, nsr, domain, comparison, helm]
created: 2026-05-01
updated: 2026-05-01
confidence: high
---

## Purpose

This page answers: what is the structural pattern by which the OpenG2P Registry Gen 2 platform is specialised into domain-specific registries, and how do the two current domain registries — Farmer Registry and National Social Registry — differ from each other?

## Cluster

- [[entity-farmer-registry]] — An OpenG2P product specialised for registering farmers and their agricultural assets (households, land parcels, crops, livestock, farm inputs, membership details); used by agricultural and social-protection programmes to target and deliver benefits.
- [[entity-national-social-registry]] — A production configuration of the Registry Gen 2 platform tuned for a national-level registry of poor and vulnerable individuals and households, used to target, enrol, and deliver social-protection programmes.

## How they fit together

Both registries are concrete implementations of the [[concept-registry-thin-wrapper-pattern]]. Each is built from two artefacts layered on the shared base platform:

1. **Python extension package** (`farmer-extension/` or `nsr-extension/`) — adds domain-specific SQLAlchemy models, Pydantic schemas, domain services, ID Generator type configuration, seeding SQL (register definitions, UI tabs and sections, attribute lookup tables), and sample data.
2. **Thin Helm wrapper chart** (`openg2p-farmer-registry` or `openg2p-nsr`) — declares `openg2p-registry` (version `0.0.0-develop`) as its sole chart dependency and overrides only two things: image references (pointing to domain-branded Docker images) and the ID type list. All Kubernetes templates, ingress rules, sub-charts (PostgreSQL, Redis, ID Generator, Keycloak), and infrastructure defaults are inherited unchanged from the base chart.

At runtime, both produce the same six Kubernetes workloads (Staff Portal API, Partner API, Staff Portal UI, Celery Beat Producer, Celery Worker, DB Seed Job) with the same service topology, auth wiring via Keycloak, and async task architecture via Celery and RabbitMQ. The [[comparison-registry-gen2-architecture]] applies equally to both.

## Distinctions

| Dimension | Farmer Registry | National Social Registry |
|---|---|---|
| Target domain | Agricultural beneficiaries | Social protection (poor/vulnerable persons) |
| Primary domain entities | Farmer, Household, Land, Crop, Livestock, Farm input, Membership | Individual, Household |
| ID type: person entity | `farmer` — 12-digit foundational ID | `individual` — 12-digit foundational ID |
| ID type: household entity | `household` — 10-digit foundational ID | `household` — 10-digit foundational ID |
| Sample data (dev/test) | Households, farmers, lands, crops, livestock, farm inputs | 5 demo households, 15 demo individuals |
| Beneficiary Portal API | Disabled by default | Disabled by default |
| Helm chart name | `openg2p-farmer-registry` | `openg2p-nsr` |
| Image name prefix | `openg2p/openg2p-farmer-registry-*` | `openg2p/openg2p-nsr-*` |
| Extension package directory | `farmer-extension/` | `nsr-extension/` |

The two registries diverge only at the domain model and ID configuration layers. Every component above that (API surface, ingestion pipeline, auth, async workers, Helm topology, Rancher catalog integration) is identical and inherited from the base chart.

One known residue: NSR inherits a `farmer` id-type entry from the base chart's default `idTypes` map. It is inert at runtime because NSR register mnemonics are `Individual` and `Household` exclusively, but it appears in the raw values and may cause confusion during configuration.

## Open questions

- Are there other domain registries that use this same thin-wrapper pattern beyond Farmer Registry and NSR? The base chart's generality strongly suggests more are planned or already exist outside this entity set.
- Do domain extension packages override any base-chart business logic, or are they strictly additive (new models + seed data only)?
- Can Farmer Registry and NSR be deployed into the same Kubernetes namespace sharing a single PostgreSQL instance with schema isolation, or must they occupy separate namespaces?
- Is the stale `farmer` id-type entry in NSR's inherited `idTypes` map a known gap being tracked, or is it intentionally retained for potential cross-programme scenarios?
