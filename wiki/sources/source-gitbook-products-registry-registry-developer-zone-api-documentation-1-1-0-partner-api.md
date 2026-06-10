---
title: Partner API — Registry Gen2 v1.1.0
type: source
slug: >-
  source-gitbook-products-registry-registry-developer-zone-api-documentation-1-1-0-partner-api
sources:
  - >-
    gitbook/products/registry/registry/developer-zone/api-documentation/1.1.0/partner-api.md
related: []
tags:
  - registry
  - partner-api
  - dci
  - ingest
  - openapi
  - v1.1.0
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: medium
source_hash: 5db91d0dd0446886eee0e30e52a15a9c71212fc0b238affa2776f75c19a19575
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/developer-zone/api-documentation/1.1.0/partner-api
---
## Origin

GitBook page at `gitbook/products/registry/registry/developer-zone/api-documentation/1.1.0/partner-api.md`, documenting the Registry Gen2 Partner API at version 1.1.0; canonical OpenAPI spec hosted at `https://raw.githubusercontent.com/OpenG2P/openg2p-registry-gen2-apis/1.1.0/docs/openapi/openapi-partner.json`.

## Summary

The Partner API is the external-facing surface of the OpenG2P Registry Gen2, providing two functional endpoints plus a health check: a data ingestion entry point (`POST /partner/ingest_data`) and a DCI-protocol search endpoint (`POST /dci/registry/sync/search`). The ingestion endpoint accepts structured payloads and returns a response body confirming the operation. The search endpoint follows the DCI sync-search envelope protocol, wrapping requests and responses in DCI-standard headers and pagination structures. The API schema set is predominantly DCI-namespace types, indicating deliberate alignment with the DCI (Digital Convergence Initiative) interoperability standard.

## Key claims

- The Partner API exposes exactly three endpoints at v1.1.0: `POST /partner/ingest_data`, `POST /dci/registry/sync/search`, and `GET /ping`.
- The canonical machine-readable specification is the OpenAPI document at `openg2p-registry-gen2-apis` repo, tag `1.1.0`, path `docs/openapi/openapi-partner.json`.
- The search endpoint uses DCI envelope types (`DciSearchRequestEnvelope`, `DciSearchResponseEnvelope`), not a plain REST contract — it follows the DCI sync-search protocol.
- The ingestion endpoint accepts an `IngestDataPayload` and returns an `IngestDataResponse` wrapping an `IngestDataResponseBody`.
- The schema set includes DCI authorization and consent types (`DciAuthorize`, `DciConsent`, `DciPurpose`), suggesting the API carries access-control semantics beyond simple CRUD.
- Pagination is handled via both a DCI-specific type (`DciPagination`, `DciSearchResultPagination`) and a G2P-specific type (`G2PPaginationResponse`), indicating dual-protocol pagination support.
- Standard G2P response envelope types (`G2PResponseHeader`, `G2PResponseStatus`) are included alongside DCI counterparts.

## Terminology introduced

- **DCI sync-search** — the Digital Convergence Initiative protocol for synchronous registry search, using envelope-wrapped request/response structures.
- **IngestDataPayload** — the request body schema for pushing data into the registry via the partner channel.
- **DciSearchRequestEnvelope / DciSearchResponseEnvelope** — DCI-standard wrappers that carry search requests and responses, including header, pagination, and criteria fields.
- **DciAuthorize / DciConsent / DciPurpose** — DCI schema types representing authorization, consent, and purpose metadata attached to search operations.
- **G2PResponseHeader / G2PResponseStatus** — OpenG2P-standard response envelope fields used across the platform.

## Cross-references

- OpenG2P Registry Gen2 APIs repository (`openg2p-registry-gen2-apis`), specifically the OpenAPI spec at `docs/openapi/openapi-partner.json`.
- DCI (Digital Convergence Initiative) interoperability standard.
- Registry Gen2 core and staff-portal API surfaces (separate OpenAPI specs in the same repo).

## Notes for synthesis

- This GitBook page is a thin wrapper around the OpenAPI spec — it embeds the spec inline via GitBook's `openapi-operation` directives rather than adding prose explanation. The source content itself is nearly zero-prose; all semantic detail lives in the referenced OpenAPI JSON.
- The spec URL is a GitHub raw link pinned to tag `1.1.0`; synthesis passes should check whether `raw/repos/` contains a local copy of this spec file.
- The presence of both `DciPagination` and `G2PPaginationResponse` in the same schema set is potentially ambiguous — it is unclear from this source alone whether they are used on different endpoints or whether one is deprecated. Flag for the entity synthesis pass.
- No authentication/authorization mechanism is described in this GitBook page; the OpenAPI spec itself must be read to determine auth scheme.
