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
  - catalogue
  - reference-data
  - geography
  - versioning
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 96b039a5a76db79777f29891870ae141a7bf91d3ace1f8dee80c90d3ba16dff3
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/master-data-service/api-reference
---
## Origin

GitBook page at `platform/platform-services/master-data-service/api-reference.md` in the OpenG2P documentation repo; describes the full REST API surface of the Master Data Service (MDS), also called the Catalogue service.

## Summary

The Master Data Service exposes a single OpenAPI spec covering datasets (reference lists), geography, catalogue releases, an append-only change feed, legacy `/attributes` and `/geo` endpoints for existing consumers, sample people for demos, and an anonymous public catalogue (disabled by default). Every call except `/ping`, `/public/...`, and the AWE callback uses the OpenG2P POST envelope (`request_header` + `request_body`), and business errors are returned HTTP 200 inside the envelope with a `G2P-CAT-*` error code rather than as HTTP error codes. Datasets follow a draft-submit-approve lifecycle with strict immutability once published; geography is versioned as a single unit alongside its boundary GeoJSON. Releases pin specific published dataset and geography versions into a named, immutable snapshot. Writes to the original `/attributes` and `/geo` endpoints silently operate on the open draft (opening one if needed), so a write is invisible to reads until the draft is approved.

## Key claims

- The authoritative OpenAPI spec is generated from code at `master-data-api/scripts/generate_openapi.py` into `docs/openapi/openapi-master-data.json`; a running instance also serves `/openapi.json` with interactive docs at `/docs`.
- Two audiences share one deployment: staff (Keycloak bearer token, permissions on writes) and anonymous public (`/public` paths, off by default, rate-limited by client IP).
- All staff POST endpoints use the OpenG2P envelope; `/public/...`, the AWE callback, and `/ping` do not.
- Business errors come back as HTTP 200 with `response_status: ERROR` and a `G2P-CAT-*` code; callers must check the envelope status, not only the HTTP status code.
- With CSRF protection enabled (default), POST writes also need a double-submit CSRF token; reads of `/catalogue`, `/attributes`, `/geo`, and `/samples` (except `get_geo_settings`) and the AWE callback are exempt.
- Version selection is mutually exclusive: a read takes at most one of `version` (number, `"latest"`, or `"draft"`), `as_of` (ISO 8601 date-time), or `release` (release code); giving more than one is `G2P-CAT-400`.
- Dataset version lifecycle: `DRAFT` → `SUBMITTED` → `PUBLISHED` (immutable, enforced by DB triggers) or `REJECTED` or `DISCARDED`; at most one open (`DRAFT` or `SUBMITTED`) version per dataset at any time.
- Immutability is enforced in the database by triggers, not only in the service layer; no script, loader, or direct SQL can alter a published version or its entries.
- Entry codes are fixed once published (`G2P-CAT-CODE-IMMUTABLE`); to change a published code, retire the entry and add a new one.
- Typed fields per entry are declared as a JSON Schema (`attribute_schema`); fields can reference other datasets using `x-list-ref`, with cross-classification possible via arrays of references.
- An `x-list-ref` entry code is validated against the referenced dataset's version in effect at the time the draft's `effective_from` date applies (or at publish time for a release), never against a draft version.
- Maker ≠ checker is enforced by stable user id (`token sub`) on approve, reject, and publish operations.
- The append-only change log (`get_changes`) uses a cursor on `event_id`; delivery is at-least-once — consumers must de-duplicate on `event_id`.
- When a WebSub hub is configured, MDS publishes to `openg2p.master-data.list.published`, `.list.effective`, `.geo.published`, `.geo.effective`, and `.release.published` topics.
- Writes through the original `/attributes` and `/geo` endpoints silently open a draft; a write is not visible to reads until the draft is approved and published.
- The `/samples` endpoints serve demo/test sample people shipped with country packs and must not be used in production.
- Catalogue releases require maker ≠ checker: the publisher must be neither the creator nor whoever last set the members.
- The Staff API surface groups into seven areas: Datasets (`/catalogue`), Geography (`/catalogue`), Releases (`/catalogue`), Change feed and config (`/catalogue`), AWE approvals (`/catalogue/awe`), Original endpoints (`/attributes`, `/geo`), and Sample people (`/samples`).
- In `awe` approval mode, the AWE approvals endpoints pass the caller's own token to AWE; in `permission` mode they return `G2P-CAT-409`.
- Future-effective versions: when a future `effective_from` arrives, MDS refreshes current state (on start, on every publish, and on a configured interval) and emits a `list.version.effective` or `geo.version.effective` event.
- The admin UI uses different vocabulary from the API: "Dataset" = `list`, "Entry" = `value`, "Theme" = `domain`, "Publisher" = `owner_org`.
- Reads that return current published state from `/attributes` and `/geo` are cached per API worker; `/catalogue` reads are not documented as cached.

## Terminology introduced

- **MDS (Master Data Service)** — the service also called the Catalogue; manages versioned reference datasets, geography, and releases.
- **Dataset / list** — a named, versioned set of entries (the API uses `list_id`, `list_code`; the UI says "dataset").
- **Entry / value** — one item in a dataset (API: `value_id`, `value_code`, `display`; UI: "entry").
- **Domain / theme** — the category grouping a dataset (API: `domain`; UI: "theme"); `core` for country-pack core datasets.
- **Owner org / publisher** — the organisation that owns a dataset (API: `owner_org`; UI: "publisher").
- **Catalogue release** — an immutable named snapshot that pins specific published dataset versions and at most one geography version; distinct from "publishing" a dataset version.
- **Open draft** — the single `DRAFT` or `SUBMITTED` version that may exist at any moment per dataset or for the geography; writes through `/attributes`/`/geo` silently open one.
- **effective_from** — the date a published version comes into effect; a future-effective version is published but not yet "current".
- **base_version_no** — the highest published version a draft was copied from; used as the baseline for diffs.
- **x-list-ref** — a JSON Schema extension that declares a field value as an entry code of another named dataset; validated on write, submit, approve, and release publish.
- **AWE (Approval Workflow Engine)** — an external service that handles multi-step approval flows; MDS can delegate dataset approval to AWE (`awe` mode) or handle it with Keycloak permissions alone (`permission` mode).
- **HMAC-signed AWE callback** — the endpoint MDS exposes for AWE to deliver approval decisions, authenticated by HMAC rather than Keycloak.
- **Country pack** — a packaged set of datasets, geography, sample people, and semantic role tags distributed as a loadable bundle.
- **Semantic roles** — tags a country pack assigns to specific entries (e.g. "is the gender-female entry") so consuming code can reference entries by role rather than hard-coded code.
- **Change feed** — the append-only `g2p_catalogue_change_log` table, read via `get_changes` with an `event_id` cursor; also the WebSub delivery outbox.
- **OpenG2P envelope** — the standard POST request/response wrapper (`request_header` + `request_body` / `response_header` + `response_body`) used by all staff endpoints.
- **Maker ≠ checker** — a four-eyes control enforced by comparing stable user ids (`token sub`) on approve, reject, and publish operations.
- **P-code** — the identifier used for geography units (`unit_id`).
- **Public catalogue** — the anonymous `/public` paths, disabled by default; exposes only datasets and geography flagged `visibility: public` at their published versions with CORS, ETags, and rate limiting.

## Cross-references

- Keycloak — the identity provider issuing bearer tokens for staff authentication
- Approval Workflow Engine (AWE) — external multi-step approval service integrated via HMAC callback
- Audit Manager — receives every authenticated call and failed anonymous call as an audit event
- Registry staff UI — existing consumer of the `/attributes` and `/geo` original endpoints for dropdown population
- WebSub hub — optional publish/subscribe hub for push delivery of catalogue change events
- Country pack loader — system actor that loads packaged datasets; appears as `actor` in the change log
- MDS admin UI — the staff-facing UI that uses catalogue vocabulary (Dataset, Entry, Theme, Publisher) rather than API field names
- Master Data Service concepts page — referenced for deeper explanation of version selection, typed fields, and catalogue releases
- Master Data Service change control page — referenced for permissions matrix, audit details, and AWE integration
- Master Data Service geography page — referenced for geography and boundary change details
- Master Data Service public catalogue page — referenced for public catalogue configuration and data licence
- Master Data Service consumers page — referenced for change-feed consumption guidance
- Master Data Service deployment page — referenced for CSRF settings, approval mode, default publisher, and WebSub configuration

## Notes for synthesis

- The source is a full API reference; the entity synthesis pass should characterise the surface (groups, auth pattern, envelope convention) and point at `docs/openapi/openapi-master-data.json` rather than enumerating all ~80 endpoints.
- The distinction between admin-UI vocabulary (Dataset, Entry, Theme, Publisher) and API field names (list, value, domain, owner_org) is a non-obvious operational mapping worth surfacing explicitly in an entity page.
- The silent draft-opening behaviour of `/attributes` and `/geo` writes is a significant gotcha: a write appears to succeed but is invisible to reads until a separate approve/publish step completes. This should be highlighted as a known hazard.
- Two approval modes (`permission` vs `awe`) result in substantively different behaviour on the AWE approval endpoints — worth flagging in entity and comparison pages.
- Database-enforced immutability (triggers, not just service logic) is a strong design guarantee worth noting in the entity's Rationale section.
- The change feed's at-least-once delivery and the need for `event_id` deduplication should be called out in any flow or consumer-facing page.
- The source was truncated before the full Public API section; the public catalogue details (DCAT, SKOS, download endpoints, rate limiting specifics) may be incomplete here — cross-check with `public-catalogue.md` when synthesising.
