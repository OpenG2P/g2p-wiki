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
  - ingestion
  - dci
  - authentication
  - audit
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: high
source_hash: a48b90642ff7c93ecfa601d1e0740213c1a0736a3388325b3d6f2626b2bd0f44
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/design/partner-apis
---
## Origin

GitBook page at `gitbook/products/registry/registry/design/partner-apis.md`, part of the OpenG2P Registry design documentation.

## Summary

The Partner API is the boundary between external data providers or programme systems and an OpenG2P Registry deployment. It exposes exactly two functional endpoints: `POST /partner/ingest_data` (async pipeline entry) and `POST /dci/registry/sync/search` (synchronous DCI-envelope register lookup). The service is intentionally thin — controllers validate and adapt wire formats, then delegate to core services and runtime-loaded extension register models. Trust is signature-based rather than Keycloak JWT; DCI search verifies signatures against keys fetched from Partner Management, while ingest signature verification is currently commented out and not enforced. Ingest acceptance returns a `correlation_id` immediately; actual register writes occur only after Celery Beat workers complete classification, transformation, and ingestion stages. Both endpoints return business errors inside protocol envelopes at HTTP 200, not as HTTP error codes.

## Key claims

- The Partner API exposes three endpoints: `POST /partner/ingest_data`, `POST /dci/registry/sync/search`, and `GET /ping` (health probe only).
- Ingest does **not** write register rows; it inserts `incoming_raw_data` + `incoming_raw_data_payload` rows and returns a `correlation_id`; register writes happen only after pipeline workers complete.
- The async ingest pipeline has three worker stages polled by Celery Beat: classification (`ingest_data_classification_worker`), transformation (`ingest_data_transformation_worker`), and ingestion (`ingest_data_worker` for ADD or `change_request_ingest_worker` for UPDATE).
- ADD items ultimately create finalized intake submissions; UPDATE items create change requests that follow the normal approval flow.
- Supplying both `register_id` and `intake_form_id` query params bypasses classification by directly writing `incoming_classified_data` with `transformation_status = PENDING`.
- DCI search resolves the register via `search_criteria.reg_type` = deployer `register_mnemonic` (e.g. `Farmer`, `Household`), not a DCI URI.
- DCI search supports two query types: `idtype-value` (delegates to `G2PRegisterService.deep_search_in_a_register`) and `expression` (Mongo-style filters translated to SQLAlchemy; allowed fields governed by `Settings.dci_expression_allowed_fields`).
- DCI signature verification uses Partner Management as the key source (`PARTNER_<SENDER_ID>` reference convention); PM keys are cached with short TTL and served stale within a bounded window on PM outage; an unknown/disabled partner is rejected fail-closed.
- Ingest signature verification is **commented out** in `G2PIngestService` source — ingest is not authenticated today.
- Consent enforcement on DCI search: when enabled, the partner-api forwards the `consent_jws` to Consent Manager's `/validate` and clamps returned records to effective data scopes; a non-permit decision rejects the item fail-closed. Both consent and signature validation ship **off** in Helm values.
- `AuditMiddleware` emits CloudEvents to Audit Manager fire-and-forget when `REGISTRY_PARTNER_API_AUDIT_ENABLED=true`; partner identity for audit rows must be supplied via `request.state.audit_actor` by controllers since there is no JWT middleware.
- Business errors on both endpoints are wrapped in protocol envelopes at HTTP 200; HTTP 422 applies only to Pydantic body rejection before the controller.
- Response wire formats for ingest (acknowledgement shape) and DCI (`reg_records`) are rendered from per-data-model MinIO Jinja templates, allowing programmes to preserve legacy payload shapes.
- The partner-api image co-installs domain extension (`openg2p_registry_extensions`) alongside core at deploy time.

## Terminology introduced

- **Partner API** — the external-facing boundary service for registry; distinct from the Staff Portal API.
- **`correlation_id`** — identifier returned on ingest acceptance; tracks all items in one call through the async pipeline.
- **`ingest_id`** — per-item identifier within a batch ingest call.
- **`data_model`** — registry data model mnemonic; drives JSONPath key-path extraction, pipeline routing, and template rendering.
- **`incoming_raw_data` / `incoming_raw_data_payload`** — persistence tables for accepted partner payloads before pipeline processing.
- **`incoming_classified_data`** — table populated after classification; carries `transformation_status`.
- **`key_path_for_sender` / `key_path_for_signature` / `key_path_for_signature_payload` / `key_path_for_message_id` / `key_path_for_list_elements`** — per-data-model JSONPath columns that locate envelope fields in partner payloads.
- **`register_mnemonic`** — deployer-assigned short name for a register, used as `reg_type` in DCI queries.
- **`reg_record_type`** — JSON-LD type identifier (e.g. `spdci-extensions-dci:Farmer`) echoed in DCI results; shapes outbound JSON-LD but does not select the register.
- **`consent_jws`** — compact JWS carried in DCI `search_criteria.authorize.consent_jws`; validated against Consent Manager when consent enforcement is enabled.
- **`PARTNER_<SENDER_ID>`** — key lookup reference convention used across Partner Management, g2p-bridge, and partner-api to resolve a partner's public key.
- **`crypto_backend`** — config switch selecting key source: `partner-mgmt` (default), `keymanager` (legacy Mosip), or `local` (tests).
- **DCI outgoing template** — per-register MinIO Jinja template identified by data model mnemonic `"DCI"` in `outgoing_templates`; renders `reg_records`.
- **`audit_actor` / `audit_outcome`** — `request.state` fields controllers must populate for accurate Audit Manager records in the absence of JWT middleware.

## Cross-references

- Registry core (`openg2p-registry-core`) — `G2PIngestService`, `G2PRegisterService`, register search, templates
- Registry partner-api (`openg2p-registry-partner-api`) — controllers, DCI helpers, audit middleware
- Domain extension (`openg2p_registry_extensions`) — register models, ingestion metadata SQL, outbound Jinja templates
- Celery Beat / ingestion pipeline (Ingestion and outgestion documentation)
- Partner Management — public key source for DCI signature verification
- Consent Manager — consent JWS validation endpoint (`/validate`) used in DCI search
- Audit Manager — CloudEvents recipient via `AuditMiddleware`
- Keymanager — legacy key source for ingest signatures (not currently enforced); also used for DCI response signing
- OpenAPI documentation for Partner API (served at `/docs` and `/openapi.json`)
- Consent-Aware data sharing feature overview
- Registry integration (PEP side) — full consent contract
- `openg2p-fastapi-common` — `build_crypto_helper` factory used for key source abstraction
- `openg2p-fastapi-partner-auth` — library sharing the `PARTNER_<SENDER_ID>` convention

## Notes for synthesis

- Ingest signature verification being commented out is a significant security gap explicitly called out in the source. Entity synthesis for the partner-api or registry platform should flag this as a known incomplete feature requiring a future fix (and ideally migration to the Partner Management key source).
- Both consent and signature validation default **off** in Helm values — the source explicitly warns operators; entity and playbook pages should surface this as a deployment checklist item.
- The source distinguishes the `consent` block (permissive JSON-LD descriptor, not evaluated) from the `consent_jws` (the enforced JWS) — this distinction is non-obvious and should be preserved in any concept page on consent.
- Controllers must manually set `request.state.audit_actor` and `request.state.audit_outcome` — this is a developer footgun not enforced by middleware; worth noting in entity synthesis for the partner-api.
- DCI search processes `search_request[]` items **sequentially**, not in parallel — a controller-level exception fails the whole batch. The source notes per-item handling may be added later; this is a known limitation.
- The `reg_record_type` field shapes outbound JSON-LD but does **not** select the register — this is a subtle distinction that could confuse integrators and is worth surfacing explicitly in concept or entity pages.
