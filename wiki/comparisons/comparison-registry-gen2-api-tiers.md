---
title: Registry Gen2 API Tiers
type: comparison
slug: comparison-registry-gen2-api-tiers
sources:
  - raw/repos/openg2p-registry-gen2-core/README.md
related:
  - entity-openg2p-registry-gen2-apis
  - entity-openg2p-registry-gen2-deployment
  - entity-openg2p-registry-gen2-staff-portal-ui
  - entity-openg2p-registry-gen2-standards
  - source-gitbook-products-registry-registry-developer-zone-api-documentation-readme
  - source-gitbook-products-registry-registry-developer-zone-api-documentation-staff-portal-api
  - source-gitbook-products-registry-registry-developer-zone-api-documentation-partner-api
  - source-gitbook-products-registry-registry-features-rbac-roles-and-permissions
  - source-gitbook-products-registry-registry-design-outgestion-pipeline
  - concept-change-management
  - concept-registry-ingestion-pipeline
tags: [registry, api, staff-portal, partner-api, beneficiary-portal, comparison, dci]
created: 2026-05-02
updated: 2026-05-02
confidence: high
---

## Purpose

This page answers: what are the three HTTP API tiers exposed by the OpenG2P Registry Gen 2 system, who is each tier for, and how do they differ in scope, authentication model, and relationship to the core pipeline?

## Cluster

All three APIs are co-located in the [[entity-openg2p-registry-gen2-apis]] Python monorepo and deployed as separate Kubernetes workloads by [[entity-openg2p-registry-gen2-deployment]]:

- **Staff Portal API** — administrative API consumed by [[entity-openg2p-registry-gen2-staff-portal-ui]]; covers registry configuration, data management, change requests, intake forms, scoring, documents, ingestion monitoring, outgestion configuration, VC configuration, and UI layout management
- **Partner API** — external-integration API consumed by partner systems; covers bulk data ingestion and DCI-compliant synchronous registry search
- **Beneficiary Portal API** — self-service API for registered beneficiaries; covers register queries; application submission endpoints are stubbed and not yet implemented

## How they fit together

The three APIs share the same FastAPI framework, the same Keycloak OIDC authentication infrastructure (`openg2p-fastapi-auth` + `iam_core`), the same backing PostgreSQL database, and the same `openg2p-registry-core` controller services for business logic. They differ in what they expose and to whom.

**Write flows.** The Staff Portal API and Partner API both produce change requests, but via different paths: the Staff Portal API creates them directly via `/change-requests-core-data/` and `/intake-form-data/`; the Partner API submits raw payloads to `/partner/ingest_data`, which enters the async [[concept-registry-ingestion-pipeline]] and terminates in a change request only after Stage 2 processing completes. The Beneficiary Portal API currently has no implemented write flow.

**Read flows.** All three APIs support reads scoped to their respective audiences: staff can read all records, configuration, ingestion data, and documents; partners can read ingestion summaries and pipeline status; beneficiaries can query their own register data via `/beneficiary_portal/get_register*`.

## Distinctions

| Dimension | Staff Portal API | Partner API | Beneficiary Portal API |
|---|---|---|---|
| **Audience** | Registry operators and administrators | External partner systems | Registered beneficiaries (self-service) |
| **Write mechanism** | Direct change request creation | Async ingestion pipeline | Stubbed — not yet implemented |
| **DCI compliance** | No | Yes — `/dci/registry/sync/search` | No |
| **Auth model** | Keycloak RBAC scopes (`dataModel:create`, `changeRequest:approve`, etc.) | Partner signature validation (`IncomingModelSignaturePatterns`) at ingestion level | Beneficiary OIDC session |
| **Deployment flag** | `staffPortalApi.enabled` | `partnerApi.enabled` | `benePortalApi.enabled` (disabled by default in Farmer and NSR) |
| **Health check** | GET `/ping` | GET `/ping` | GET `/ping` |

**Staff Portal API is the widest surface.** It exposes the full administrative surface: ingestion configuration (key paths, semantic patterns, templates), outgestion configuration (currently a design stub per [[source-gitbook-products-registry-registry-design-outgestion-pipeline]]), VC issuance configuration, register UI layout, completion scores, dynamic language management, and RBAC-scoped access to all record data.

**Partner API is the DCI-compliant gateway.** The `/dci/registry/sync/search` endpoint follows the `DciSearchRequestEnvelope` / `DciSearchResponseEnvelope` schema from [[entity-openg2p-registry-gen2-standards]], enabling interoperability with DCI-compliant identity and registry systems. This is a synchronous read path, separate from the async ingestion write path.

**RBAC is Keycloak-scoped.** Per [[source-gitbook-products-registry-registry-features-rbac-roles-and-permissions]], all Staff Portal API roles are scoped to the `staff` realm and `registry-staff-portal` Keycloak client, divided into Operations roles (day-to-day data workflows) and Administration roles (configuration management).

## Open questions

- The Beneficiary Portal API application endpoints (`get_my_applications`, `get_application`, `submit_application`) are stubbed. No source indicates a target timeline for implementation.
- The `/dci/registry/sync/search` endpoint's authentication mechanism is not documented in available sources — whether it uses the same Keycloak OIDC flow or a separate DCI-specific credential is unclear.
- The outgestion configuration endpoint group in the Staff Portal API is referenced in [[source-gitbook-products-registry-registry-design-outgestion-pipeline]] as a design stub. The boundary between implemented and designed-only outgestion functionality is not determined from available sources.
