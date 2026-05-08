---
title: Registry Gen2 API Surfaces — Staff Portal vs Partner vs Beneficiary Portal
type: comparison
slug: comparison-registry-gen2-api-surfaces
sources:
  - raw/repos/openg2p-registry-gen2-apis/README.md
  - raw/repos/openg2p-registry-gen2-apis/docs/openapi/openapi-partner.json
  - raw/repos/openg2p-registry-gen2-apis/docs/openapi/openapi-staff-portal.json
  - >-
    raw/repos/openg2p-registry-gen2-apis/openg2p-registry-bene-portal-api/src/openg2p_registry_bene_portal_api/controllers/__init__.py
  - >-
    raw/repos/openg2p-registry-gen2-apis/openg2p-registry-bene-portal-api/src/openg2p_registry_bene_portal_api/controllers/register_controller.py
  - >-
    raw/repos/openg2p-registry-gen2-apis/openg2p-registry-partner-api/src/openg2p_registry_partner_api/ingestion/controllers/g2p_ingest_controller.py
  - >-
    raw/repos/openg2p-registry-gen2-apis/openg2p-registry-staff-portal-api/src/openg2p_registry_staff_portal_api/controllers/__init__.py
related:
  - entity-openg2p-registry-gen2-apis
  - concept-rpc-over-post-envelope
  - concept-openg2p-stack
  - concept-openg2p-security
tags:
  - comparison
  - api
  - staff-portal
  - partner-api
  - beneficiary-portal
  - registry-gen2
  - authentication
created: 2026-05-08T00:00:00.000Z
updated: 2026-05-08T00:00:00.000Z
confidence: high
source_urls:
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-apis/blob/cab0a3af4061d5223bb42795706ccad7856b095b/README.md
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-apis/blob/cab0a3af4061d5223bb42795706ccad7856b095b/docs/openapi/openapi-partner.json
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-apis/blob/cab0a3af4061d5223bb42795706ccad7856b095b/docs/openapi/openapi-staff-portal.json
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-apis/blob/cab0a3af4061d5223bb42795706ccad7856b095b/openg2p-registry-bene-portal-api/src/openg2p_registry_bene_portal_api/controllers/__init__.py
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-apis/blob/cab0a3af4061d5223bb42795706ccad7856b095b/openg2p-registry-bene-portal-api/src/openg2p_registry_bene_portal_api/controllers/register_controller.py
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-apis/blob/cab0a3af4061d5223bb42795706ccad7856b095b/openg2p-registry-partner-api/src/openg2p_registry_partner_api/ingestion/controllers/g2p_ingest_controller.py
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-apis/blob/cab0a3af4061d5223bb42795706ccad7856b095b/openg2p-registry-staff-portal-api/src/openg2p_registry_staff_portal_api/controllers/__init__.py
---
## Purpose

This page answers: *What are the three distinct API surfaces in the Registry Gen2 APIs monorepo, how do they differ in scope and authentication model, and where are the current gaps?* It is the starting point for any developer integrating with the Registry Gen2 backend.

## Cluster

- **Staff Portal API** — administrative back-office surface for registry staff; ~50+ POST endpoints across ~18 controller groups
- **Partner API** — external data-provider surface; two functional endpoints; DCI-protocol-aware
- **Beneficiary Portal API** — citizen self-service surface; three read-only endpoints implemented; application submission is a TODO
- **Agency App API** — field-staff surface; mentioned in the repository description but no structural files surfaced in the ingested snapshot

All four surfaces live in the `openg2p-registry-gen2-apis` monorepo and delegate all business logic to `openg2p_registry_core`. See [[entity-openg2p-registry-gen2-apis]].

## How they fit together

The four APIs are deployed as separate FastAPI services sharing one `openg2p_registry_core` library. This means:

- A single domain change (new data model, new attribute) appears automatically across all surfaces without per-surface code changes.
- Each surface has an independent network footprint: beneficiaries only reach the bene-portal service; external partners only reach the partner API; staff only reach the staff portal service. Network isolation is the security model, not endpoint-level filtering.
- All use the same PostgreSQL database through the shared core — there is no separate data store per API surface.

## Distinctions

| Dimension | Staff Portal API | Partner API | Beneficiary Portal API |
|---|---|---|---|
| Audience | Registry operators and administrators | External data-providing organisations | Citizens / programme beneficiaries |
| Endpoint count | ~50+ POST endpoints, ~18 controller groups | 3 (ingest_data, DCI sync-search, health check) | 3 (get_register, get_all_registers, get_register_sections) |
| HTTP convention | RPC-over-POST exclusively; no GET endpoints; `G2PRequest`/`G2PResponse` envelope | POST on both functional endpoints; DCI endpoint uses DCI envelope schema | Standard REST-ish; no G2P envelope |
| Authentication | `iam_core` `@require_permissions` decorator; `<resource>:<action>` RBAC strings | Separate mechanism (API key or OAuth at gateway); `iam_core` not used | `openg2p_fastapi_auth` `AuthFactory`; distinct from staff RBAC |
| Write operations | Full CRUD plus approve/reject workflows for change requests and intake forms | Write-only (ingest raw partner data into staging tables) | Read-only (returns register metadata) |
| State machine owned | Intake form (DRAFT→FINAL→APPROVED/REJECTED), Change request (created→approved/rejected) | None (write and forget into `IncomingRawData`; Gen2 Core pipeline continues) | None |
| Notable gaps | None — surface appears complete | None | Application submission endpoints (`get_my_applications`, `submit_application`) are entirely TODO placeholder comments |
| OpenAPI spec | `openapi-staff-portal.json` | `openapi-partner.json` | Not present in ingested files |

## Open questions

- The **Agency App API** is referenced in the repository description but no controller files were captured in the ingested structural snapshot. It is unclear whether this API exists yet or is planned.
- The **Beneficiary Portal API** application submission surface is fully unimplemented. There is no timeline in the available sources for when `submit_application` and related endpoints will be built.
- The **Partner API authentication** mechanism (API key vs OAuth vs mTLS) is not visible in the controller files. It is presumably handled at the gateway or ingress layer, but this is not confirmed in the ingested sources.
- Whether the **Agency App API** uses the same `iam_core` RBAC model as the staff portal or a separate mechanism (like the beneficiary portal's `AuthFactory`) is unknown.
