---
title: DCI Partner Search (Registry Design)
type: source
slug: >-
  source-gitbook-products-registry-registry-design-partner-register-search-dci-search
sources:
  - >-
    gitbook/products/registry/registry/design/partner-register-search/dci-search.md
related: []
tags:
  - registry
  - dci
  - partner-api
  - search
  - websub
  - consent
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 501ccf096c8c9fc69c8142756d1c689f67b622f9079fb5a36c8d925b262cbe6b
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/design/partner-register-search/dci-search
---
## Origin

GitBook documentation page at `gitbook/products/registry/registry/design/partner-register-search/dci-search.md`, describing the DCI adapter layer of the Registry Partner API for register search.

## Summary

The DCI adapter wraps the core register search with a DCI-compliant envelope protocol. It exposes two endpoints: `POST /dci/registry/sync/search` (returns a signed response envelope immediately) and `POST /dci/registry/async/search` (returns an ACK then publishes an `on-search` envelope via WebSub). Both endpoints share the same signature verification, consent check, and core search decoder. The adapter supports four query types — `idtype-value`, `expression`, `predicate`, and `graphql` — each decoded into a core `RegisterSearch` before SQL execution. Async delivery is at-most-once using FastAPI `BackgroundTasks` with no durable queue, no retry, and no fetch-by-correlation-id API; a process restart can silently drop a publish.

## Key claims

- Two endpoints exist: `POST /dci/registry/sync/search` (synchronous, returns signed envelope) and `POST /dci/registry/async/search` (asynchronous, returns ACK + publishes `on-search` via WebSub).
- Both endpoints use the same decoder, signature check, and consent check pipeline.
- `search_criteria.reg_type` selects the register table; `reg_record_type` is a DCI output label only (does not select the table, except on activity registers where it selects activities, current state, or aggregates).
- `header.sender_id` is used for signature lookup, consent check, and async WebSub topic resolution — not merely a label.
- `header.sender_uri` is logged on async search but delivery uses the WebSub topic, not this URI.
- Four query types are supported: `idtype-value` (identifier equality), `expression` (MongoDB-style operators), `predicate` (seq_num-ordered expression pairs), and `graphql` (closed filter syntax, selection sets ignored).
- `dci_id_type_columns` maps DCI identifier types to register columns; defaults map `UIN` → `foundational_id` and `FID` → `functional_record_id`, matched case-insensitively.
- `dci_allowed_search_fields` defaults to 11 fields including `functional_record_id`, `first_name`, `last_name`, `birth_date`, `foundational_id`, `search_text`, etc.
- Sync correlation IDs are hexadecimal UUIDs without hyphens; async correlation IDs include hyphens.
- Business rejection returns HTTP 200 with `header.status = rjct`; schema errors return HTTP 422.
- Async requires an active `PARTNER` row in `outgoing_topics` whose `partner_id` matches the normalized sender (`PARTNER_<UPPER_SENDER_WITH_UNDERSCORES>`).
- Async delivery uses FastAPI `BackgroundTasks`, not Celery; no durable queue, no retry, no fetch-by-correlation-id.
- Signature validation: detached JWS over compact-JSON `{header, message}` with sorted keys, key resolved from Partner Management as `PARTNER_<SENDER_ID>`.
- Consent enforcement: each search item either carries `search_criteria.authorize.consent_jws` or performs a single-subject `idtype-value` lookup where the registry retrieves the consent from Consent Manager; any other search without consent is rejected.
- A missing or non-permit consent rejects the whole request synchronously or returns an `ERR` ACK asynchronously.
- Consent scopes filter response fields (via data scopes) but do not change which rows match.
- OpenAPI spec is served at `/docs` and `/openapi.json` on a running Partner API instance.
- Known DCI adapter limitations: predicate items combined with AND only, GraphQL selection sets do not project fields, async rejects encrypted messages, no result-size caps.

## Terminology introduced

- **DCI adapter** — the envelope-handling layer that wraps core register search with DCI protocol compliance (signing, envelope structure, consent).
- **`reg_type`** — DCI field carrying the register mnemonic that selects the database table for search.
- **`reg_record_type`** — DCI output label indicating the record schema; does not control table selection except on activity registers.
- **`query_type`** — decoder selector within a DCI search item; values: `idtype-value`, `expression`, `predicate`, `graphql`.
- **`dci_id_type_columns`** — configuration mapping DCI identifier type names (e.g., `UIN`, `FID`) to register column names.
- **`dci_allowed_search_fields`** — configuration list of register columns permitted as search fields in DCI queries.
- **PARTNER topic** — a row in `outgoing_topics` with `topic_type = PARTNER`, used to route async on-search publishes to WebSub.
- **`on-search` envelope** — the signed DCI search response published to the WebSub hub after an async search completes.
- **Async correlation ID** — UUID with hyphens assigned at ACK time, copied into the later `on-search` envelope.
- **Sync correlation ID** — hex UUID without hyphens generated for each synchronous response.

## Cross-references

- Core register search (`core-search.md`) — SQL execution, allowlists, and related-register loading are delegated here.
- Partner register search README (`README.md`) — parent design document for the partner search surface.
- Outgestion Pipeline (`outgestion-pipeline.md`) — topic lifecycle (`PENDING` → `PROCESSED`), payload shape, and Celery Beat worker details.
- Activity Register Design (`activity-register.md`) — explains how `reg_record_type` selects activities, current state, or aggregates on activity registers.
- Partner APIs (`partner-apis.md`) — broader partner API surface.
- Partner API reference (`developer-zone/api-documentation/partner-api.md`) — developer-facing API documentation.
- WebSub subscription (`platform/platform-services/websub/subscription.md`) — hub subscription, callback challenge, and `X-Hub-Signature` handling.
- WebSub deployment (`platform/platform-services/websub/deployment.md`) — hub install and `websub_base_url` configuration.
- Data Scopes (`design/data-scopes.md`) — enforcement of consent scopes over rendered fields.
- Consent-Aware Data Sharing (`features/consent-aware-data-sharing.md`) — feature-level description of consent enforcement.
- Registry integration (`consent-management/design/registry-integration.md`) — Consent Manager integration from the consent management side.
- Partner Management — external service providing signing keys and partner identity; referenced but not linked to a specific doc page.
- DCI common API methods — external standard at `standards.spdci.org` defining envelope, search objects, and query shapes.

## Notes for synthesis

- The at-most-once delivery warning (process restart can drop the publish, no retry queue) is a significant operational limitation that entity pages for the Registry Partner API and the Outgestion Pipeline should surface.
- The dual correlation-ID format (hyphens for async, no hyphens for sync) is a subtle interoperability detail worth noting in any comparison or troubleshooting playbook.
- The GraphQL query type is described as a "closed filter syntax, not a GraphQL server" — this naming may confuse integrators; worth flagging in a glossary or concept page.
- `sender_uri` appears to serve no functional delivery role (delivery is WebSub-based), only logging; this diverges from what integrators might expect from the field name.
- Consent rejection behaviour differs between sync (rejected envelope, HTTP 200) and async (ERR ACK, no publish) — asymmetry worth calling out in a consent-enforcement concept page.
- The source cites external DCI standards URLs for envelope and query-type schemas rather than reproducing them; synthesis should not attempt to reproduce those schemas.
