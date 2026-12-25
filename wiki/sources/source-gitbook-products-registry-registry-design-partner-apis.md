---
title: Registry Partner APIs Design
type: source
slug: source-gitbook-products-registry-registry-design-partner-apis
sources:
  - gitbook/products/registry/registry/design/partner-apis.md
related: []
tags:
  - registry
  - partner-api
  - dci
  - ingest
  - search
  - signature
  - audit
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 3392b1b38b765c3e2d3ad1cd81826860824f08a295025a5082965b25d50b647e
source_urls:
  - https://docs.openg2p.org/products/registry/registry/design/partner-apis
---
## Origin

GitBook documentation page at `gitbook/products/registry/registry/design/partner-apis.md`, describing the design of the Partner API surface for external system integration with the OpenG2P Registry.

## Summary

The Partner API is the boundary between external data providers/programme systems and an OpenG2P Registry deployment, exposing three concerns: ingest, DCI-compliant search, and partner activity submission. It is intentionally thin — controllers validate and adapt wire formats, then delegate to core services and runtime-loaded extension models. Trust is entirely signature-based (detached JWS verified against keys held in Partner Management), with no Keycloak/JWT middleware. The ingest endpoint (`POST /partner/ingest_data`) accepts structured payloads into an async Celery pipeline and returns a `correlation_id` immediately; it does not write register rows directly. DCI search is available synchronously or asynchronously (via WebSub), both using the same signed envelope. Business errors are returned inside protocol envelopes at HTTP 200 rather than as HTTP error codes, requiring clients to parse the envelope.

## Key claims

- The Partner API serves external callers with signature-based auth, not Keycloak JWT; every call that accepts or returns data must carry a detached JWS.
- `POST /partner/ingest_data` persists raw ingest rows and returns a `correlation_id`; it does **not** write register rows — downstream Celery workers handle classification, transformation, and ingestion.
- Downstream processing is poll-driven: Celery Beat producers poll PostgreSQL status columns (`classification_status`, `transformation_status`, `ingestion_status`) and dispatch workers; Beat producers and workers must be running or payloads remain at `PENDING`.
- ADD ingest creates a finalized intake submission; UPDATE ingest creates a change request — both follow separate approval flows before reaching register tables.
- DCI search supports sync delivery (direct response) and async delivery (ACK with `correlation_id` + WebSub `on-search` publication).
- The partner key reference convention is `PARTNER_<SENDER_ID>` (upper-cased, `-` → `_`), consistent across the platform (`openg2p-fastapi-partner-auth`, g2p-bridge).
- Partner keys are fetched from Partner Management and cached in-process; unknown or disabled partners fail-closed (no keys returned → request rejected).
- `GET /partner/data_scopes` is the one unsigned read endpoint, intentionally served open so Partner Management (which has no signing key) can read the scope catalogue.
- `AuditMiddleware` emits CloudEvents to Audit Manager fire-and-forget when both env vars are set; controllers must set `request.state.audit_actor` for verified identity, otherwise anonymous successful calls are skipped.
- DCI search audit records carry, per search item, the consent checked (ID, token JTI, released scopes, decision + reason code, policy reference) but never the subject.
- Business errors are wrapped inside the protocol envelope at HTTP 200; HTTP 422 applies only when Pydantic rejects the body before the controller.
- The `REGISTRY_PARTNER_API_SIGNATURE_VALIDATION_ENABLED` flag (Helm `global.partnerSignatureValidationEnabled`) gates all signature checks and is **on** by default.
- Ingest payload routing is metadata-driven: `incoming_model_key_paths` JSONPath columns locate sender, signature, signed payload, message ID, and batch list elements per data model.
- Response wire formats (ingest ACKs and DCI `reg_records`) are rendered from MinIO Jinja templates, letting programmes maintain legacy acknowledgement shapes.
- The service is now developed at [`github.com/OpenG2P/national-social-registry`](https://github.com/OpenG2P/national-social-registry) (moved from GitLab).

## Terminology introduced

- **Partner API** — the external-facing API boundary of the registry, distinct from the Staff Portal API; serves ingest, DCI search, and activity submission.
- **`correlation_id`** — identifier returned immediately on ingest acceptance, used to track a batch through the async pipeline.
- **`ingest_id`** — per-item identifier within a batch ingest call.
- **Detached JWS** — the signature format used for partner authentication (`header..signature`, body detached).
- **`key_path_for_sender` / `key_path_for_signature` / `key_path_for_signature_payload`** — JSONPath metadata columns in `incoming_model_key_paths` that locate authentication fields in format-agnostic ingest payloads.
- **`PARTNER_<SENDER_ID>`** — the partner key reference convention: upper-cased sender ID with `-` replaced by `_`.
- **`DciSearchRequestEnvelope`** — the signed DCI wire envelope used for both sync and async search.
- **WebSub** — the publish/subscribe mechanism used for async DCI search result delivery.
- **`audit_actor`** — the identity set on `request.state` by controllers for Audit Manager attribution.
- **`bulk_allow_list`** — DCI audit decision label for items served by the bulk aggregate allow-list rather than per-subject consent.
- **`crypto_backend`** — config setting selecting the partner key source: `partner-mgmt` (default), `keymanager` (legacy Mosip), or `local` (test).

## Cross-references

- Registry core (`openg2p-registry-core`) — `G2PIngestService`, register search, template rendering
- Registry Partner API service (`openg2p-registry-partner-api`) — controllers, DCI helpers, audit middleware
- Domain extension (`openg2p_registry_extensions`) — register models, ingestion metadata SQL, outbound Jinja templates
- Partner Management — holds and serves partner public keys used for signature verification
- OpenG2P Audit Manager — receives CloudEvents from AuditMiddleware
- Consent Manager — queried by DCI search to resolve consent for a partner/subject pair
- Celery Beat / Celery workers — async pipeline workers for classification, transformation, and ingestion
- Ingestion and outgestion pipeline (referenced as a sibling design page)
- Activity Register (referenced for activity append/correct endpoints)
- Data Scopes design page (referenced for unsigned GET behaviour rationale)
- DCI search design page (`partner-register-search/dci-search.md`)
- Core register search design page (`partner-register-search/core-search.md`)

## Notes for synthesis

- The async pipeline hand-off is entirely poll-driven (Celery Beat polls PostgreSQL); there is no event/message push from the ingest handler to workers. This is an important operational characteristic: if Beat or workers are down, payloads silently accumulate at `PENDING`.
- The distinction between ADD (intake submission) and UPDATE (change request) paths is determined during transformation/ingestion, not at the ingest endpoint — the endpoint itself is agnostic to this split.
- The audit gap is notable: HTTP 200 business errors are only recorded as failures in Audit Manager if controllers explicitly set `request.state.audit_outcome` on error paths. This is currently described as a known gap ("Controllers may set…").
- `GET /partner/data_scopes` being intentionally unsigned is a deliberate design decision (Partner Management has no signing key), not an oversight — the synthesis pass should not flag this as a security gap.
- The source says the `national-social-registry` repo moved to GitHub; entity pages for the registry should reflect this new canonical location.

## Links in the source

- [sample metadata](https://github.com/OpenG2P/national-social-registry/blob/develop/nsr-extension/src/openg2p_registry_nsr_extension/meta_data/registry-inbound-message-rules/incoming_model_register_semantic_patterns.sql)
