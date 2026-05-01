---
title: Staff Portal API
type: source
slug: >-
  source-gitbook-products-registry-registry-developer-zone-api-documentation-staff-portal
sources:
  - >-
    gitbook/products/registry/registry/developer-zone/api-documentation/staff-portal-api.md
related: []
tags:
  - registry
  - api
  - staff-portal
  - openapi
  - gen2
created: 2026-05-01T00:00:00.000Z
updated: 2026-05-01T00:00:00.000Z
confidence: high
source_hash: 2eae520dc12e3416f4f52d6dcffb23bbef5b50fa05006aca10c132f2e9ddb192
---
## Origin

GitBook page at `gitbook/products/registry/registry/developer-zone/api-documentation/staff-portal-api.md`, referencing the OpenAPI spec at `https://raw.githubusercontent.com/OpenG2P/openg2p-registry-gen2-apis/develop/docs/openapi/openapi-staff-portal.json`.

## Summary

This source documents the full REST API surface consumed by the OpenG2P Registry Staff Portal UI, defined in the `openg2p-registry-gen2-apis` repository under the `develop` branch. All endpoints use HTTP POST (except `GET /ping`) and are grouped into functional namespaces: registry configuration, register metadata, register data, intake form metadata and data, change requests, ingestion configuration and data, outgestion configuration, documents, verifications, VC configuration, and UI helpers. The API is specified via OpenAPI and covers the complete lifecycle of registry operations from configuration and schema management through data ingestion, deduplication, change-request workflows, and verifiable-credential issuance.

## Key claims

- The Staff Portal API is defined in a dedicated OpenAPI spec (`openapi-staff-portal.json`) in the `openg2p-registry-gen2-apis` repository on the `develop` branch.
- All functional endpoints use `POST`; the only `GET` endpoint is `/ping` (health check).
- Registry configuration endpoints (`/registry-config/`) support create, get, update operations and expose pending change request counts and earliest-pending-request queries.
- Register metadata endpoints (`/register-metadata/`) cover full CRUD for registers, their schemas, sections, tabs, deduplication settings (enable/disable, threshold score, deduplication schema), search result schema, and UI schemas for sections.
- Register data endpoints (`/register-data/`) support searching registers, retrieving subject records, section and tab records, version history, deduplication results (both register-level and change-request-level), and schema definitions per section.
- Change request endpoints (`/change-requests/`) support create, approve, reject, list, and search operations, plus cross-register change tracking and verification attachment.
- Intake form endpoints cover form metadata retrieval, submission lifecycle (get, search, approve, reject, finalize, save draft).
- Ingestion configuration endpoints manage data models, incoming key paths, semantic patterns, templates, subscription activity logs, and active-status toggling.
- Ingestion data endpoints support summary retrieval, search, and raw/enriched payload access.
- Outgestion configuration endpoints manage outgoing templates and topics (create, get, update, delete, toggle status, re-register).
- Document endpoints handle file URL retrieval, document upload, and fetching documents for change requests and sections.
- VC configuration endpoints (`/vc-config/`) support create, list, get per register, edit descriptor schema, and remove operations for verifiable credential configurations.
- Verification endpoints support adding and retrieving verifications (both for records and for change requests).
- A UI helper endpoint (`/ui_helper/get_all_input_mechanisms`) returns available input mechanism types.
- The API uses a consistent request/response envelope pattern with `G2PRequestHeader`/`G2PResponseHeader`, pagination via `G2PPaginationRequest`/`G2PPaginationResponse`, and a standardised `G2PResponseStatus`.

## Terminology introduced

- **Staff Portal API** — the backend API exclusively consumed by the Registry Staff Portal UI.
- **Register** — a configurable data registry instance within the OpenG2P Registry system.
- **Register section** — a sub-division of a register with its own schema and UI schema.
- **Register tab** — a UI grouping of sections within a register view.
- **Intake form** — a data-collection form whose submissions flow into a registry register via an approval workflow.
- **Change request** — a proposed modification to registry data that must be approved or rejected before being applied.
- **Cross-register change** — a change request that affects more than one register simultaneously.
- **Deduplication schema** — the field configuration used to detect duplicate records within a register.
- **Incoming key path** — a JSONPath-style mapping that locates specific fields in ingested payloads.
- **Semantic pattern** — a transformation or recognition rule applied during ingestion to interpret incoming data.
- **Outgestion topic** — a publish/subscribe topic through which registry data changes are broadcast to external consumers.
- **VC configuration** — verifiable credential issuance settings bound to a register, including descriptor schema.
- **G2P attribute values** — standardised enumerated attribute values used across OpenG2P forms and records.
- **Completion score** — implied by presence of deduplication threshold score; a numeric measure of record completeness or match confidence.

## Cross-references

- OpenG2P Registry (Gen2) — the system this API serves
- `openg2p-registry-gen2-apis` GitHub repository — canonical home of the OpenAPI spec
- Staff Portal UI — the frontend consumer of this API
- WebSub / outgestion topics — referenced via topic management endpoints
- Verifiable Credentials (VC) — referenced via `/vc-config/` endpoints, implies integration with an identity/credential issuance system (e.g., Inji or MOSIP)
- Deduplication subsystem — referenced via deduplication configuration and results endpoints
- Intake form system — referenced via intake form metadata and data endpoints

## Notes for synthesis

- The source is a GitBook page that embeds OpenAPI operations by reference; the actual request/response schemas are defined externally in `openapi-staff-portal.json`. The full schema list is included in the source but individual field definitions are not reproduced here.
- The endpoint inventory is comprehensive and machine-readable via the OpenAPI spec; entity synthesis should pull directly from the spec rather than this summary for precise signatures.
- All endpoints being POST (except ping) is architecturally notable — it suggests a command/query envelope pattern rather than REST resource conventions; synthesis should flag this for the entity page.
- The `develop` branch URL means the spec may evolve; entity pages derived from it should pin to a commit SHA when possible.
