---
title: Staff Portal API
type: source
slug: >-
  source-gitbook-products-registry-registry-developer-zone-api-documentation-staff-portal-api
sources:
  - >-
    gitbook/products/registry/registry/developer-zone/api-documentation/staff-portal-api.md
related:
  - entity-openg2p-registry-gen2-apis
tags:
  - registry
  - api
  - staff-portal
  - openapi
  - gen2
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: 2eae520dc12e3416f4f52d6dcffb23bbef5b50fa05006aca10c132f2e9ddb192
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/developer-zone/api-documentation/staff-portal-api
---
## Origin

GitBook page at `gitbook/products/registry/registry/developer-zone/api-documentation/staff-portal-api.md`, referencing the OpenAPI spec hosted at `https://raw.githubusercontent.com/OpenG2P/openg2p-registry-gen2-apis/develop/docs/openapi/openapi-staff-portal.json`.

## Summary

This page documents the full set of REST APIs consumed by the OpenG2P Registry Gen2 Staff Portal UI. All endpoints use HTTP POST (except `/ping` which is GET) and are grouped into functional domains: registry configuration, register metadata management, register data access, change requests, intake form metadata and data, ingestion configuration and data, outgestion configuration, documents, verifications, VC configuration, and UI helpers. The API spec is defined in the `openg2p-registry-gen2-apis` repository on the `develop` branch. The page enumerates over 100 individual operations alongside a comprehensive set of request/response schema definitions.

## Key claims

- All Staff Portal API endpoints use HTTP POST except `/ping` (GET).
- The OpenAPI spec is sourced from `openg2p-registry-gen2-apis` repository, `develop` branch, at `docs/openapi/openapi-staff-portal.json`.
- Endpoint groups include: `registry-config`, `register-metadata`, `register-data`, `change-requests`, `intake-form-metadata`, `intake-form-data`, `ingestion-config`, `ingestion-data`, `outgestion-config`, `documents`, `verifications`, `vc-config`, `attributes`, and `ui_helper`.
- Registry configuration operations: `create_registry_configuration`, `get_registry_configuration`, `update_registry_configuration`, `get_number_of_requests_pending`, `get_earliest_pending_change_request`.
- Register metadata operations include CRUD for registers, schema management, deduplication configuration (enable/disable, threshold score, deduplication schema), search result schema, sections (CRUD + UI schema), and tabs (CRUD).
- Register data operations cover record retrieval (subject record, section records, tab records, history, versions by date, number of versions), register summary, search within a register, deduplication results (for register and change requests), and schema definition lookup.
- Change request operations: create, approve, reject, list (pending count, cross-register changes count, change requests), get single, search, verifications for change request, and summary data.
- Intake form operations cover metadata retrieval (by form ID, by register) and data operations (submissions summary, search, get, reject, approve, finalize, save draft).
- Ingestion configuration covers data models (CRUD), incoming key paths (CRUD), semantic patterns (CRUD), templates (CRUD), subscription activity logs, and per-field key path edits (message ID, sender, signature, signature payload, list flag, list element path).
- Ingestion data operations: get enriched/transformed payload, get raw payload, search in ingestion data, get ingestion summary data.
- Outgestion configuration covers topics (create, get, get all, update, delete, re-register, toggle status) and templates (create, get, update, delete).
- Document operations: get file URL, get change request documents, get section documents, upload documents.
- VC (Verifiable Credential) configuration operations: get for register, get all, create, edit descriptor schema, remove.
- The `attributes` group exposes `get_g2p_attribute_values`.
- The `ui_helper` group exposes `get_all_input_mechanisms`.

## Terminology introduced

- **Staff Portal API** — the backend API layer consumed exclusively by the Registry Gen2 Staff Portal UI.
- **register** — a named data collection within the Registry, with its own schema, sections, tabs, and deduplication settings.
- **register section** — a logical grouping of fields within a register, with its own JSON schema and UI schema.
- **register tab** — a UI-level tab grouping one or more sections within a register view.
- **change request** — a proposed modification to registry data submitted for approval workflow.
- **cross-register change** — a change request that affects records spanning multiple registers.
- **intake form** — a data-entry form associated with a register for capturing new submissions.
- **submission** — a filled intake form pending review (can be approved, rejected, finalized, or saved as draft).
- **ingestion data model** — a configuration artefact defining how incoming data payloads map to registry fields.
- **incoming key path** — a JSONPath-style locator within an ingestion payload for extracting a specific field.
- **semantic pattern** — a pattern within ingestion configuration used for structured field recognition.
- **outgestion topic** — a pub/sub topic configuration for exporting registry data to downstream consumers.
- **outgestion template** — a template defining the shape of data published to an outgestion topic.
- **VC configuration** — configuration governing Verifiable Credential issuance for a register, including descriptor schema.
- **deduplication schema** — the field set and rules used to detect duplicate records within a register.
- **G2P attribute** — a standard attribute from the G2P attribute vocabulary, retrievable via `get_g2p_attribute_values`.

## Cross-references

- OpenG2P Registry Gen2 (the product this API serves)
- `openg2p-registry-gen2-apis` repository (source of the OpenAPI spec)
- Staff Portal UI (the consumer of these APIs)
- Verifiable Credentials (VC) subsystem within the Registry
- Deduplication subsystem within the Registry
- Ingestion pipeline (ingestion-config and ingestion-data endpoint groups)
- Outgestion / data export pipeline (outgestion-config endpoint group)

## Notes for synthesis

- The page is an API reference stub — it embeds GitBook `openapi-operation` tags that render live from the spec; the actual request/response schemas are not reproduced in the markdown source but are listed by name in the `openapi-schemas` block at the end. The schema definitions themselves must be fetched from the OpenAPI JSON file for full detail.
- The full OpenAPI spec URL (`https://raw.githubusercontent.com/OpenG2P/openg2p-registry-gen2-apis/develop/docs/openapi/openapi-staff-portal.json`) is on the `develop` branch and is not pinned to a commit SHA — the entity synthesis pass should resolve and pin this.
- All POST endpoints follow a consistent request/response envelope pattern (G2PRequestHeader / G2PResponseHeader, G2PResponseStatus, G2PPaginationRequest / G2PPaginationResponse) visible in the schema list, indicating a standardised G2P API envelope convention.
- No authentication mechanism is described in this page; it should be documented elsewhere (possibly in a separate auth or deployment page).
