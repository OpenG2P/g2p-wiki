---
title: Registry Partner API
type: source
slug: >-
  source-gitbook-products-registry-registry-developer-zone-api-documentation-partner-api
sources:
  - >-
    gitbook/products/registry/registry/developer-zone/api-documentation/partner-api.md
related: []
tags:
  - registry
  - api
  - partner
  - dci
  - openapi
created: 2026-05-01T00:00:00.000Z
updated: 2026-05-01T00:00:00.000Z
confidence: medium
source_hash: 8d1d249eac930093b3b69702617bafa02e172e0276ad8d50b7871919ec37af19
---
## Origin

GitBook page at `gitbook/products/registry/registry/developer-zone/api-documentation/partner-api.md`, documenting APIs available for the Registry Partner ecosystem.

## Summary

This source describes the Partner API for the OpenG2P Registry, referencing an OpenAPI specification hosted at `openg2p-registry-gen2-apis` on GitHub (develop branch). The API exposes three endpoints: a data ingestion endpoint, a DCI-compliant synchronous registry search endpoint, and a health-check ping. The specification defines a substantial schema set covering DCI (Data and Credential Interoperability) standard structures for search requests and responses, alongside G2P-specific pagination and response envelope types, as well as an ingestion payload and response schema.

## Key claims

- The Partner API is served by the OpenG2P Registry and targets the Registry Partner ecosystem.
- Three endpoints are defined: `POST /partner/ingest_data`, `POST /dci/registry/sync/search`, and `GET /ping`.
- The API conforms to DCI (Data and Credential Interoperability) standards for the search interface, using DCI-namespaced schema types.
- The OpenAPI specification source is `https://raw.githubusercontent.com/OpenG2P/openg2p-registry-gen2-apis/develop/docs/openapi/openapi-partner.json`.
- Schema types include DCI constructs (`DciSearchRequest`, `DciSearchResponse`, `DciConsent`, `DciAuthorize`, `DciEncryptedMessage`, `DciPurpose`, `DciQuery`) and G2P constructs (`G2PResponseHeader`, `G2PResponseStatus`, `G2PPaginationResponse`).
- Ingestion is handled via `IngestDataPayload` / `IngestDataResponse` / `IngestDataResponseBody` schemas.

## Terminology introduced

- **DCI (Data and Credential Interoperability)** — standards body whose schema conventions (`DciSearchRequest`, `DciConsent`, etc.) are used for the sync search interface.
- **`/partner/ingest_data`** — endpoint for partners to push data into the Registry.
- **`/dci/registry/sync/search`** — synchronous search endpoint conforming to DCI registry search protocol.
- **`IngestDataPayload`** — schema for data submitted to the ingestion endpoint.
- **`DciSearchRequestEnvelope` / `DciSearchResponseEnvelope`** — DCI wrapper schemas for search request and response messages.
- **`DciEncryptedMessage`** — schema supporting encrypted payloads in DCI operations.
- **`DciPurpose`** — schema capturing the declared purpose of a data request (consent/authorization context).

## Cross-references

- OpenG2P Registry (Social Registry module)
- `openg2p-registry-gen2-apis` GitHub repository (develop branch)
- DCI (Data and Credential Interoperability) standard
- G2P response/pagination standards (`G2PResponseHeader`, `G2PResponseStatus`, `G2PPaginationResponse`)

## Notes for synthesis

- The source is a thin GitBook wrapper around an external OpenAPI spec; no endpoint request/response details are inlined — the full schema definitions must be read from the referenced OpenAPI JSON file.
- Confidence is medium because schema semantics are inferred from names alone; the actual field-level definitions live in the external OpenAPI spec not captured in this raw source.
- The use of DCI-namespaced schemas signals alignment with DCI interoperability standards, which may be worth surfacing in a concept page on registry interoperability or data sharing.
