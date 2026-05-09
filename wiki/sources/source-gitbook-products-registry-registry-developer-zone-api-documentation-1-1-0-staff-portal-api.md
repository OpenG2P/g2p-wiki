---
title: Registry Staff Portal API — v1.1.0
type: source
slug: >-
  source-gitbook-products-registry-registry-developer-zone-api-documentation-1-1-0-staff-portal-api
sources:
  - >-
    gitbook/products/registry/registry/developer-zone/api-documentation/1.1.0/staff-portal-api.md
related: []
tags:
  - registry
  - api
  - staff-portal
  - openapi
  - gen2
created: 2026-05-09T00:00:00.000Z
updated: 2026-05-09T00:00:00.000Z
confidence: high
source_hash: 10ef717c6ab49e0b989779baaf80f0533dbaf697ebe0c9dd8ae42aa4aea8ac37
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/developer-zone/api-documentation/1.1.0/staff-portal-api
---
## Origin

GitBook documentation page at `gitbook/products/registry/registry/developer-zone/api-documentation/1.1.0/staff-portal-api.md`, embedding the OpenAPI spec for the Registry Gen2 Staff Portal API at version 1.1.0.

## Summary

This source is a GitBook page that renders the full Staff Portal API surface for OpenG2P Registry Gen2 v1.1.0 by embedding individual OpenAPI operations from the canonical spec hosted at `https://raw.githubusercontent.com/OpenG2P/openg2p-registry-gen2-apis/1.1.0/docs/openapi/openapi-staff-portal.json`. The page lists approximately 160+ endpoints grouped into ~24 controller namespaces covering the complete admin surface: registry and register configuration, data access and search, change request lifecycle, ingestion and outgestion pipelines, intake forms, verifiable credentials, document management, completion scoring, and registrant authentication. With two exceptions (`/registrant-auth/callback` GET and `/ping` GET), every endpoint uses POST — confirming that this API is RPC-shaped rather than REST. The spec is authoritative for path spellings, request/response schemas, and parameter details; this GitBook page is a rendered view of it.

## Key claims

- The canonical OpenAPI spec for Registry Staff Portal v1.1.0 is at `https://raw.githubusercontent.com/OpenG2P/openg2p-registry-gen2-apis/1.1.0/docs/openapi/openapi-staff-portal.json`.
- All endpoints use POST except `/registrant-auth/callback` (GET) and `/ping` (GET).
- The API surface spans ~24 controller groups: `registry-config`, `registry-theme`, `registry-language`, `register-metadata`, `register-tab-metadata`, `register-section-metadata`, `vc-config`, `register-data`, `change-requests`, `change-requests-core-data`, `ingestion-config`, `data-model`, `ingestion-data`, `outgestion-config`, `documents`, `templates`, `attributes`, `input-mechanism-metadata`, `input-mechanism-data`, `verifications`, `intake-form-data`, `intake-form-metadata`, `completion-score`, `registrant-auth`.
- `register-metadata` is the largest controller group (~25 endpoints), managing register lifecycle, schema definitions, tabs, sections, deduplication settings, and search result schema.
- `register-data` (~22 endpoints) covers record retrieval, versioned history, deduplication results, search, score access, and registrant authentication flows.
- `change-requests` and `change-requests-core-data` are distinct namespaces — the former handles section-level change requests; the latter handles core subject data changes with its own create/approve/reject lifecycle.
- `intake-form-data` and `intake-form-metadata` form a parallel subsystem to direct ingestion, with their own save/finalize/approve/reject lifecycle and deduplication results.
- `outgestion-config` manages data publication topics (including toggle/re-register operations) and outbound templates separately from ingestion configuration.
- `completion-score` exposes both ideal (configured) and computed (actual) scores at register and section granularity.
- `ingestion-config` manages incoming key paths, semantic patterns, ingestion templates, and subscription activity logs.
- The `registrant-auth` callback uses GET, making it the only OAuth-style redirect endpoint in an otherwise all-POST surface.

## Terminology introduced

- **Staff Portal API** — the admin/internal-facing API for registry operations, distinct from the Partner API and DCI search API.
- **intake-form** — a structured data-entry mechanism (with tabs and sections) that runs a separate submission/approval lifecycle from direct partner ingestion.
- **outgestion-config** — configuration layer for publishing registry data changes to external subscribers via topics and templates.
- **completion-score** — a configurable metric measuring how completely a record's fields are populated, with both ideal (target) and computed (actual) values.
- **change-requests-core-data** — a distinct change request type scoped to core subject identity data, with its own approval flow separate from section-level change requests.
- **ingestion-config** — the configuration layer for incoming data pipelines, covering key path mappings, semantic patterns, templates, and subscription logs.
- **register-metadata** — the configuration layer describing a register's schema, tabs, sections, deduplication rules, and search result presentation.
- **vc-config** — verifiable credential configuration linked to a register, including descriptor schema for issued credentials.
- **incoming key path** — a mapping rule within ingestion config that defines how fields from partner payloads are routed into register sections.
- **semantic pattern** — an ingestion-config construct for pattern-based field interpretation during ingest.
- **outgestion topic** — a named publication channel in outgestion-config to which registry change events are published.

## Cross-references

- OpenG2P Registry Gen2 (the system this API serves)
- openg2p-registry-gen2-apis repository (hosts the versioned OpenAPI spec)
- Registry Partner API (a separate API surface for partner data submission, documented in a sibling page)
- MOSIP / external identity providers (implicated by the registrant authentication endpoints)
- DCI sync-search protocol (referenced in sibling API documentation pages for this version)

## Notes for synthesis

- The entity page for Registry Gen2 should characterise this surface by controller group (not enumerate paths) and point at the canonical OpenAPI JSON. The ~160-endpoint count and all-POST pattern are the key architectural signals to surface.
- The split between `change-requests` and `change-requests-core-data` is non-obvious from controller naming alone — entity/concept pages should call this out explicitly as a meaningful distinction.
- The intake-form subsystem (metadata + data namespaces) represents a parallel data-entry path that appears to coexist with partner ingestion; the relationship between these two paths warrants a flow or comparison page.
- `outgestion-config`'s `re_register_topic` and `toggle_topicstatus` endpoints suggest topics have a lifecycle state (enabled/disabled, registered/unregistered) worth capturing in an entity or concept page.
- The `registrant-auth` GET callback is structurally anomalous in an all-POST API — it implies an OAuth/OIDC redirect flow for in-person authentication at the staff portal, which is domain-significant and not obvious from the endpoint name alone.
- Completion score exposes both `ideal` and `computed` variants per register and per section — this is a data quality metric pattern that may also appear in the Partner API or intake form flows and is worth cross-referencing.
