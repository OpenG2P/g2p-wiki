---
title: Registry Domain Extensions — Comparison
type: comparison
slug: comparison-registry-domain-extensions
sources:
  - raw/repos/farmer-registry/README.md
  - raw/repos/farmer-registry/helm/openg2p-farmer-registry/Chart.yaml
  - raw/repos/farmer-registry/helm/openg2p-farmer-registry/values.yaml
  - raw/repos/farmer-registry/docs/seeding-vs-configuration-analysis.md
  - raw/repos/disability-registry/README.md
  - raw/repos/disability-registry/helm/openg2p-disability-registry/Chart.yaml
  - raw/repos/disability-registry/helm/openg2p-disability-registry/values.yaml
  - raw/repos/disability-registry/helm/openg2p-disability-registry/app-readme.md
  - raw/repos/agents-registry/README.md
  - raw/repos/agents-registry/helm/openg2p-agents-registry/Chart.yaml
  - raw/repos/agents-registry/helm/openg2p-agents-registry/app-readme.md
  - raw/repos/agents-registry/helm/openg2p-agents-registry/values.yaml
  - raw/repos/crop-sown-registry/README.md
  - raw/repos/crop-sown-registry/helm/openg2p-crop-sown-registry/Chart.yaml
  - raw/repos/crop-sown-registry/helm/openg2p-crop-sown-registry/values.yaml
  - raw/repos/crop-sown-registry/helm/openg2p-crop-sown-registry/app-readme.md
related:
  - concept-registry-platform-pattern
  - concept-openg2p-modules
  - concept-approval-workflow
  - entity-farmer-registry
  - entity-disability-registry
  - entity-agents-registry
  - entity-crop-sown-registry
tags:
  - registry
  - comparison
  - farmer
  - disability
  - agents
  - crop
  - agriculture
  - spdci
created: 2026-12-25T00:00:00.000Z
updated: 2026-12-25T00:00:00.000Z
confidence: high
source_urls:
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/e5cb02d149b674c073fe4181af9c7ef0a3efcbaa/README.md
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/e5cb02d149b674c073fe4181af9c7ef0a3efcbaa/helm/openg2p-farmer-registry/Chart.yaml
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/e5cb02d149b674c073fe4181af9c7ef0a3efcbaa/helm/openg2p-farmer-registry/values.yaml
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/e5cb02d149b674c073fe4181af9c7ef0a3efcbaa/docs/seeding-vs-configuration-analysis.md
  - >-
    https://github.com/OpenG2P/disability-registry/blob/1208a6fed5d2e69fed09636406b76c92339afec5/README.md
  - >-
    https://github.com/OpenG2P/disability-registry/blob/1208a6fed5d2e69fed09636406b76c92339afec5/helm/openg2p-disability-registry/Chart.yaml
  - >-
    https://github.com/OpenG2P/disability-registry/blob/1208a6fed5d2e69fed09636406b76c92339afec5/helm/openg2p-disability-registry/values.yaml
  - >-
    https://github.com/OpenG2P/disability-registry/blob/1208a6fed5d2e69fed09636406b76c92339afec5/helm/openg2p-disability-registry/app-readme.md
  - >-
    https://github.com/OpenG2P/agents-registry/blob/c031adc92e42c8c6f9817185c5bd1d03bc2f2933/README.md
  - >-
    https://github.com/OpenG2P/agents-registry/blob/c031adc92e42c8c6f9817185c5bd1d03bc2f2933/helm/openg2p-agents-registry/Chart.yaml
  - >-
    https://github.com/OpenG2P/agents-registry/blob/c031adc92e42c8c6f9817185c5bd1d03bc2f2933/helm/openg2p-agents-registry/app-readme.md
  - >-
    https://github.com/OpenG2P/agents-registry/blob/c031adc92e42c8c6f9817185c5bd1d03bc2f2933/helm/openg2p-agents-registry/values.yaml
  - >-
    https://github.com/OpenG2P/crop-sown-registry/blob/f7059e5512125b09922bb69085e14b6fe6a8f741/README.md
  - >-
    https://github.com/OpenG2P/crop-sown-registry/blob/f7059e5512125b09922bb69085e14b6fe6a8f741/helm/openg2p-crop-sown-registry/Chart.yaml
  - >-
    https://github.com/OpenG2P/crop-sown-registry/blob/f7059e5512125b09922bb69085e14b6fe6a8f741/helm/openg2p-crop-sown-registry/values.yaml
  - >-
    https://github.com/OpenG2P/crop-sown-registry/blob/f7059e5512125b09922bb69085e14b6fe6a8f741/helm/openg2p-crop-sown-registry/app-readme.md
cross_input_hash: 50a627e5768c3bf765c91e3a5b2cd14dfe9fe376335089225833998ecd24a6eb
---
## Purpose

This comparison answers: how do the four domain-specific OpenG2P registry overlays differ from each other, and what do they share? It is the companion to [[concept-registry-platform-pattern]], which describes the shared thin-overlay architectural pattern; this page documents per-registry distinctions that matter for implementers choosing or configuring a registry.

## Cluster

- **Farmer Registry** ([[entity-farmer-registry]]) — Tracks agricultural households: land parcels, crop commodity declarations, geographic assignments, cooperative membership. The reference implementation of the platform extension pattern.
- **Disability Registry** ([[entity-disability-registry]]) — Tracks individuals with disability under the SPDCI DO.DR standard (data objects DO.DR.01–10). The most analytically complex overlay, with explicit "unmet support need" tracking across five support domains (human assistance, assistive technology, medical care, housing, animal assistance).
- **Agents Registry** ([[entity-agents-registry]]) — Tracks field extension agents (extension agents, development agents, animal health workers). The simplest overlay: no analytics jobs or maps, consent enforcement explicitly disabled, VC issuance off by default.
- **Crop Sown Registry** ([[entity-crop-sown-registry]]) — An agricultural activity register, not a person/household register. Registrants are Clusters (farmer groups). Tracks crop season activities across a 5-stage event lifecycle (Plan → Prepare → Sow → Observe → Harvest).

## How they fit together

All four extend the same `openg2p-registry` platform chart. They share:
- The same multi-tier API surface (staff API, partner/DCI API, Registry Connector, Beneficiary/Agent Portal APIs)
- The same db-seed Job for required configuration and optional sample data
- AWE integration for change-request approval (all four)
- Functional ID generation machinery
- Master Data Service dependency for code lists and geographic hierarchy
- The same consent PEP/PDP hook point (though Agents disables it)

They differ in which platform features they enable and what domain model they inject.

## Distinctions

| Dimension | Farmer Registry | Disability Registry | Agents Registry | Crop Sown Registry |
|---|---|---|---|---|
| **Registrant type** | Individual / household | Individual person | Field agent (institutional record) | Cluster (farmer group) |
| **Domain data model** | Farmer + Land parcels + Main crops | 9 registers (PersonWithDisability + 8 sub-registers) | Agent + AgentTraining activities | Cluster + 5-stage activity events |
| **Standards alignment** | None specified | SPDCI Disability Registry (DO.DR.01–10) | None specified | None specified |
| **Analytics** | 4 materialized views, Superset dashboards, 3-level geo maps | 2 hand-written + generated views, maps with unmet-need SQL | None | Superset dashboards |
| **Maps surface** | Yes — level1/2/3 summary SQL + commodity SQL | Yes — level1 summary + level2 unmet-by-domain SQL | No | No |
| **Custom DCI endpoints beyond platform** | None | 3 endpoints (DO.DR.05–07: live cert expiry, impairment details, support block) | None | None |
| **VC credential card** | Yes (`farmer-card.svg`, A4 horizontal PDF) | Not in extracted files | Yes (`agent-card.svg`) | No |
| **Agent Portal / VC issuance** | Enabled by default | Not documented | Off by default (requires Inji Certify + eSignet) | Not documented |
| **Consent enforcement** | On | On | **Off** (institutional records, design decision) | On |
| **Registry Connector (ODK Central / webhooks)** | On | On | Off | On |
| **Subject-ID type (DCI)** | Not specified in extracted files | Not specified | Not specified | UIN → FAYDA_FAN (Ethiopia default) |
| **CI lockstep enforcement** | Yes (`test_rp_pin_lockstep.py`) | Yes (`test/test_rp_pin_lockstep.py`) | Not documented in extracted files | Not documented in extracted files |
| **Data flow direction** | Publishes outward via DCI | Publishes outward via DCI (custom endpoints) | Receives from learning platforms; does not publish outward | Receives from ODK Central / partner API |
| **AWE approval targets** | Farmer record changes | Person record changes | Agent transfers, status changes, qualifications | Cluster registration (not activity events) |
| **Materialized view dependency ordering** | CronJob resolves from `pg_depend` | CronJob resolves from `pg_depend` | N/A | N/A |

**Disability Registry unique features:**
- Derives `has_unmet_support_need` flag from `support_status = REQUIRED` with no matching `RECEIVING/RECEIVED` record — the operational question "who needs support they're not getting" is embedded as a persistent computed field, queryable via the DCI expression search allow-list.
- Three custom DCI partner endpoints (API.DR.05–07) exist because the standard Jinja template renderer does not receive a current date, so stored status alone cannot reflect certificate expiry. These endpoints compute `EXPIRED` at query time.
- CronJob for materialized view refresh resolves dependency order from PostgreSQL's `pg_depend` table rather than a hand-maintained list, preventing silent half-updates when a child view is refreshed before its parent.

**Agents Registry unique features:**
- Two-register structure in one deployment: Agent register (individuals) and AgentTraining activity register (a log of completed trainings).
- `agent_vc_view` database view assembled by db-seed over existing Agent columns; queried only when Agent Portal API is enabled.
- Sample approvers `alex.carter` and `nina.patel` are named in AWE metadata seeds.
- No consent enforcement by design — agents are records managed by program staff, not user-consented data shared with external partners. Partner signature validation remains on so inbound data sources (learning platforms, agent management systems) are still authenticated.

**Crop Sown Registry unique features:**
- Activity-event model (append-only stages per plot per season); current crop state is derived from the latest event rather than stored in a status field.
- Cluster register requires AWE approval before activation; activity events do not.
- Two independent sample-data loading toggles (`dbSeed.loadSampleData` and `REGISTRY_CELERY_WORKERS_ACTIVITY_LOAD_SAMPLE_DATA`) must both be enabled in the right order for a complete demo dataset.

## Open questions

1. **What other overlay registries exist?** The Agents Registry mentions a CSR pattern used by commons deployments, suggesting additional overlays not yet ingested.
2. **Are disability registry VC cards planned?** Not visible in extracted files; may be a planned feature.
3. **Farmer Registry consent subject-ID type**: The DCI `consent_subject_id_type` mapping is not visible in extracted files. What national ID type does it default to?
4. **Maps for Agents Registry**: No maps SQL present. By design (agents don't need geographic density visualisation) or a future gap?
5. **Lockstep CI enforcement for Agents and Crop Sown**: CI test file not visible in extracted files. Absent or not extracted?
