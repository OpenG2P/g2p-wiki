---
title: OpenG2P Modules and Their Relationships
type: concept
slug: concept-openg2p-modules
sources:
  - raw/repos/audit-manager/README.md
  - raw/repos/awe/README.md
  - raw/repos/consent-manager/README.md
  - raw/repos/commons/README.md
  - raw/repos/g2p-bridge-connectors/README.md
  - raw/repos/bene-360-api/README.md
  - raw/repos/farmer-registry/README.md
  - raw/repos/disability-registry/README.md
  - raw/repos/agents-registry/README.md
  - raw/repos/crop-sown-registry/README.md
related:
  - concept-openg2p-platform
  - concept-registry-platform-pattern
  - comparison-registry-domain-extensions
  - concept-approval-workflow
  - concept-consent-management
  - entity-audit-manager
  - entity-awe
  - entity-consent-manager
  - entity-commons
  - entity-g2p-bridge-connectors
  - entity-bene-360-api
  - entity-farmer-registry
  - entity-disability-registry
  - entity-agents-registry
  - entity-crop-sown-registry
tags:
  - modules
  - architecture
  - registry
  - pbms
  - spar
  - g2p-bridge
  - commons
  - delivery-chain
created: 2026-12-25T00:00:00.000Z
updated: 2026-12-25T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/audit-manager/blob/21106840eb0f60ed7e9abb6c2eac30bcf8965172/README.md
  - >-
    https://github.com/OpenG2P/awe/blob/dc4d45a260d19270d34aaa4b285d3d8dfb5c1229/README.md
  - >-
    https://github.com/OpenG2P/consent-manager/blob/727bbbc29f6a561da26576fb45db5dd6db24a6cb/README.md
  - >-
    https://github.com/OpenG2P/commons/blob/13238efb5c91b52b7152af62109b440c5f2f773d/README.md
  - >-
    https://github.com/OpenG2P/g2p-bridge-connectors/blob/2ff7e8ba2f3d1f7e15ca37c482383ba2e256d64b/README.md
  - >-
    https://github.com/OpenG2P/bene-360-api/blob/08e7e34d2e0139ba148f450f70b9d677ba58a9d8/README.md
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/e5cb02d149b674c073fe4181af9c7ef0a3efcbaa/README.md
  - >-
    https://github.com/OpenG2P/disability-registry/blob/1208a6fed5d2e69fed09636406b76c92339afec5/README.md
  - >-
    https://github.com/OpenG2P/agents-registry/blob/c031adc92e42c8c6f9817185c5bd1d03bc2f2933/README.md
  - >-
    https://github.com/OpenG2P/crop-sown-registry/blob/f7059e5512125b09922bb69085e14b6fe6a8f741/README.md
cross_input_hash: 50a627e5768c3bf765c91e3a5b2cd14dfe9fe376335089225833998ecd24a6eb
---
## Definition

OpenG2P decomposes G2P delivery into focused modules deployable independently or composed into a full delivery chain. Four core modules form a sequential pipeline. Cross-cutting services provide shared capabilities to all modules. Domain-specific registries extend the core Registry module for specific populations or activities.

## Where it appears

**The delivery chain:**

| Module | What it owns | Key interfaces |
|---|---|---|
| **Registry** | Population records, identity links, geographic assignments, change history | DCI search API, staff portal RPC API, partner ingest API, Registry Connector (ODK Central / webhooks) |
| **PBMS** | Programs, eligibility rules, beneficiary lists, disbursement envelopes | Program management UI, disbursement envelope API |
| **SPAR** | Foundational-ID → financial account mappings (mobile money, bank, wallet) | G2P Connect Account Mapper API, self-service portal |
| **G2P Bridge** | Disbursement lifecycle from envelope creation to bank reconciliation | Partner API, Celery pipeline, bank connectors, example bank simulator |

PBMS and SPAR entity pages are not yet ingested; their descriptions are reconstructed from references in [[entity-awe]] ("Registry, PBMS, etc."), [[entity-g2p-bridge-connectors]] (SPAR mapper connector), and the 1.1.0 release tracker ([[source-gdrive-sheet-1ifbrcoybotczyd-yqz-kcglzrxll4qnczmidh9xqs1a]]).

**Domain registry extensions** (all extend the Registry module via thin overlay — see [[concept-registry-platform-pattern]]):

| Registry | Population / Activity |
|---|---|
| Farmer Registry ([[entity-farmer-registry]]) | Agricultural households, land parcels, crop commodity declarations |
| Disability Registry ([[entity-disability-registry]]) | Persons with disability (SPDCI DO.DR.01–10 standard) |
| Agents Registry ([[entity-agents-registry]]) | Field extension agents: assignments, qualifications, training records |
| Crop Sown Registry ([[entity-crop-sown-registry]]) | Crop season activities by Cluster (farmer group), 5-stage event lifecycle |

**Cross-cutting services:**

| Service | Role | Consumers |
|---|---|---|
| **Audit Manager** ([[entity-audit-manager]]) | Immutable event log, 7-year retention | All modules |
| **AWE** ([[entity-awe]]) | Multi-stage human approval workflow with signed callbacks | All registries, PBMS |
| **Consent Manager** ([[entity-consent-manager]]) | PDP for data-sharing enforcement | Registries (farmer, disability, crop; not agents), partner integrations |
| **OpenG2P Commons** ([[entity-commons]]) | Shared infra: Keycloak, PostgreSQL, Redis×2, Kafka, Garage, Novu, SoftHSM | All modules |
| **Master Data Service (Catalogue)** | Country-specific code lists (crops, geographies, disability codes) | All registries |
| **IAM Service** | Application-tile landing page, user and role management | Staff portal, agent portal |
| **Partner Manager** | Partner identity, signing keys, access policies | Consent Manager, G2P Bridge, OpenAgriStack Composite |
| **Novu** | Email/SMS notifications for workflow events | AWE (via Commons), Registry workflows |

**Specialised integrations and schema artefacts:**

- **OpenAgriStack** — a composition of Farmer Registry + Crop Sown Registry + Agents Registry connected through an Exchange/Composite layer for multi-department data sharing under farmer consent. See [[source-gitbook-open-agri-stack-architecture-readme]].
- **Beneficiary 360 API** ([[entity-bene-360-api]]) — JSON-LD schema defining a consolidated cross-system beneficiary view (Registry + PBMS + G2P Bridge). Schema-only, no runtime service yet.
- **Catalogue Customisations** ([[entity-catalogue-customisations]]) — UI overlay mechanism for the Master Data Service admin interface without forking upstream.

## Variants and decisions

**Module independence**: Each module has its own Helm chart, its own PostgreSQL database provisioned via `postgres-init`, and its own Keycloak client/realm. Inter-module communication uses APIs and Kafka events, never shared database tables.

**Odoo-based modules**: Some earlier PBMS and self-service portal components were built on Odoo (Python). Newer modules are pure FastAPI. Both frameworks coexist in older deployments; [[source-gitbook-blogs-why-odoo]] documents the rationale.

**G2P Bridge connector extensibility**: The G2P Bridge is designed so all country-specific variation (bank integrations, ID-to-account mapping, notification provider, geographic resolver) lives in connector packages ([[entity-g2p-bridge-connectors]]) rather than in the Bridge core. Adopters build a derived image with their connector package layered on the published Bridge image.

## Related concepts

- [[concept-openg2p-platform]] — the platform as a whole
- [[concept-registry-platform-pattern]] — how domain registries share the platform
- [[comparison-registry-domain-extensions]] — side-by-side comparison of the domain registries
- [[concept-approval-workflow]] — AWE used by multiple modules
- [[concept-consent-management]] — consent enforcement across modules
- [[concept-openg2p-deployment]] — how modules deploy
