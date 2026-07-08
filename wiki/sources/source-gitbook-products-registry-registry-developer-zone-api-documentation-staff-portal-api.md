---
title: 'Source: Staff Portal API (GitBook)'
type: source
slug: >-
  source-gitbook-products-registry-registry-developer-zone-api-documentation-staff-portal-api
sources:
  - >-
    gitbook/products/registry/registry/developer-zone/api-documentation/staff-portal-api.md
related:
  - entity-openg2p-staff-portal-ui
tags:
  - registry
  - api
  - staff-portal
  - openapi
  - gen2
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 2eae520dc12e3416f4f52d6dcffb23bbef5b50fa05006aca10c132f2e9ddb192
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/developer-zone/api-documentation/staff-portal-api
---
## Origin

GitBook page at `gitbook/products/registry/registry/developer-zone/api-documentation/staff-portal-api.md`, which is a rendered index of the Staff Portal API — all operations rendered via GitBook's `{% openapi-operation %}` directive against the canonical spec at `https://raw.githubusercontent.com/OpenG2P/openg2p-registry-gen2-apis/develop/docs/openapi/openapi-staff-portal.json`.

## Summary

This page is a GitBook rendering of the complete OpenAPI specification for the Registry Gen2 Staff Portal backend. It lists every POST endpoint (plus one GET `/ping` health check) across eleven controller groups: `registry-config`, `register-metadata`, `intake-form-metadata`, `intake-form-data`, `verifications`, `documents`, `attributes`, `ui_helper`, `outgestion-config`, `ingestion-data`, `ingestion-config`, `register-data`, and `change-requests`. The page is entirely a façade — it contains no narrative prose, no rationale, and no request/response examples beyond what the OpenAPI spec itself provides. Its primary value as a source is confirming that the canonical spec is `openapi-staff-portal.json` from the `openg2p-registry-gen2-apis` repository and enumerating the controller groupings visible in the path prefixes.

## Key claims

- The canonical machine-readable spec is `openapi-staff-portal.json` in the `openg2p-registry-gen2-apis` repository (`develop` branch).
- All endpoints are POST except `/ping` (GET), confirming the API is RPC-shaped rather than REST.
- Eleven controller-group path prefixes are present: `registry-config`, `register-metadata`, `intake-form-metadata`, `intake-form-data`, `verifications`, `documents`, `attributes`, `ui_helper`, `outgestion-config`, `ingestion-data`, `ingestion-config`, `register-data`, `change-requests`.
- The `register-metadata` group is the largest, covering register CRUD, schema management, deduplication configuration, section/tab management, UI schema, and search-result schema.
- The `change-requests` group covers the full change-request lifecycle: create, approve, reject, list, search, cross-register changes, and verification attachment.
- The `ingestion-config` group manages data models, incoming key-path mappings, semantic patterns, templates, and subscription activity logs — the configuration side of the partner ingest pipeline.
- The `outgestion-config` group manages outbound topics and templates for data egress.
- The `register-data` group supports subject record retrieval, section/tab record reads, deduplication results (per-register and per-change-request), version history, and register-level search.
- The `intake-form-data` group covers the intake-form submission workflow: draft, approve, reject, finalize.
- A `vc-config` group manages Verifiable Credential configurations per register (create, get, edit descriptor schema, remove).

## Terminology introduced

- **Staff Portal API** — the backend API consumed exclusively by the Staff Portal UI; distinct from partner-facing or DCI-facing APIs.
- **register** — a named registry dataset managed by the system; registers have schemas, sections, tabs, and deduplication config.
- **register section** — a sub-unit of a register's data model, with its own schema and UI schema.
- **register tab** — a UI grouping within a register's detail view, containing one or more sections.
- **change request** — a proposed modification to a register record; follows an approval workflow (create → pending → approve/reject).
- **cross-register change** — a change request that propagates updates across multiple registers.
- **data model** — an ingestion-side schema mapping that describes how incoming partner data is structured and keyed.
- **incoming key path** — configuration specifying where to extract fields (message ID, sender, signature, payload list) from an incoming message envelope.
- **semantic pattern** — an ingestion-config construct, likely a field-classification or transformation rule applied to incoming data.
- **outgestion topic** — a Kafka or messaging topic configured for outbound data egress.
- **VC configuration** — Verifiable Credential issuance configuration associated with a register, including a descriptor schema.
- **intake form** — a data-collection form whose submissions flow through an approval workflow before entering the register.
- **completion score** — implied by deduplication result data structures; a numeric similarity score used to identify potential duplicates.

## Cross-references

- OpenG2P Registry Gen2 APIs repository (`openg2p-registry-gen2-apis`) — the source of `openapi-staff-portal.json`
- Staff Portal UI — the consumer of this API
- Registry Gen2 Core — the service implementing these endpoints
- Partner ingest pipeline — driven by `ingestion-config` and `ingestion-data` endpoint groups
- MOSIP / IAM — implied by verification and VC configuration endpoints

## Notes for synthesis

- This source contains no prose rationale; all meaning must be inferred from endpoint naming patterns. Entity and concept pages should derive intent from the OpenAPI spec directly, not from this GitBook page.
- The `vc-config` group (Verifiable Credential configuration) is notable and warrants its own concept page if VC issuance is a first-class feature of Registry Gen2.
- The presence of `intake-form-metadata` and `intake-form-data` as distinct controller groups suggests intake forms are a separate subsystem from direct register-data mutation via change requests — the synthesis pass should determine whether these are two separate ingest paths or whether intake forms eventually produce change requests.
- `outgestion-config` (topics + templates) implies an event-driven egress path; synthesis should connect this to any Kafka or messaging infrastructure described elsewhere.
- The `cross-register changes` endpoints suggest a hub-and-spoke or federated register model where changes in one register can propagate; this is architecturally significant and should be captured in a concept page.
