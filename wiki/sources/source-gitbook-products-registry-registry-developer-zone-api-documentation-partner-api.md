---
title: Partner API — Registry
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
  - ingest
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: medium
source_hash: c78690a254939350f533c7ea89247b527ca9ae0853437f55a7d8914f70ff6e58
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/developer-zone/api-documentation/partner-api
---
## Origin

GitBook page at `gitbook/products/registry/registry/developer-zone/api-documentation/partner-api.md`, documenting the APIs available for the Registry Partner ecosystem; the full OpenAPI spec is hosted at `https://raw.githubusercontent.com/OpenG2P/registry-platform/develop/apis/docs/openapi/openapi-partner.json`.

## Summary

This page is a thin GitBook wrapper that renders the Registry Partner API from an external OpenAPI spec (`openapi-partner.json`). It exposes exactly three endpoints: a data ingestion entry point (`POST /partner/ingest_data`), a DCI-protocol search endpoint (`POST /dci/registry/sync/search`), and a health check (`GET /ping`). The full schema catalogue covers DCI-envelope types (authorize, consent, encrypted message, pagination, query, request/response headers, search request/response hierarchy) alongside G2P-specific pagination and response types, plus ingestion payload and response shapes. The source carries no prose explanation of these endpoints beyond the OpenAPI spec itself.

## Key claims

- The Partner API exposes exactly two functional POST endpoints: `/partner/ingest_data` and `/dci/registry/sync/search`.
- A `GET /ping` health-check endpoint is also part of the surface.
- The OpenAPI spec is located at `https://raw.githubusercontent.com/OpenG2P/registry-platform/develop/apis/docs/openapi/openapi-partner.json` (branch: `develop`).
- The DCI search endpoint uses a multi-layer envelope structure: `DciSearchRequestEnvelope` → `DciSearchRequestItem` → `DciSearchCriteria`, and correspondingly `DciSearchResponseEnvelope` → `DciSearchResponseItem` → `DciSearchResultData`.
- Consent and authorization are first-class schema types (`DciAuthorize`, `DciConsent`), indicating the search flow is consent-gated.
- Encrypted messaging is a supported schema type (`DciEncryptedMessage`), suggesting the protocol supports end-to-end encrypted payloads.
- Ingestion has its own payload and response types (`IngestDataPayload`, `IngestDataResponse`, `IngestDataResponseBody`), separate from the DCI envelope types.

## Terminology introduced

- **Partner API** — the API surface exposed by the Registry to external partner systems (as distinct from the staff portal API).
- **DCI** — the Digital Convergence Initiative protocol used for registry sync/search; gives the search endpoint its envelope-based structure.
- **`/partner/ingest_data`** — the Registry's entry point for partner-driven data ingestion.
- **`/dci/registry/sync/search`** — the DCI-protocol search endpoint; not a standard CRUD call, follows DCI sync-search conventions.
- **DciSearchRequestEnvelope / DciSearchResponseEnvelope** — outer wrappers for the DCI search protocol, carrying header metadata alongside the search payload.
- **IngestDataPayload** — the request body schema for partner data ingestion.

## Cross-references

- Registry Platform (the service exposing this API; repo: `openg2p/registry-platform`)
- DCI (Digital Convergence Initiative) — external protocol standard
- OpenG2P Registry staff portal API (separate surface on the same platform)

## Notes for synthesis

- This GitBook page is purely a spec renderer; all semantic content lives in `openapi-partner.json`. Any entity page for the Registry should point at that spec file rather than this GitBook page.
- The presence of `DciConsent` and `DciAuthorize` as schema types implies a consent/authorization flow upstream of the search call — the source does not elaborate on the flow, which is a gap worth investigating.
- The `DciEncryptedMessage` schema suggests optional or required payload encryption; the source does not clarify when it applies.
- The spec is pinned to the `develop` branch, so the URL may diverge from released versions — a synthesis pass should note this when referencing specific schema details.
