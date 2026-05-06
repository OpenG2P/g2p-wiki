---
title: Partner API — Registry Developer Zone
type: source
slug: >-
  source-gitbook-products-registry-registry-developer-zone-api-documentation-partner-api
sources:
  - >-
    gitbook/products/registry/registry/developer-zone/api-documentation/partner-api.md
related:
  - entity-openg2p-registry-gen2-apis
tags:
  - registry
  - api
  - partner
  - dci
  - openapi
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: medium
source_hash: 8d1d249eac930093b3b69702617bafa02e172e0276ad8d50b7871919ec37af19
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/developer-zone/api-documentation/partner-api
---
## Origin

GitBook page at `gitbook/products/registry/registry/developer-zone/api-documentation/partner-api.md`, documenting the Partner API available in the OpenG2P Registry Gen2 ecosystem.

## Summary

This page documents the Partner API surface exposed by the OpenG2P Registry Gen2 system for partner integrations. It references an OpenAPI specification hosted at the `openg2p-registry-gen2-apis` repository and exposes three HTTP endpoints: a data ingestion endpoint, a DCI-compliant registry sync/search endpoint, and a health-check ping endpoint. The API schema set includes a large collection of DCI (Data and Credential Interoperability) and G2P standard types covering search, pagination, consent, encryption, and ingestion data structures. The page itself is a thin GitBook rendering wrapper around the external OpenAPI JSON spec rather than containing inline documentation.

## Key claims

- The Registry Partner API is defined in an OpenAPI spec at `https://raw.githubusercontent.com/OpenG2P/openg2p-registry-gen2-apis/develop/docs/openapi/openapi-partner.json`.
- Three endpoints are exposed: `POST /partner/ingest_data`, `POST /dci/registry/sync/search`, and `GET /ping`.
- The API supports DCI (Data and Credential Interoperability) standards, as evidenced by the `Dci*` schema prefixes.
- Schema types include DCI constructs (`DciAuthorize`, `DciConsent`, `DciEncryptedMessage`, `DciSearchRequest`, `DciSearchResponse`, etc.) and G2P standard types (`G2PPaginationResponse`, `G2PResponseHeader`, `G2PResponseStatus`).
- Data ingestion uses `IngestDataPayload` / `IngestDataResponse` / `IngestDataResponseBody` schemas.
- Validation error handling uses `HTTPValidationError` and `ValidationError` schemas.

## Terminology introduced

- **Partner API** — the API surface exposed by the Registry Gen2 system specifically for partner ecosystem integrations.
- **DCI (Data and Credential Interoperability)** — the interoperability standard whose schema types (`Dci*`) govern search and consent operations in this API.
- **`/partner/ingest_data`** — endpoint for partners to push data into the registry.
- **`/dci/registry/sync/search`** — DCI-compliant synchronous search endpoint for registry queries.
- **IngestDataPayload** — schema for data submitted via the ingest endpoint.
- **DciSearchRequest / DciSearchResponse** — DCI-standard envelope schemas for registry search operations.

## Cross-references

- OpenG2P Registry Gen2 (the product this API belongs to)
- `openg2p-registry-gen2-apis` repository (hosts the OpenAPI spec)
- DCI (Data and Credential Interoperability) standard
- G2P Connect standard (implied by `G2PResponseHeader` and related schemas)

## Notes for synthesis

- The page contains no inline API documentation — all detail is deferred to the external OpenAPI JSON file at the GitHub URL. The actual endpoint contracts, request/response shapes, and authentication requirements can only be derived by fetching that spec.
- Confidence is `medium` because the endpoint paths and schema names are explicit, but parameter-level detail and authentication mechanism are unknown from this source alone.
- The presence of `DciEncryptedMessage` and `DciConsent` suggests the API supports encrypted and consent-gated data exchanges, but specifics are not documented here.
- The `develop` branch reference in the OpenAPI URL means the spec may change; a pinned SHA would be more reliable for synthesis.
