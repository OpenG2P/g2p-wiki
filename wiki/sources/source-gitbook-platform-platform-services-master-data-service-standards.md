---
title: 'Master Data Service: Standards'
type: source
slug: source-gitbook-platform-platform-services-master-data-service-standards
sources:
  - gitbook/platform/platform-services/master-data-service/standards.md
related: []
tags:
  - master-data-service
  - standards
  - open-data
  - dcat
  - skos
  - geojson
  - cloudevents
  - openapi
created: 2026-12-25T00:00:00.000Z
updated: 2026-12-25T00:00:00.000Z
confidence: high
source_hash: c61fa4092fc53b23ca7a3e5c52a0979fe362f0931b136f2e3a8cb51b8f07cf45
source_urls:
  - >-
    https://docs.openg2p.org/platform/platform-services/master-data-service/standards
---
## Origin

GitBook documentation page at `gitbook/platform/platform-services/master-data-service/standards.md`, part of the OpenG2P platform services documentation for the Master Data Service (Catalogue).

## Summary

This page is the authoritative single reference for every standard that the Master Data Service (MDS) implements, uses partly, or plans to explore. MDS maps its own internal data model onto open standards when publishing or exchanging data externally. Standards are grouped by domain: catalogue metadata (DCAT, DCAT-AP, DCMI, FOAF, JSON-LD), datasets and entries (SKOS, JSON Schema, ISO 639/BCP 47, ISO 8601), geography (OCHA COD-AB, ISO 3166-1, GeoJSON), licences (Creative Commons, Open Data Commons, SPDX), mappings to international schemes, formats (JSON, CSV, IANA media types), events and notifications (CloudEvents 1.0, W3C WebSub), and HTTP/security (OpenAPI 3.1, OAuth 2.0/OIDC, HMAC-SHA256). Each standard is classified as Used, Partly, or To explore, with notes on specific limitations and gaps.

## Key claims

- The public catalogue (`/public/catalog`) exposes a W3C DCAT 3 document in JSON-LD that is compatible with CKAN's DCAT harvester (ckanext-dcat) but is not validated against DCAT-AP SHACL shapes.
- Datasets are published as W3C SKOS ConceptSchemes at `GET /public/datasets/{code}/skos`; concept IRIs do not carry the version and resolve at `/public/datasets/{code}/entries/{entry_code}`. `skos:exactMatch` mappings to other vocabularies are not published.
- Entry attribute schemas use JSON Schema 2020-12; MDS adds a custom extension `x-list-ref` for cross-dataset field references. Entries are validated on write, submit, and approval.
- Language tags (ISO 639 / BCP 47) are accepted as given by the country pack; MDS does not validate them.
- All dates and times use ISO 8601 / RFC 3339 format.
- Geography unit IDs follow OCHA COD-AB P-codes. MDS does not enforce P-code format, so after a reparent without a recode, a code's prefix may no longer name its parent.
- ISO 3166-1 alpha-3 is used as a naming convention for country packs (e.g., `ETH`) but is not validated. The demo country `XKM` uses the ISO 3166 user-assigned range.
- Boundary files are GeoJSON FeatureCollections (RFC 7946) per administrative level, matched by `properties.pcode`. MDS checks the GeoJSON type but not geometry validity.
- Every catalogue change-log event and every API call is emitted as a CloudEvents 1.0 event via the Audit Manager. Change-log event type is `org.openg2p.master_data.<event_type>`.
- WebSub notifications (W3C WebSub) are partly supported (optional hub required). Publisher calls are hub-specific extensions, not part of the WebSub recommendation; subscribers use standard WebSub.
- The public API uses OpenAPI 3.1; the spec is generated from code and published at [`docs/openapi/openapi-master-data.json`](https://github.com/OpenG2P/master-data-service/blob/develop/docs/openapi/openapi-master-data.json).
- Every POST endpoint uses the OpenG2P request/response envelope convention (`request_header` + `request_body.request_payload`; business errors returned as HTTP 200 with `response_status: ERROR`).
- Authentication uses OAuth 2.0 / OIDC bearer JWT via Keycloak. The `/public`, `/ping`, and AWE callback endpoints are unauthenticated.
- AWE decision callbacks are authenticated with HMAC-SHA256 via the `X-Approval-Signature: sha256=…` header.
- The `/public/...` endpoints support HTTP conditional requests (ETag/If-None-Match, Last-Modified/If-Modified-Since), HTTP caching with `Cache-Control`, CORS with `Access-Control-Allow-Origin: *`, and HTTP 429 rate limiting per client IP from `X-Forwarded-For`.
- Field name conventions for international mappings (e.g., `isced_level`, `isco_code`, `icd10_code`, `iso4217_code`) are suggested but not enforced; the shipped Ethiopia pack carries no international mappings.
- OGC API–Features and OData are listed as "to explore" — not yet implemented.

## Terminology introduced

- **Status: Used** — a standard that is implemented and in use by MDS.
- **Status: Partly** — a standard that is used but with noted limitations or gaps.
- **Status: To explore** — a standard that is not yet used but under consideration.
- **Country pack** — a deployment-specific package providing geography units, boundaries, and dataset definitions for a given country (e.g., `ETH` for Ethiopia).
- **P-codes** — OCHA COD-AB place codes used as geography unit identifiers.
- **AWE callback** — a webhook from an external Approval Workflow Engine delivering a decision back to MDS, authenticated by HMAC-SHA256.
- **`x-list-ref`** — an OpenG2P-specific JSON Schema extension indicating that a field (or array items) must hold an entry code from another named dataset.
- **`attribute_schema`** — a JSON Schema 2020-12 document attached to a dataset that defines typed entry fields.
- **`attribute_filters`** — a mechanism for finding entries by field value.
- **OpenG2P request/response envelope** — a cross-service convention (from `openg2p-fastapi-common`) wrapping all POST request and response payloads.

## Cross-references

- Master Data Service public catalogue (`/public/...` endpoints)
- Master Data Service geography module
- Master Data Service country packs (Ethiopia pack, demo `XKM` pack)
- Master Data Service change-control / audit (Audit Manager, CloudEvents)
- Master Data Service consumers (authenticated change feed, WebSub)
- Master Data Service deployment configuration (public catalogue host, language settings)
- Master Data Service design decisions (mapping to international standards)
- Master Data Service API reference ([`openapi-master-data.json`](https://github.com/OpenG2P/master-data-service/blob/develop/docs/openapi/openapi-master-data.json))
- OpenG2P IAM / Keycloak (authentication layer)
- OpenG2P `openg2p-fastapi-common` (request/response envelope convention)
- CKAN / ckanext-dcat (external open-data harvester that consumes the DCAT endpoint)
- Approval Workflow Engine (AWE) — external service delivering approval decisions via callback

## Notes for synthesis

- The "Partly" classification on DCAT-AP is significant: the endpoint targets CKAN compatibility but has not been validated against DCAT-AP SHACL shapes. Downstream systems expecting strict DCAT-AP conformance may encounter issues.
- `skos:exactMatch` mappings are explicitly listed as "To explore" — this is a gap if downstream systems expect linked-data alignment between MDS entries and international concept schemes.
- The P-code reparent-without-recode caveat (prefix no longer names parent) is a data integrity edge case worth flagging in entity-level documentation for the geography module.
- The OpenG2P request/response envelope (HTTP 200 for business errors) is a non-standard pattern that could surprise integrators expecting conventional HTTP error codes; it should be documented prominently in entity pages for MDS and any other service using `openg2p-fastapi-common`.
- The source is self-consistent and cross-references multiple other MDS documentation pages (public-catalogue.md, geography.md, consumers.md, change-control.md, country-packs.md, design-decisions.md, deployment.md, api-reference.md); those pages likely contain further detail on each standard's implementation.
- OData and OGC API–Features are both "To explore" — no timeline or design is indicated.
