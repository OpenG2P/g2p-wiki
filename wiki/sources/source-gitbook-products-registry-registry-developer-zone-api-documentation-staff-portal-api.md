---
title: Staff Portal API — GitBook Reference
type: source
slug: >-
  source-gitbook-products-registry-registry-developer-zone-api-documentation-staff-portal-api
sources:
  - >-
    gitbook/products/registry/registry/developer-zone/api-documentation/staff-portal-api.md
related: []
tags:
  - registry
  - api
  - staff-portal
  - openapi
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: 608e40adb8da519377318e913158b938c4651f49534f24dc30c4cf76f84641f0
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/developer-zone/api-documentation/staff-portal-api
---
## Origin

GitBook page at `products/registry/registry/developer-zone/api-documentation/staff-portal-api.md`, which is a rendered index of the OpenAPI spec `openapi-staff-portal.json` published from the `OpenG2P/registry-platform` repository (`develop` branch).

## Summary

This page is a GitBook wrapper around the canonical Staff Portal OpenAPI spec. It lists every operation exposed to the Staff Portal UI, all of which are POST except the single `GET /ping` health-check. The spec organises roughly 180+ operations across 22+ controller groups covering the full lifecycle of registry administration: system configuration, register structure management, data read and search, change-request workflows with verification, ingestion and outgestion configuration, data models, documents, verifiable-credential configuration, intake forms, and completion scoring. The authoritative machine-readable definition is the linked JSON spec; this GitBook page adds no semantics beyond enumerating the operation references.

## Key claims

- All Staff Portal API endpoints use POST except `GET /ping`.
- The canonical spec is `openapi-staff-portal.json` in the `OpenG2P/registry-platform` repository under `apis/docs/openapi/`.
- Controller groups visible in the spec: `registry-config`, `registry-theme`, `registry-language`, `register-metadata`, `register-tab-metadata`, `register-section-metadata`, `vc-config`, `register-data`, `change-requests`, `change-requests-core-data`, `ingestion-config`, `ingestion-data`, `data-model`, `outgestion-config`, `documents`, `templates`, `attributes`, `ui_helper`, `verifications`, `intake-form-data`, `intake-form-metadata`, `completion-score`.
- The `change-requests` group includes sub-operations for verifications, cross-register change tracking, and summary data — indicating a multi-step review workflow backed by the API.
- The `register-data` group exposes versioned record history and deduplication result retrieval, in addition to search and summary endpoints.
- The `ingestion-config` group manages incoming key paths, semantic patterns, templates, and subscription activity logs — suggesting a configurable pipeline for partner data ingestion.
- The `outgestion-config` group manages topics and templates with a `toggle_topicstatus` and `re_register_topic` operation, suggesting topic lifecycle management for outbound data feeds.
- Intake forms have their own parallel structure to registers: metadata (forms, tabs, sections), submission data (save/finalize/approve/reject), and deduplication against both the register and other intake-form submissions.
- The `completion-score` group tracks ideal vs computed data-completeness scores at register and section granularity.

## Terminology introduced

- **Staff Portal API** — the backend API consumed exclusively by the Staff Portal UI, distinct from partner-facing or public-facing APIs.
- **Intake form** — a distinct submission pathway parallel to direct register data entry, with its own metadata, tab/section structure, and approval workflow.
- **Outgestion** — the outbound data distribution layer; topics and templates control what data is published downstream.
- **Completion score** — a measure of data quality/completeness for a record or section, with both an ideal target and a computed actual value.
- **Semantic pattern** — a configurable artefact in ingestion-config, likely used to map or classify incoming data fields.
- **Incoming key path** — a configurable routing or field-mapping construct in the ingestion pipeline.
- **Cross-register change** — a change request that spans more than one register, tracked separately from single-register change requests.

## Cross-references

- Registry Platform (the source repository `OpenG2P/registry-platform`)
- Staff Portal UI (the consumer of this API)
- Verifiable Credentials configuration (`vc-config` group)
- MOSIP or external identity systems (implied by `attributes/get_g2p_attribute_values` and VC configuration)
- Partner data ingestion pipeline (implied by `ingestion-config` subscription activity logs)

## Notes for synthesis

- This GitBook page contains no semantic content beyond the operation list; all detail is in the OpenAPI spec file. Entity synthesis should read `openapi-staff-portal.json` directly for endpoint semantics rather than relying on this page.
- The parallel structure of `register-metadata`/`register-tab-metadata`/`register-section-metadata` and `intake-form-metadata` warrants a note in any entity page: intake forms mirror the register's tab/section hierarchy but are a separate submission pathway with distinct approval states.
- The `change-requests-core-data` group (create/approve/reject for "core data") is distinct from the main `change-requests` group; the distinction between "core data" and regular section data change requests is not explained in this source and warrants investigation.
- No authentication/authorisation scheme is visible in this GitBook page; the spec itself should be consulted to confirm whether all endpoints share the same IAM gate observed in related registry documentation.
