---
title: Partner APIs — Registry Design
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
  - authentication
  - signature
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: high
source_hash: e818965b45c9378ed986ea32fb45a19271e79a6bec899af733952cbfbcf2efac
source_urls:
  - 'https://docs.openg2p.org/products/registry/registry/design/partner-apis'
---
## Origin

GitBook documentation page at `gitbook/products/registry/registry/design/partner-apis.md`, part of the OpenG2P Registry product documentation. Source code referenced at [`github.com/OpenG2P/national-social-registry`](https://github.com/OpenG2P/national-social-registry).

## Summary

The Partner API is the external boundary of an OpenG2P Registry deployment, exposing a deliberately thin surface for data providers and programme systems. It provides two core capabilities: an asynchronous ingestion endpoint (`POST /partner/ingest_data`) that queues partner-submitted data into a Celery-driven pipeline without directly writing register rows, and DCI-compliant synchronous and asynchronous search endpoints. All partner calls (except health probes and an unsigned data-scopes GET) are authenticated via detached JWS signatures verified against keys held in Partner Management — Keycloak/JWT is not used. Business failures are returned inside protocol envelopes at HTTP 200; HTTP 422 applies only when Pydantic rejects the body before the controller. An optional AuditMiddleware emits CloudEvents to Audit Manager in a fire-and-forget manner.

## Key claims

- The Partner API serves external callers only; partners do not call staff-portal endpoints or mutate register tables directly.
- The API surface consists of: `POST /partner/ingest_data`, `POST /dci/registry/sync/search`, `POST /dci/registry/async/search`, `POST /partner/activity/append_activities`, `POST /partner/activity/correct_activities`, `POST /partner/data_scopes`, `GET /partner/data_scopes`, and `GET /ping`.
- A successful `POST /partner/ingest_data` does not write register rows — it only persists raw ingest rows and returns a `correlation_id`; downstream workers (Celery Beat producers) handle the classification → transformation → ingestion pipeline.
- The ingestion pipeline has three stages polled by Celery Beat: classification (`incoming_raw_data.classification_status = PENDING`), transformation (`incoming_classified_data.transformation_status = PENDING`), and ingestion (`incoming_classified_data.ingestion_status = PENDING`).
- ADD ingest creates an intake form submission; UPDATE ingest creates a change request; register rows are written only after approval and execution by `intake_form_register_ingest_worker`.
- Authentication is signature-based (detached JWS), not Keycloak JWT; every partner call except `GET /partner/data_scopes`, `/ping`, `/docs`, and `/openapi.json` must be signed.
- Partner keys are fetched from Partner Management using the convention `PARTNER_<SENDER_ID>` (upper-cased, `-` → `_`) and cached with a short TTL; a disabled/unknown partner causes fail-closed rejection.
- `REGISTRY_PARTNER_API_SIGNATURE_VALIDATION_ENABLED` (Helm `global.partnerSignatureValidationEnabled`) gates all signature checks; it is on by default and should only be turned off for testing.
- `GET /partner/data_scopes` is intentionally unsigned because Partner Management (which has no signing key) reads it to discover the scope catalogue.
- Payload routing for ingest is entirely metadata-driven: `incoming_model_key_paths` rows on the data model record JSONPath expressions for sender, signature, signature payload, message ID, and batch list elements.
- Ingest acknowledgements and DCI `reg_records` are rendered from MinIO-hosted Jinja templates, allowing legacy acknowledgement shapes without schema changes.
- Business errors in ingest appear as `response_header.response_status = ERROR`; in DCI sync search as `header.status = rjct`; in DCI async search as `message.ack_status = ERR` — all typically at HTTP 200.
- AuditMiddleware emits one CloudEvent per audited call; emission is fire-and-forget and never blocks response. DCI search audit events include per-item consent details (consent ID, `jti`, released scopes, decision with reason code, policy ref/version) but never the subject.
- The `crypto_backend` setting selects key source: `partner-mgmt` (default), `keymanager` (legacy Mosip), or `local` (testing).
- The ingest handler does not call `celery_app.send_task` directly; Beat producers poll PostgreSQL status columns to dispatch workers.

## Terminology introduced

- **Partner API** — the external-facing API boundary of the OpenG2P Registry, distinct from the Staff Portal API; serves data providers and programme systems.
- **`correlation_id`** — identifier returned by `POST /partner/ingest_data` representing acceptance into the pipeline (not a register write); used to track a batch of ingest items.
- **`ingest_id`** — per-item identifier within an ingest batch, distinct from `correlation_id`.
- **DCI search envelope** — `DciSearchRequestEnvelope`, the signed wire format used for DCI-compliant search requests.
- **WebSub** — the publish-subscribe protocol used for async search result delivery.
- **detached JWS** — the signature format used for partner authentication (`header..signature`, body detached).
- **`incoming_model_key_paths`** — data-model metadata rows containing JSONPath expressions that drive payload routing in format-agnostic ingest.
- **`key_path_for_signature_payload`** — the JSONPath selecting the specific JSON node that the partner signs in an ingest envelope.
- **`intake_form_submission_id`** — identifier for a finalized intake submission created by an ADD ingest after approval.
- **`change_request_id`** — identifier for a change request created by an UPDATE ingest after approval.
- **`G2PIngestControllerService`** / **`G2PIngestService`** — core service layer handling raw data persistence and pipeline hand-off.
- **`G2PDciService`** — DCI adaptation layer handling register search and outbound-template rendering.
- **`PartnerRegisterSearch`** — allowlisted SQL search component with batched related-register loading.
- **`DciKeymanagerHelper`** — component handling detached JWS verification and signing.
- **`RequestResponseHelper`** — parses HTTP body, builds G2P responses, renders MinIO Jinja templates.
- **`AuditMiddleware`** — optional middleware emitting CloudEvents to Audit Manager.
- **`audit_actor`** — the identity set on `request.state` by controllers for audit rows; required because the Partner API has no JWT auth middleware.
- **`bulk_allow_list`** — DCI audit decision type for items served by the bulk aggregate allow-list.
- **`crypto_backend`** — setting selecting the partner key source (`partner-mgmt`, `keymanager`, `local`).

## Cross-references

- OpenG2P Registry (national-social-registry) — the service this API belongs to
- Partner Management — external service holding partner public keys; queried via `PARTNER_MGMT_API_URL`
- openg2p-registry-core — provides `G2PIngestService`, register search, and template rendering
- openg2p-registry extensions (domain extensions) — loaded at runtime into the Partner API image; provide register models and ingestion metadata
- OpenG2P Audit Manager — receives CloudEvents from AuditMiddleware
- Consent Manager — queried by DCI search to find consents for subject-by-identifier searches
- MinIO — object storage hosting Jinja response templates
- Celery Beat — polling-based task dispatcher for the ingestion pipeline workers
- Staff Portal API — the internal staff-facing counterpart to the Partner API
- DCI (Data and Credential Interoperability) network — the standard the search interface conforms to
- WebSub — protocol for async DCI search result delivery
- openg2p-fastapi-partner-auth / g2p-bridge — other platform components sharing the same `PARTNER_<SENDER_ID>` key resolution convention
- Ingestion and outgestion pipeline — downstream processing after `POST /partner/ingest_data`
- Activity Register — handles `POST /partner/activity/append_activities` and `POST /partner/activity/correct_activities`
- Data Scopes — governs `POST /partner/data_scopes` and `GET /partner/data_scopes`

## Notes for synthesis

- The document explicitly states that HTTP 200 is returned for most business failures; this is non-obvious and important for monitoring and integration guidance. Entity pages for the registry should surface this.
- The ingestion pipeline hand-off is indirect (Beat producers poll DB status columns rather than the controller dispatching tasks), which is an architectural choice worth capturing in an entity or concept page on the ingestion pipeline.
- The `GET /partner/data_scopes` unsigned exception is explicitly justified (Partner Management has no signing key) — this is a cross-cutting design decision that affects understanding of the security model.
- The document cross-references several sub-pages (DCI search design, core search design, activity register design, data scopes design) that likely exist as separate GitBook pages and should be ingested separately for complete coverage.
- The `incoming_model_key_paths` metadata-driven routing is a key architectural pattern enabling format-agnostic ingest; synthesis should ensure this is captured in concept or entity pages covering the ingestion pipeline.
- Audit identity (`request.state.audit_actor`) requires explicit controller cooperation since there is no JWT middleware — synthesis should flag this as a constraint on extension authors.

## Links in the source

- [sample metadata](https://github.com/OpenG2P/national-social-registry/blob/develop/nsr-extension/src/openg2p_registry_nsr_extension/meta_data/registry-inbound-message-rules/incoming_model_register_semantic_patterns.sql)
