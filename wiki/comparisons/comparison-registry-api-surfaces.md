---
title: "Registry Gen2 API Surfaces: Staff Portal, Partner, and Beneficiary Portal APIs"
type: comparison
slug: comparison-registry-api-surfaces
sources:
  - raw/gitbook/products/registry/registry-developer-zone/api-documentation/staff-portal-api.md
  - raw/gitbook/products/registry/registry-developer-zone/api-documentation/partner-api.md
  - raw/gitbook/products/registry/registry-developer-zone/api-documentation/readme.md
  - raw/gitbook/products/registry/registry-design/partner-apis.md
related:
  - entity-openg2p-registry-gen2-apis
  - entity-openg2p-registry-gen2-staff-portal-ui
  - entity-openg2p-registry-gen2-core
  - entity-openg2p-registry-gen2-deployment
  - source-gitbook-products-registry-registry-developer-zone-api-documentation-staff-portal-api
  - source-gitbook-products-registry-registry-developer-zone-api-documentation-partner-api
  - source-gitbook-products-registry-registry-developer-zone-api-documentation-readme
  - source-gitbook-products-registry-registry-design-partner-apis
  - source-gitbook-products-registry-registry-design-registrant-authentication-oidc-widget-readme
  - concept-change-management
  - concept-ingestion-pipeline
  - concept-rbac-permissions
  - comparison-registry-gen2-architecture
tags:
  - api
  - registry
  - gen2
  - rest
  - comparison
created: 2026-05-02
updated: 2026-05-02
confidence: high
---

## Purpose

This comparison answers: what are the three HTTP API surfaces of the OpenG2P Registry Gen2 system, who is each intended for, and how do their scope, authentication model, and endpoint structures differ?

## Cluster

All three API packages are co-located in [[entity-openg2p-registry-gen2-apis]] as a Python FastAPI monorepo. Each is a separate FastAPI application mounted at a distinct path prefix and deployed as a separate Kubernetes Deployment by [[entity-openg2p-registry-gen2-deployment]]:

- **Staff Portal API** — the administrative surface for registry staff operators.
- **Partner API** (`/partner`, `/dci`) — the integration surface for external partner systems.
- **Beneficiary Portal API** (`/beneficiary_portal`) — the self-service surface for registered beneficiaries.

## How they fit together

All three packages share the same underlying infrastructure:
- Business logic is delegated to `openg2p-registry-core` controller services.
- Authentication is enforced via the shared `openg2p-fastapi-auth` and `iam_core` libraries, backed by Keycloak.
- All three read from and write to the same PostgreSQL database via shared ORM models.
- Each is deployed as a separate Kubernetes Deployment and exposed via its own Istio Gateway + VirtualService when enabled.

**Consumer relationships:**
- [[entity-openg2p-registry-gen2-staff-portal-ui]] (Next.js) is the primary consumer of the Staff Portal API; it does not call the Partner or Beneficiary Portal APIs directly.
- External partner systems (agencies, other registries) call the Partner API to ingest bulk data or perform DCI-compliant registry searches.
- The ingestion pipeline in [[entity-openg2p-registry-gen2-core]] is triggered by data arriving at the Partner API's `ingest_data` endpoint.
- Registrants access the Beneficiary Portal API to query their own register data via a self-service portal.

## Distinctions

| Dimension | Staff Portal API | Partner API | Beneficiary Portal API |
|---|---|---|---|
| **Audience** | Registry staff (admins, operators) | External partner systems / agencies | Registered beneficiaries (self-service) |
| **Path prefix** | Multiple controller groups (see below) | `/partner`, `/dci`, `/ping` | `/beneficiary_portal` |
| **Endpoint count** | 40+ endpoints across 8+ controller groups | 3 endpoints | 3 implemented; 2 more stubbed |
| **HTTP methods** | POST for all data ops; GET `/ping` | POST for ingest; POST for DCI search; GET `/ping` | POST |
| **Permission model** | Fine-grained per-endpoint permissions annotated in code | Partner authentication via signature validation against `IncomingModelSignaturePatterns` | Authenticated registrant identity via OIDC |
| **Standards** | OpenG2P-internal permission model | DCI-compliant search envelope (`DciSearchRequestEnvelope` / `DciSearchResponseEnvelope`) | OpenG2P-internal |
| **Key operations** | Register config, data models, change requests, ingestion config/data, documents, completion scores, attributes, intake forms, outgestion, VC config | Bulk data ingest (any data model), DCI-envelope registry search | Register list, register detail, register sections |
| **Enabled by default** | Yes | Yes | No (disabled in Farmer Registry and NSR default deployments) |
| **HPA support** | Yes | Yes | Yes |

**Staff Portal API controller groups (all use POST except health check):**

| Controller group | Path prefix | Scope |
|---|---|---|
| Register metadata | `/registry-config` | Registry configuration CRUD |
| Data models | `/data-model` | Data model definitions CRUD |
| Ingestion config | `/ingestion-config` | Key paths, semantic patterns, templates, subscription logs |
| Ingestion data | `/ingestion-data` | Query ingestion summary, raw/enriched payloads |
| Documents | `/documents` | Upload and retrieve document attachments |
| Change requests | `/change-requests-core-data` | Create, approve, reject change requests |
| Completion score | `/completion-score` | Ideal and computed scores at register/section/record levels |
| Attributes | `/attributes` | Reference and lookup data |
| Intake form data | `/intake-form-data` | Submit, approve, reject intake form submissions |

Representative Staff Portal API permission requirements (showing the permission surface visible in code):
`dataModel:create`, `dataModel:view`, `dataModel:edit`, `dataModel:delete`, `ingestKeyPath:create`, `ingestKeyPath:view`, `incomingMessage:view`, `changeRequest:create`, `changeRequest:approve`, `completionScore:view`, `referenceData:view`, `intakeForm:create`, `intakeForm:approve`, `register:view`

**Partner API endpoints:**

| Endpoint | Purpose |
|---|---|
| `POST /partner/ingest_data` | Accepts bulk payload; `?data_model=` query param selects the model |
| `POST /dci/registry/sync/search` | DCI-compliant synchronous registry search |
| `GET /ping` | Health check |

**Beneficiary Portal API endpoints (implemented):**

| Endpoint | Purpose |
|---|---|
| `POST /beneficiary_portal/get_register` | Retrieve a specific register |
| `POST /beneficiary_portal/get_all_registers` | Retrieve all accessible registers |
| `POST /beneficiary_portal/get_register_sections` | Retrieve sections of a register |

Application endpoints (`get_my_applications`, `get_application`, `submit_application`) are stubbed in `application_controller.py` but not yet implemented at the ingested commit.

## Open questions

- The Beneficiary Portal API is disabled by default in both Farmer Registry and NSR deployments. The intended activation conditions, and how beneficiary OIDC authentication (see [[source-gitbook-products-registry-registry-design-registrant-authentication-oidc-widget-readme]]) differs from staff authentication in practice, are not fully documented in available sources.
- The Partner API design page ([[source-gitbook-products-registry-registry-design-partner-apis]]) is a placeholder stub; the full authentication and authorisation design for partner systems — beyond signature pattern matching — is not yet documented.
- The outgestion pipeline endpoints present in the Staff Portal API controller list are referenced but not fully documented in available sources (the outgestion design page is also a stub).
- The `/dci/registry/sync/search` endpoint implements DCI-compliant search. Whether the `DciSearchRequestEnvelope` and `DciSearchResponseEnvelope` schemas are defined in this repo or inherited from `openg2p-registry-gen2-standards` is not confirmed from available sources.
