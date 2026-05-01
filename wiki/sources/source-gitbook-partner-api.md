---
title: Partner API — Registry
type: source
slug: source-gitbook-partner-api
sources: [gitbook/products/registry/registry/developer-zone/api-documentation/partner-api.md]
related: []
tags: [registry, api, partner, dci, openapi]
created: 2026-05-01
updated: 2026-05-01
confidence: medium
---

## Origin

GitBook page at `gitbook/products/registry/registry/developer-zone/api-documentation/partner-api.md`, describing the Partner API available to the Registry Partner ecosystem.

## Summary

This page documents the Partner API for the OpenG2P Registry, which exposes endpoints intended for external partners and data-exchange integrations. The API specification is hosted as an OpenAPI document in the `openg2p-registry-gen2-apis` repository on GitHub. Three HTTP endpoints are defined: a data ingestion endpoint, a DCI-compliant synchronous registry search endpoint, and a health-check ping endpoint. The page also enumerates a comprehensive set of request/response schemas covering DCI authorization, consent, pagination, search criteria, encrypted messaging, and G2P-standard response structures.

## Key claims

- The Partner API is served under paths `/partner/ingest_data` (POST), `/dci/registry/sync/search` (POST), and `/ping` (GET).
- The OpenAPI specification is published at `https://raw.githubusercontent.com/OpenG2P/openg2p-registry-gen2-apis/develop/docs/openapi/openapi-partner.json`.
- The search endpoint follows the DCI (Digital Convergence Initiative) registry sync/search protocol.
- The ingest endpoint accepts a payload described by the `IngestDataPayload` schema and returns an `IngestDataResponse` / `IngestDataResponseBody`.
- The API defines DCI-namespaced schemas: `DciAuthorize`, `DciConsent`, `DciEncryptedMessage`, `DciPagination`, `DciPurpose`, `DciQuery`, `DciRequestHeader`, `DciResponseHeader`, `DciSearchCriteria`, `DciSearchRequest`, `DciSearchRequestEnvelope`, `DciSearchRequestItem`, `DciSearchResponse`, `DciSearchResponseEnvelope`, `DciSearchResponseItem`, `DciSearchResultData`, `DciSearchResultPagination`, `DciSortItem`.
- The API also exposes G2P-namespaced schemas: `G2PPaginationResponse`, `G2PResponseHeader`, `G2PResponseStatus`.
- Error response schemas include `ErrorListResponse`, `ErrorResponse`, and `HTTPValidationError` / `ValidationError`.

## Terminology introduced

- **Partner API** — the API surface offered by the OpenG2P Registry to external partner systems for data ingestion and registry search.
- **DCI (Digital Convergence Initiative)** — a protocol/standard namespace used for registry search requests and responses in this API.
- **IngestDataPayload** — schema for the body of a data ingestion request sent to the registry by a partner.
- **DciSearchRequest / DciSearchRequestEnvelope** — DCI-compliant structures wrapping a registry synchronous search request.
- **DciEncryptedMessage** — schema representing an encrypted payload within the DCI protocol.
- **G2PResponseHeader / G2PResponseStatus** — G2P-standard envelope fields used in API responses.

## Cross-references

- OpenG2P Registry (the service exposing this API)
- `openg2p-registry-gen2-apis` GitHub repository (hosts the OpenAPI spec)
- DCI (Digital Convergence Initiative) registry protocol
- G2P Connect standard (implied by `G2P`-prefixed schemas)

## Notes for synthesis

- The page itself contains no inline schema definitions or endpoint descriptions — all detail is deferred to the external OpenAPI JSON file. Confidence is medium because the schema names are enumerated but their field-level definitions are not present in this source; the full spec must be read from the OpenAPI file to populate an entity page accurately.
- The `develop` branch URL for the OpenAPI spec means this is a moving target; a pinned SHA would be preferable for stable entity-page claims.
- It is unclear from this page whether the Partner API is a separate service or a router prefix on the main Registry service.
