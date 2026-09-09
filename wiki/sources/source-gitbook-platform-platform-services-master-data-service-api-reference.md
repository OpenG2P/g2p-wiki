---
title: 'Master Data Service: API Reference'
type: source
slug: source-gitbook-platform-platform-services-master-data-service-api-reference
sources:
  - gitbook/platform/platform-services/master-data-service/api-reference.md
related: []
tags:
  - master-data-service
  - api
  - geo
  - attributes
  - partner
  - platform-services
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: 0b67d973d86a552dfdba42a4aaee9ad810ed9a4bfcdbbecd379d8770130313c6
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/master-data-service/api-reference
---
## Origin

GitBook page at `gitbook/platform/platform-services/master-data-service/api-reference.md`, documenting the HTTP API exposed by the OpenG2P Master Data Service.

## Summary

The Master Data Service exposes three groups of read-only lookup APIs (Geo, Attributes, Partner) plus a liveness probe. All lookup endpoints use `POST` — following the OpenG2P common request/response envelope where arguments travel in the body rather than query parameters — while `/ping` is the only `GET`. Every response wraps status and errors inside the envelope itself: a failed call may return HTTP `200` with `response_status` set to an error, so callers must inspect the envelope header rather than the HTTP status code. A machine-readable OpenAPI document is available at `master-data.json` and from any live instance at `/openapi.json`. Two things are explicitly not served over HTTP: sample individuals/households (loaded database-to-database during seeding) and boundary geometry (returned as URLs pointing to object storage, not raw shapes).

## Key claims

- All lookup endpoints are `POST`; `/ping` is the only `GET`. This follows the OpenG2P common request/response envelope, which requires arguments in a body.
- The envelope structure is `{ request_header, request_body }` on the request side and `{ response_header, response_body }` on the response side. The `request_header` requires `sender_app_mnemonic`, `sender_app_url`, `request_id`, and `request_timestamp`.
- Errors are returned inside the envelope (`response_status`, `response_error_code`, `response_error_message`), not as HTTP error bodies. An HTTP `200` with a non-`SUCCESS` status indicates a failed lookup.
- `POST /geo/get_g2p_geo_level_values` requires authentication (permission-checked, returns `401` unauthenticated). The two geo level-hierarchy endpoints do not require authentication.
- Geo level values carry a `pcode` and `pcode_source` field (e.g. `OCHA COD-AB`), plus `boundary_uri` and `boundary_simplified_uri` URLs pointing to object storage — boundary geometry is not served inline.
- The `roles` field on attribute values makes reporting portable across countries: platform logic queries by semantic role (e.g. `head_of_household`) rather than hardcoding country-specific literal values.
- Attribute IDs are upper-case (e.g. `GENDER`, `COOKING_FUEL_TYPE`, `DISABILITY_SEVERITY`) and vary by country pack loaded; `get_all_attributes` must be called to discover what a deployment holds.
- Sample individuals and households stored in Master Data are loaded into registries database-to-database during seeding — there is no HTTP endpoint for them.
- A machine-readable OpenAPI spec is available at `master-data.json` (static) and at `/openapi.json` on any live instance, with interactive docs at `/docs`.

## Terminology introduced

- **Envelope** — the OpenG2P common request/response wrapper: `{ request_header, request_body }` / `{ response_header, response_body }`. Used across all Master Data Service endpoints.
- **`sender_app_mnemonic`** — short identifier for the calling service, required in every request header.
- **`level_id` / `level_mnemonic`** — identifiers for levels in the administrative hierarchy (e.g. `l0`, `l1`; `country`, `region`, `woreda`).
- **P-code (`pcode`)** — the administrative unit identifier on a geo level value, with `pcode_source` recording its provenance (e.g. `OCHA COD-AB`).
- **`boundary_uri` / `boundary_simplified_uri`** — URLs to map shape files in object storage, returned by geo unit lookups rather than serving geometry inline.
- **`roles`** — semantic role tags on attribute values enabling country-agnostic platform logic (e.g. `head_of_household`, `female`) independent of country-specific codes.
- **`is_hierarchical`** — flag on an attribute (code list) indicating whether its values have a parent–child relationship.
- **`keymanager_reference_id`** — reference on a partner object linking it to the key-manager service for inter-service trust.
- **Country pack** — the deployment-specific data bundle that determines which attributes and geo levels are actually loaded; must be discovered at runtime via `get_all_attributes` / `get_all_g2p_geo_levels`.

## Cross-references

- Master Data Service (platform service providing this API)
- Country Data Architecture (documents P-codes and where boundary files live; referenced by the geo API section)
- Key Manager / key-manager service (referenced via `keymanager_reference_id` on partner objects)
- OpenG2P common request/response envelope (pattern shared across platform services)
- Object storage (where boundary geometry files are hosted)

## Notes for synthesis

- The authentication asymmetry within the Geo API group is notable and worth surfacing on any entity page for Master Data Service: `get_g2p_geo_level_values` is permission-checked while the two level-hierarchy endpoints are not.
- The "errors inside envelope, not as HTTP error bodies" pattern is a platform-wide convention that any entity or concept page on the OpenG2P API style should document.
- The `roles` mechanism for portable reporting deserves a concept page (e.g. `concept-attribute-roles`) — it is a non-obvious design decision with significant cross-country implications.
- The deliberate omission of a sample-data HTTP endpoint (database-to-database seeding only) is a design boundary worth noting on the Master Data Service entity page.
- The source references `../../country-data-architecture.md` — that document should be ingested to complete the picture of P-codes and boundary file storage.
