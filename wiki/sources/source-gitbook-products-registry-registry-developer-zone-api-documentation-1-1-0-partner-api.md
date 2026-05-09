---
title: Partner API (Registry 1.1.0)
type: source
slug: >-
  source-gitbook-products-registry-registry-developer-zone-api-documentation-1-1-0-partner-api
sources:
  - >-
    gitbook/products/registry/registry/developer-zone/api-documentation/1.1.0/partner-api.md
related: []
tags:
  - registry
  - api
  - partner
  - dci
  - 1.1.0
created: 2026-05-09T00:00:00.000Z
updated: 2026-05-09T00:00:00.000Z
confidence: medium
source_hash: 5db91d0dd0446886eee0e30e52a15a9c71212fc0b238affa2776f75c19a19575
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/developer-zone/api-documentation/1.1.0/partner-api
---
## Origin

GitBook page at `gitbook/products/registry/registry/developer-zone/api-documentation/1.1.0/partner-api.md`, referencing the OpenAPI spec published at `https://raw.githubusercontent.com/OpenG2P/openg2p-registry-gen2-apis/1.1.0/docs/openapi/openapi-partner.json`.

## Summary

This page documents the Registry Partner API at version 1.1.0. It exposes exactly three endpoints: a data ingestion endpoint (`POST /partner/ingest_data`), a DCI-protocol registry sync-search endpoint (`POST /dci/registry/sync/search`), and a health-check ping (`GET /ping`). The full schema set follows the DCI (Data Connect Interface) envelope pattern, wrapping requests and responses in standardised headers, pagination, and consent/authorisation structures. The page itself is a GitBook OpenAPI embed — all substantive detail lives in the referenced OpenAPI JSON file.

## Key claims

- The Partner API at version 1.1.0 has three endpoints: `POST /partner/ingest_data`, `POST /dci/registry/sync/search`, and `GET /ping`.
- The canonical machine-readable spec is `openapi-partner.json` from the `openg2p-registry-gen2-apis` repository at tag `1.1.0`.
- The API uses DCI-envelope structures for search: requests are wrapped in `DciSearchRequestEnvelope` / `DciSearchRequestItem` and responses in `DciSearchResponseEnvelope` / `DciSearchResponseItem`.
- DCI-specific schema objects include authorisation (`DciAuthorize`), consent (`DciConsent`), encrypted messaging (`DciEncryptedMessage`), pagination (`DciPagination`), purpose (`DciPurpose`), and query (`DciQuery`).
- Ingest operations use `IngestDataPayload` as the request body and return `IngestDataResponse` / `IngestDataResponseBody`.
- G2P-standard response structures (`G2PResponseHeader`, `G2PResponseStatus`, `G2PPaginationResponse`) sit alongside the DCI envelopes, indicating a hybrid DCI + G2P response convention.
- Error handling uses `ErrorResponse`, `ErrorListResponse`, and `HTTPValidationError` / `ValidationError`.

## Terminology introduced

- **DCI (Data Connect Interface)** — the envelope and schema convention used for the sync-search endpoint, providing standardised headers, consent, authorisation, and pagination.
- **DCI sync-search** — a search protocol wrapped in a DCI envelope (`DciSearchRequestEnvelope`), distinct from a plain REST query.
- **IngestDataPayload** — the request schema for the partner data-ingest endpoint.
- **G2PResponseHeader / G2PResponseStatus** — G2P-standard response wrapper fields used alongside DCI envelopes.

## Cross-references

- OpenG2P Registry (the service exposing this API)
- openg2p-registry-gen2-apis repository (source of the OpenAPI spec)
- DCI (Data Connect Interface) standard
- OpenG2P Social Registry (likely consumer/provider of partner ingest)

## Notes for synthesis

- The GitBook page is purely an OpenAPI embed with no additional prose — all schema semantics must be read from the referenced `openapi-partner.json`. Confidence is `medium` rather than `high` because the page itself provides no narrative context beyond the endpoint list and schema names.
- The presence of both `DciSearchCriteria` and `DciQuery` as distinct schema objects suggests multi-step search composition; the relationship between them is not determinable from this page alone.
- It is unclear from this source whether `POST /partner/ingest_data` is synchronous or asynchronous — the response schema (`IngestDataResponseBody`) should be checked in the OpenAPI JSON.
- The 1.1.0 spec should be compared against the 1.0.0 Partner API page (if ingested) to identify what changed between minor versions.
