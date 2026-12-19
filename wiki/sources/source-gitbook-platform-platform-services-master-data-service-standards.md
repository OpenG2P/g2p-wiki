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
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 84f7f00ced9e5845850a7efd4eec5b2d932a1af1c7e1ba81de1e68cb4a8fec66
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/master-data-service/standards
---
## Origin

GitBook documentation page at `gitbook/platform/platform-services/master-data-service/standards.md`, serving as the canonical index of every standard the Master Data Service (MDS) uses, partially uses, or plans to explore.

## Summary

The Master Data Service maps its internal data model onto established open standards when publishing or exchanging data, and this page is the single authoritative list of those standards with implementation status (Used / Partly / To explore). The public catalogue is exposed as a DCAT 3 / JSON-LD endpoint harvestable by CKAN and national open-data portals; datasets can additionally be served as W3C SKOS concept schemes. Geography data follows OCHA COD-AB P-codes and GeoJSON (RFC 7946). Change events are emitted as CloudEvents 1.0, and optional change notifications use W3C WebSub. All non-public endpoints are secured via OAuth 2.0 / OIDC bearer JWTs through Keycloak; the public endpoints support HTTP conditional requests, CORS, and rate limiting with standard headers.

## Key claims

- The public catalogue endpoint (`GET /public/catalog`) produces a DCAT 3 JSON-LD document with one `dcat:Catalog`, one `dcat:Dataset` per public dataset, and distributions with download/access URLs; it is compatible with CKAN's ckanext-dcat harvester but is not validated against DCAT-AP SHACL shapes.
- Datasets can be served as SKOS `ConceptScheme` documents at `GET /public/datasets/{code}/skos`; concept IRIs resolve individually and are version-independent.
- Entry attribute schemas are stored as JSON Schema 2020-12; `x-list-ref` is an OpenG2P extension requiring a field value to be a valid entry in another named dataset.
- Geography unit identifiers follow OCHA COD-AB P-codes; after a reparent-without-recode a P-code's prefix may no longer match its parent — this is a known limitation.
- ISO 3166-1 alpha-3 is used by convention for country pack names and geography `country` fields but is not validated; the demo country `XKM` uses the ISO 3166 user-assigned range.
- Every catalogue change-log event and API call is emitted as a CloudEvents 1.0 event via Audit Manager; change-log event type pattern is `org.openg2p.master_data.<event_type>`.
- The OpenG2P request/response envelope (`request_header` + `request_body.request_payload`; business errors as HTTP 200 with `response_status: ERROR`) is an OpenG2P-internal convention based on `openg2p-fastapi-common`, not an external standard.
- AWE decision callbacks are authenticated with HMAC-SHA256 (`X-Approval-Signature: sha256=…` over timestamp and body).
- Public endpoints support `ETag`/`If-None-Match`, `Last-Modified`/`If-Modified-Since` (304), `Cache-Control`, CORS (`Access-Control-Allow-Origin: *`), and HTTP 429 with `Retry-After` for rate limiting per client IP.
- Mapping entry codes to international schemes (e.g. `isced_level`, `isco_code`, `icd10_code`) is a convention, not enforced; the shipped Ethiopia pack carries no international mappings today.
- OGC API – Features and OData are listed as "To explore" and not yet implemented.

## Terminology introduced

- **MDS (Master Data Service / Catalogue)** — the OpenG2P service for managing reference/master datasets and geography.
- **Country pack** — a bundle supplying a country's geography (COD-AB units and boundaries) and optionally reference datasets, identified by ISO 3166-1 alpha-3 code.
- **P-codes** — OCHA place codes used as geography unit identifiers within MDS.
- **AWE (Approval Workflow Engine)** — referenced as the external service that calls back into MDS with dataset approval decisions; callback is HMAC-authenticated.
- **`x-list-ref`** — an OpenG2P extension to JSON Schema 2020-12 that constrains a field value to be a valid entry in another named MDS dataset.
- **OpenG2P request/response envelope** — a cross-service API convention (`request_header` + `request_body.request_payload`) implemented in `openg2p-fastapi-common`.
- **`XKM`** — the ISO 3166 user-assigned code used for the MDS demo country pack, ensuring no collision with real country codes.

## Cross-references

- Master Data Service public catalogue (described in a sibling page `public-catalogue.md`)
- Master Data Service geography module (sibling page `geography.md`)
- Master Data Service country packs (sibling page `country-packs.md`)
- Master Data Service consumers (sibling page `consumers.md`)
- Master Data Service deployment configuration (sibling page `deployment.md`)
- Master Data Service change control / audit (sibling page `change-control.md`)
- Master Data Service design decisions (sibling page `design-decisions.md`)
- OpenG2P IAM / Keycloak (referenced as the OAuth 2.0 / OIDC provider for staff and service authentication)
- Approval Workflow Engine (AWE) — referenced as the external approvals service whose callback MDS authenticates with HMAC-SHA256
- `openg2p-fastapi-common` — the shared library that provides the OpenG2P request/response envelope convention
- CKAN / ckanext-dcat — referenced as the external open-data portal harvester that the DCAT endpoint is designed to support
- Audit Manager — the component within MDS that emits CloudEvents for every change-log event and API call

## Notes for synthesis

- The "Partly" status for DCAT-AP is significant: the catalogue is compatible with CKAN but not formally validated against DCAT-AP SHACL shapes. An entity page for MDS should note this gap if interoperability with EU open-data infrastructure is relevant.
- The reparent-without-recode limitation for P-codes (a code's prefix may no longer name its parent after reparenting) is a known data-integrity edge case worth calling out in any entity page covering MDS geography.
- `x-list-ref` is an undocumented OpenG2P extension to JSON Schema; its semantics (cross-dataset referential integrity at write/submit/approval time) are non-obvious and should be surfaced in a concept or entity page about MDS attribute schemas.
- The OpenG2P request/response envelope convention (HTTP 200 with `response_status: ERROR` for business errors) is a cross-cutting pattern across OpenG2P services; this source confirms MDS follows it, which may help validate or extend a concept page about the envelope convention.
- OGC API – Features and OData are explicitly deferred; the entity page for MDS should not claim these are implemented.
- The shipped Ethiopia pack carries no international scheme mappings today, even though the field-name conventions (`isced_level`, etc.) are defined — this gap is worth tracking in the research queue if mapping completeness is a priority.
