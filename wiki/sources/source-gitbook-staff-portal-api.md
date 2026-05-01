---
title: Staff Portal API (Registry)
type: source
slug: source-gitbook-staff-portal-api
sources: [gitbook/products/registry/registry/developer-zone/api-documentation/staff-portal-api.md]
related: []
tags: [registry, api, staff-portal, openapi, gen2]
created: 2026-05-01
updated: 2026-05-01
confidence: high
---

## Origin

GitBook page at `gitbook/products/registry/registry/developer-zone/api-documentation/staff-portal-api.md`, referencing the OpenAPI spec hosted at `https://raw.githubusercontent.com/OpenG2P/openg2p-registry-gen2-apis/develop/docs/openapi/openapi-staff-portal.json`.

## Summary

This source documents the full HTTP API surface consumed by the Registry Staff Portal UI, drawn from the `openg2p-registry-gen2-apis` repository (develop branch). The API is organised into functional groups covering registry configuration, register metadata management, register data access, intake form handling, change requests, ingestion configuration and data, outgestion configuration, document management, verifications, and verifiable credential (VC) configuration. All listed endpoints use the POST method except for a single health-check endpoint (`GET /ping`). The spec also enumerates an extensive set of request/response schema types used across these endpoints.

## Key claims

- The Staff Portal API is defined in an external OpenAPI spec at `openg2p-registry-gen2-apis/develop/docs/openapi/openapi-staff-portal.json`.
- All functional endpoints use POST; the only GET endpoint is `/ping` (health check).
- **Registry configuration** endpoints: `POST /registry-config/create_registry_configuration`, `get_registry_configuration`, `update_registry_configuration`, `get_number_of_requests_pending`, `get_earliest_pending_change_request`.
- **Register metadata** endpoints cover full CRUD for registers, their schemas, sections, tabs, deduplication settings, search result schema, section UI schema, and section tab layout (approx. 20+ endpoints under `/register-metadata/`).
- **Register data** endpoints support searching, retrieving subject records, section and tab records, deduplication results, record history, versioning, and schema definitions (approx. 13 endpoints under `/register-data/`).
- **Intake form** endpoints cover form metadata retrieval, submission summary, searching submissions, getting/approving/rejecting/finalizing/saving-draft submissions (under `/intake-form-metadata/` and `/intake-form-data/`).
- **Change requests** endpoints cover create, approve, reject, list, get, search, cross-register changes, and verification management (approx. 12 endpoints under `/change-requests/`).
- **Ingestion configuration** endpoints manage data models, incoming key paths, semantic patterns, templates, subscription activity logs, and active status (approx. 20 endpoints under `/ingestion-config/`).
- **Ingestion data** endpoints support summary, search, and raw/enriched payload retrieval (under `/ingestion-data/`).
- **Outgestion configuration** endpoints manage outgoing templates and topics (CRUD + toggle/re-register, under `/outgestion-config/`).
- **Document** endpoints handle file URL retrieval, change-request documents, section documents, and document upload (under `/documents/`).
- **Verification** endpoints: `POST /verifications/add_verification` and `POST /verifications/get_verifications`.
- **VC configuration** endpoints manage verifiable credential configurations per register: create, get, get-all, edit descriptor schema, remove (under `/vc-config/`).
- **UI helper** endpoint: `POST /ui_helper/get_all_input_mechanisms`.
- The API uses a common `G2PRequestHeader` / `G2PResponseHeader` / `G2PResponseStatus` envelope pattern and `G2PPaginationRequest` / `G2PPaginationResponse` for paginated results.

## Terminology introduced

- **Register** — a named data collection within the registry; may have a master/child hierarchy (`RegisterRelationEnum`).
- **Register section** — a logical grouping of fields within a register, with its own JSON schema and UI schema.
- **Register tab** — a UI grouping of sections within a register's staff portal view.
- **Intake form** — a data collection form whose submissions flow into a register via an approval workflow (draft → approve/reject → finalize).
- **Change request** — a proposed modification to an existing registry record, subject to approval; cross-register changes are tracked separately.
- **Ingestion configuration** — configuration governing how external data is received: data models, incoming key paths, semantic patterns, templates, and subscription activity logs.
- **Outgestion configuration** — configuration governing how registry data is published outward: outgoing topics and templates.
- **Deduplication** — configurable duplicate-detection on a register, with threshold score and schema settings.
- **VC configuration** — verifiable credential issuance configuration tied to a register, with a descriptor schema.
- **G2P attribute values** — standardised attribute lookup values used across the registry.
- **Input mechanism** — UI input type metadata retrieved via the `ui_helper` group.
- **Semantic pattern** — a named pattern in ingestion configuration used to interpret incoming message structure.

## Cross-references

- OpenG2P Registry (Gen2) — the product this API belongs to.
- `openg2p-registry-gen2-apis` GitHub repository — canonical source of the OpenAPI spec.
- Staff Portal UI — the frontend consumer of all these endpoints.
- MOSIP / identity providers — implied by verification and VC configuration endpoints.
- Intake form subsystem — referenced by intake-form-metadata and intake-form-data endpoint groups.

## Notes for synthesis

- The source is a GitBook page that embeds OpenAPI operations by reference; the actual request/response schemas and parameter details are not reproduced inline — they live in the external JSON spec. Any entity page for the Registry Staff Portal should point to the raw spec file for full endpoint signatures.
- The distinction between `ingestion-config` and `ingestion-data` endpoint groups suggests a two-layer design (configuration plane vs. data plane) worth capturing in an entity page.
- Similarly, `outgestion-config` (no corresponding `outgestion-data` group is listed) may indicate the data plane for outgestion is handled elsewhere.
- The `change-requests` group includes both intra-register and cross-register change tracking; this distinction may be architecturally significant for multi-register deployments.
- No authentication or authorization scheme is described in this source; that detail must come from other sources or the raw OpenAPI spec.
