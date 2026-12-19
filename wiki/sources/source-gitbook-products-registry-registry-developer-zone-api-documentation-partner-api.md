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
  - partner-api
  - jws
  - dci
  - authentication
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 6ca049bde697422b01f2d26b06eed00bd2b9f62ec55387116d3bcf5cf97d03ae
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/developer-zone/api-documentation/partner-api
---
## Origin

GitBook page at `products/registry/registry/developer-zone/api-documentation/partner-api.md` documenting the partner-facing API surface of the OpenG2P Registry.

## Summary

The Registry Partner API exposes a small set of endpoints for the partner ecosystem to ingest data, search registries, and manage activity records. Every partner call except `/ping` and the API description endpoint must carry a detached JWS signature made with the partner's private key; the registry verifies this signature against Partner Management. Signature validation is controlled by the `REGISTRY_PARTNER_API_SIGNATURE_VALIDATION_ENABLED` flag (enabled by default) and can be disabled for testing. The DCI-standard sync/search endpoint (`POST /dci/registry/sync/search`) uses a DCI envelope protocol rather than a plain CRUD shape. The OpenAPI spec is published at `openapi-partner.json` in the `registry-platform` repository.

## Key claims

- All partner API calls must be signed with a detached JWS using the partner's key; the registry validates the signature against Partner Management.
- Endpoints requiring a signature: `POST /dci/registry/sync/search`, `POST /partner/ingest_data`, `POST /partner/activity/append_activities`, `POST /partner/activity/correct_activities`, `POST /partner/data_scopes`.
- `GET /partner/data_scopes` is unsigned by default in the Helm chart; the service's own default has it disabled (signature off).
- Only `/ping` and the API description endpoint are fully open (no authentication required).
- `REGISTRY_PARTNER_API_SIGNATURE_VALIDATION_ENABLED` defaults to `true`; set it to `false` for testing only.
- The search interface follows the DCI sync/search protocol with a DCI request/response envelope (`DciSearchRequestEnvelope`, `DciSearchResponseEnvelope`), not a standard REST pattern.
- The machine-readable spec lives at `https://raw.githubusercontent.com/OpenG2P/registry-platform/develop/apis/docs/openapi/openapi-partner.json`.

## Terminology introduced

- **Detached JWS** — a JSON Web Signature where the payload is not embedded in the token; partners sign API calls this way.
- **DCI sync/search** — a DCI-standard search protocol using request/response envelopes (`DciSearchRequestEnvelope` / `DciSearchResponseEnvelope`), distinct from REST CRUD endpoints.
- **`REGISTRY_PARTNER_API_SIGNATURE_VALIDATION_ENABLED`** — runtime flag governing whether JWS signature checks are enforced on partner API calls.
- **Partner Management** — the OpenG2P component that holds partner keys and is queried during signature verification.

## Cross-references

- Registry Platform (the service exposing these endpoints)
- Partner Management (key registry used for JWS verification)
- Registry design page: Authentication and signature verification (`design/partner-apis.md`)
- DCI (Data and Credential Interoperability) standard, which defines the sync/search envelope schema

## Notes for synthesis

- The asymmetry between `GET /partner/data_scopes` (unsigned in chart default, disabled in service default) and other partner endpoints is worth flagging in entity pages — it suggests the chart deliberately relaxes one endpoint that the service itself keeps stricter by default.
- `POST /partner/activity/append_activities` and `POST /partner/activity/correct_activities` are listed as signed endpoints in the hint text but are not rendered as individual OpenAPI operations in this page; they may be covered by the full spec but are absent from the GitBook rendering. Worth verifying against the OpenAPI JSON.
- The page is primarily a rendered OpenAPI viewer; substantive design content (auth flow, key lookup logic) lives in the linked design page and in the OpenAPI spec itself.
