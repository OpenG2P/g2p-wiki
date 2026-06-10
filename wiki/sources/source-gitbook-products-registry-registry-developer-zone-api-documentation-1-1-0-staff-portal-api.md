---
title: Staff Portal API — Registry Gen2 v1.1.0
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
  - gen2
  - openapi
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 10ef717c6ab49e0b989779baaf80f0533dbaf697ebe0c9dd8ae42aa4aea8ac37
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/developer-zone/api-documentation/1.1.0/staff-portal-api
---
## Origin

GitBook page at `products/registry/registry/developer-zone/api-documentation/1.1.0/staff-portal-api.md`, rendering operations from the OpenAPI spec `openg2p-registry-gen2-apis` v1.1.0 at `https://raw.githubusercontent.com/OpenG2P/openg2p-registry-gen2-apis/1.1.0/docs/openapi/openapi-staff-portal.json`.

## Summary

This page is the v1.1.0 reference documentation for the OpenG2P Registry Gen2 Staff Portal API. It is structured entirely as a rendered OpenAPI spec — each `{% openapi-operation %}` directive pulls a single endpoint from the canonical JSON spec hosted on GitHub. The API spans roughly 150+ POST endpoints across approximately 25 controller groups, covering the full lifecycle of registry administration: configuration and theming, register and section/tab metadata management, data ingestion and outgestion, change request workflows, intake forms, deduplication, completion scoring, verifiable credential configuration, document storage, and registrant authentication. Nearly all endpoints are POST; only `/registrant-auth/callback` and `/ping` are GET. The authoritative machine-readable spec is the JSON file referenced throughout.

## Key claims

- The Staff Portal API at v1.1.0 is defined by the OpenAPI spec at `https://raw.githubusercontent.com/OpenG2P/openg2p-registry-gen2-apis/1.1.0/docs/openapi/openapi-staff-portal.json`.
- The API is RPC-shaped: virtually all operations use POST regardless of whether they read or write data.
- Controller groups present in v1.1.0: `registry-config`, `registry-theme`, `registry-language`, `register-metadata`, `register-tab-metadata`, `register-section-metadata`, `vc-config`, `register-data`, `change-requests`, `change-requests-core-data`, `ingestion-config`, `data-model`, `ingestion-data`, `outgestion-config`, `documents`, `templates`, `attributes`, `input-mechanism-metadata`, `input-mechanism-data`, `verifications`, `intake-form-data`, `intake-form-metadata`, `completion-score`, `registrant-auth`, and a `/ping` health endpoint.
- Deduplication is configurable per register: endpoints exist to toggle dedup (`update_dedup_is_enabled`), set a threshold score (`update_dedup_threshold_score`), and update the deduplication schema.
- Change requests exist at two levels: general change requests (`/change-requests/`) and core-data change requests (`/change-requests-core-data/`) — both support create/approve/reject.
- Cross-register change tracking is a distinct concept: `/change-requests/get_cross_register_changes` and `/change-requests/get_number_of_cross_register_changes` surface propagated changes across registers.
- Intake forms have their own parallel metadata + data surface (`intake-form-metadata`, `intake-form-data`), with lifecycle operations (save → finalize → approve/reject) mirroring change-request patterns.
- Completion scoring is per-register and per-section, with both ideal and computed score endpoints.
- Registrant authentication has its own controller group (`register-data` auth endpoints + `/registrant-auth/callback`), supporting multiple authentication providers queried via `get_available_authentication_providers`.
- Outgestion is configured via topics and templates under `/outgestion-config/`, with a `toggle_topicstatus` and `re_register_topic` lifecycle.
- Ingestion configuration covers incoming key paths, semantic patterns, templates, and subscription activity logs.
- The `/ingestion-data/` group exposes both raw payloads and enriched/transformed payloads for ingested records.

## Terminology introduced

- **Register** — a named data store within the registry, with its own schema, sections, tabs, and configuration; registers can be parent or child (hierarchical).
- **Register section** — a sub-unit of a register that groups related data fields; has its own UI schema.
- **Register tab** — a UI-level grouping of sections within a register.
- **Change request** — a proposed modification to registry data requiring approval; exists at both general and core-data levels.
- **Cross-register change** — a change request that propagates effects across multiple registers.
- **Core data change request** — a separate change-request pathway for core (identity) data fields, distinct from the general change-request flow.
- **Intake form** — a structured data-collection form associated with a register; submissions go through a save → finalize → approve/reject lifecycle.
- **Completion score** — a computed measure of how complete a registry record is, relative to an ideal score defined per register/section.
- **Deduplication schema** — per-register configuration defining which fields and logic are used for duplicate detection.
- **Semantic pattern** — an ingestion-config concept that maps field patterns to semantic meaning during data ingestion.
- **Incoming key path** — ingestion-config concept defining how to navigate the raw inbound payload to extract field values.
- **Outgestion topic** — a configured publish target for registry change events; has enable/disable lifecycle and re-registration capability.
- **VC configuration** — verifiable credential issuance configuration scoped to a register, including a descriptor schema.
- **Input mechanism** — an abstraction over how data enters the registry (e.g., file import, VC scan); configuration is per-mechanism type.
- **G2P attribute** — a standardised attribute type used across G2P systems, queried via `/attributes/get_g2p_attribute_values`.
- **Subscription activity log** — an audit log entry for a partner's subscription activity within the ingestion pipeline.

## Cross-references

- OpenG2P Registry Gen2 APIs repository (`openg2p-registry-gen2-apis` v1.1.0)
- OpenG2P Registry Gen2 Staff Portal (the UI consuming this API)
- OpenG2P Registry Gen2 Core (backend service implementing these endpoints)
- OpenG2P IAM / identity provider (referenced by registrant authentication endpoints)
- OpenG2P Social Registry (registers are the core data model of the social registry product)
- MOSIP / other identity providers (implied by `get_available_authentication_providers`)
- DCI sync-search protocol (implied by registry search patterns and cross-register concepts)

## Notes for synthesis

- This page contains no prose — it is purely a rendered OpenAPI reference. All semantic meaning must be inferred from endpoint names and group structure; the JSON spec is authoritative for request/response schemas.
- The existence of two separate change-request controller groups (`change-requests` vs `change-requests-core-data`) implies a meaningful domain distinction between core-identity data and register-level data changes; this split is worth surfacing in entity pages.
- The `intake-form` surface (metadata + data + lifecycle) is substantial enough to merit its own treatment in an entity or concept page — it is not merely a UI form but a full data-entry and approval workflow.
- The `outgestion-config` group with `toggle_topicstatus` and `re_register_topic` suggests a pub/sub or webhook-style notification system for downstream consumers; the mechanism (Kafka, webhooks, etc.) is not determinable from this source alone.
- The `registrant-auth/callback` GET endpoint is anomalous in an otherwise all-POST API — it is likely an OAuth2/OIDC redirect callback.
- The `completion-score` group's distinction between *ideal* and *computed* scores is a notable design choice worth capturing in a concept page.
