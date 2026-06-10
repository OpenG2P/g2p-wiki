---
title: Partner API — Registry Partner Ecosystem
type: source
slug: >-
  source-gitbook-products-registry-registry-developer-zone-api-documentation-partner-api
sources:
  - >-
    gitbook/products/registry/registry/developer-zone/api-documentation/partner-api.md
related: []
tags:
  - registry
  - partner-api
  - dci
  - openapi
  - ingest
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: medium
source_hash: 8d1d249eac930093b3b69702617bafa02e172e0276ad8d50b7871919ec37af19
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/developer-zone/api-documentation/partner-api
---
## Origin

GitBook page at `gitbook/products/registry/registry/developer-zone/api-documentation/partner-api.md`, part of the Registry Developer Zone API documentation section.

## Summary

This page documents the Partner API exposed by the OpenG2P Registry Gen2 system for its partner ecosystem. The API surface is defined by an OpenAPI spec hosted at the `openg2p-registry-gen2-apis` repository on the `develop` branch. The page renders three operations from that spec — data ingestion, DCI-protocol sync-search, and a health-check ping — plus a full schema listing of DCI and G2P envelope types. The spec-driven rendering means the page itself carries no inline path or schema definitions; all detail lives in the referenced OpenAPI JSON.

## Key claims

- The Partner API has exactly three endpoints: `POST /partner/ingest_data`, `POST /dci/registry/sync/search`, and `GET /ping`.
- The OpenAPI spec is located at `https://raw.githubusercontent.com/OpenG2P/openg2p-registry-gen2-apis/develop/docs/openapi/openapi-partner.json`.
- The DCI sync-search endpoint follows the DCI (G2P Connect / Data and Credential Interoperability) protocol, using envelope types such as `DciSearchRequestEnvelope` and `DciSearchResponseEnvelope`.
- The ingest endpoint uses `IngestDataPayload` as its request body and returns `IngestDataResponse` / `IngestDataResponseBody`.
- The API exposes both G2P-native response types (`G2PResponseHeader`, `G2PResponseStatus`, `G2PPaginationResponse`) and DCI envelope types, indicating the API bridges two protocol vocabularies.
- Schema types include consent (`DciConsent`), authorization (`DciAuthorize`), encrypted message (`DciEncryptedMessage`), and pagination (`DciPagination`), suggesting the DCI search path supports authenticated, potentially encrypted, paginated queries.

## Terminology introduced

- **Partner API** — the external-facing API surface of the Registry Gen2 system, intended for the partner ecosystem (as distinct from the Staff Portal API used by internal operators).
- **DCI (Data and Credential Interoperability)** — the protocol namespace used for the sync-search endpoint; governs envelope structure, consent, and authorization fields.
- **`/partner/ingest_data`** — the entry point for external partners to push registrant data into the registry.
- **`/dci/registry/sync/search`** — the DCI-protocol search endpoint; not standard CRUD, follows the DCI sync-search envelope pattern.
- **`IngestDataPayload`** — the request schema for data ingestion via the partner path.
- **`DciSearchRequestEnvelope` / `DciSearchResponseEnvelope`** — the outer DCI protocol wrappers for search requests and responses.

## Cross-references

- OpenG2P Registry Gen2 APIs repository (`openg2p-registry-gen2-apis`, `develop` branch)
- OpenG2P Registry Gen2 core module
- DCI / G2P Connect protocol standards
- Staff Portal API (the internal-operator counterpart to this partner-facing API)

## Notes for synthesis

- The page contains no inline documentation — it is entirely rendered from the external OpenAPI spec via GitBook's `{% openapi-operation %}` and `{% openapi-schemas %}` directives. The actual endpoint semantics, field descriptions, and validation rules are only in `openapi-partner.json`, not in this source file.
- Confidence is `medium` rather than `high` because the page itself is a thin shell; the substantive claims here are inferred from the schema type names and endpoint paths, not from prose documentation in the source.
- The presence of `DciEncryptedMessage` and `DciConsent` schemas implies the DCI search path may support encrypted payloads and consent-scoped queries — but this is inference from type names, not stated in the source.
- Entity synthesis for `entity-openg2p-registry-gen2-apis` should point at `openapi-partner.json` rather than reproducing the schema list from this page.
