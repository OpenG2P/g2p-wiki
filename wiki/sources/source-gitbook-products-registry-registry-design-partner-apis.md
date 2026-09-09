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
  - authentication
  - audit
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: 121aae2082181b14a00297ff43652c6d9cadeb2907a6a3da1589c39757c4d963
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/design/partner-apis
---
## Origin

GitBook page at `gitbook/products/registry/registry/design/partner-apis.md`, part of the national-social-registry product documentation.

## Summary

The Partner API is the external boundary of an OpenG2P Registry deployment, exposing exactly two functional endpoints: `POST /partner/ingest_data` (async ingestion pipeline entry) and `POST /dci/registry/sync/search` (synchronous DCI-envelope register lookup). Authentication is signature-based rather than Keycloak JWT — DCI search verifies JWS signatures against keys fetched from Partner Management, while ingest signature verification is currently commented out in source and is effectively unauthenticated. Ingest is metadata-driven: data-model configuration rows (JSONPath key paths, Jinja templates, semantic patterns) govern partner identity extraction, payload routing, and acknowledgement rendering; the handler only persists raw rows and returns a `correlation_id`, with Celery Beat workers driving the pipeline asynchronously. DCI search parses either `idtype-value` or Mongo-style `expression` queries, resolves the target register by `reg_type` = `register_mnemonic`, and renders results through a DCI outgoing Jinja template; consent enforcement and signature validation both default off in Helm values. Both endpoints return HTTP 200 for business failures, placing error detail inside the protocol envelope.

## Key claims

- The Partner API is intentionally thin: controllers validate and adapt wire formats, then delegate to `G2PIngestControllerService` / `G2PRegisterService` and runtime-loaded extension register models.
- `POST /partner/ingest_data` does **not** write register rows; it persists `incoming_raw_data` + `incoming_raw_data_payload` rows and returns a `correlation_id`. Pipeline workers (classification → transformation → ingestion) are driven by Celery Beat polling PostgreSQL status columns, not by the ingest handler dispatching tasks.
- Supplying both `register_id` and `intake_form_id` query params bypasses classification by writing `incoming_classified_data` with `transformation_status = PENDING` directly.
- Batch ingest splits list elements at the configured JSONPath into separate rows; all items in one call share one `correlation_id`, each gets its own `ingest_id`.
- `POST /dci/registry/sync/search` processes `search_request[]` items sequentially; partial success is expressed via per-item `status` (`succ` / `rjct`), not HTTP status.
- DCI register resolution: `search_criteria.reg_type` maps to `g2p_register_definitions.register_mnemonic` (e.g. `Farmer`, `Household`) — it is not a DCI URI unless configured that way.
- DCI `expression` query: Mongo-style operators (`$eq`, `$ne`, `$gt`, `$gte`, `$lt`, `$lte`, `$in`, `$nin`, `$contains`, `$startsWith`, `$endsWith`) are translated to SQLAlchemy; allowed fields are governed by `Settings.dci_expression_allowed_fields`.
- DCI signature verification: the registry fetches partner public keys from Partner Management using `PARTNER_<SENDER_ID>` as the reference key (same convention as `openg2p-fastapi-partner-auth` and g2p-bridge); keys are cached with a short TTL and served stale within a bounded window on PM unavailability; disabled/unknown partner → fail-closed.
- DCI consent enforcement (when enabled): the `consent_jws` is forwarded to Consent Manager's `/validate`; a non-permit decision rejects the item fail-closed and returned scopes clamp visible record fields. Defaults off in Helm values.
- Ingestion signature verification is **commented out in source** (`G2PIngestService`) and is not enforced today; the Keymanager-backed scheme (JSONPath-extracted signature over a payload object, per-config `keymanager_reference_id`) is specified but inactive.
- `AuditMiddleware` emits CloudEvents to Audit Manager fire-and-forget; enabled only when `REGISTRY_PARTNER_API_AUDIT_ENABLED=true` and `REGISTRY_PARTNER_API_AUDIT_MANAGER_URL` are set. Without a controller-supplied `request.state.audit_actor`, successful anonymous calls are skipped.
- Both endpoints return HTTP 200 for business failures; only Pydantic body-shape failures return HTTP 422; unhandled exceptions map to code `"500"` inside the envelope.
- Cleartext messages only for DCI search; `DciEncryptedMessage` is not supported.
- The service shares the registry database with pipeline workers; ingest acceptance only requires raw-data tables to be writable, but workers must be running for records to reach register tables.

## Terminology introduced

- **Partner API** — the external-facing service boundary for external data providers and programme systems integrating with an OpenG2P Registry; distinct from the staff-portal API.
- **`correlation_id`** — handle returned on ingest acceptance that tracks a batch through the async pipeline.
- **`ingest_id`** — per-item identifier within a batch, distinct from the shared `correlation_id`.
- **`incoming_raw_data` / `incoming_raw_data_payload`** — PostgreSQL tables where raw ingest rows are persisted before pipeline processing begins.
- **`incoming_classified_data`** — table written after classification; the bypass param combination writes directly here with `transformation_status = PENDING`.
- **`data_model`** — a mnemonic selecting the ingest configuration that governs JSONPath key paths, semantic patterns, and Jinja response templates.
- **`key_path_for_sender` / `key_path_for_signature` / `key_path_for_list_elements`** — JSONPath columns in `incoming_model_key_paths` that control payload parsing per data model.
- **`register_mnemonic`** — the deployer-assigned identifier in `g2p_register_definitions` used to resolve registers in DCI search (the value of `search_criteria.reg_type`).
- **`reg_record_type`** — e.g. `spdci-extensions-dci:Farmer`; shapes outbound JSON-LD in DCI results but does **not** select the register.
- **`consent_jws`** — compact JWS carried in `search_criteria.authorize.consent_jws`; forwarded to Consent Manager for validation when consent enforcement is enabled.
- **`PARTNER_<SENDER_ID>`** — the partner reference convention used to look up a caller's public key in Partner Management; used consistently across Partner API, g2p-bridge, and `openg2p-fastapi-partner-auth`.
- **`crypto_backend`** — setting selecting the key source for DCI signature verification: `partner-mgmt` (default), `keymanager` (legacy Mosip), or `local` (tests).
- **Celery Beat producer** — the polling process that scans PostgreSQL status columns and dispatches ingest pipeline workers; the ingest handler itself does not call `celery_app.send_task`.
- **`AuditMiddleware`** — ASGI middleware that emits CloudEvents to Audit Manager; excluded for health-probe paths.
- **`audit_actor` / `audit_outcome`** — `request.state` attributes controllers must set to provide identity and outcome to the audit middleware.

## Cross-references

- OpenG2P Registry (national-social-registry) — the platform this API is part of; now developed at github.com/OpenG2P/national-social-registry
- Partner Management — the service that stores and serves partner public keys used by DCI signature verification
- Consent Manager — receives forwarded `consent_jws` for validation when consent enforcement is enabled; see "Consent-Aware data sharing" feature doc and "Registry integration (the PEP side)" design doc
- Keymanager — legacy Mosip key service; used by ingestion signature scheme (currently inactive) and optionally by DCI via `crypto_backend=keymanager`
- Audit Manager — receives CloudEvents from AuditMiddleware for auditing partner-api calls
- OpenG2P Ingestion and outgestion pipeline — the downstream async pipeline that processes raw rows after ingest acceptance
- `openg2p-registry-core` — provides `G2PIngestService`, register search, and template rendering
- `openg2p-registry-partner-api` — the service repo providing controllers, DCI helpers, and audit middleware
- Domain extension packages (e.g. `openg2p-registry-nsr-extension`) — loaded at deploy time; provide register models, ingestion metadata SQL, and outbound Jinja templates
- DCI (Digital Convergence Initiative) — the external standard that `sync/search` conforms to (envelope shape, `reg_type`, JSON-LD `reg_records`)
- MinIO — object store holding Jinja response templates for both ingest acknowledgements and DCI outgoing records

## Notes for synthesis

- The ingest signature verification being commented out is a significant security gap explicitly called out by the source; entity/concept pages covering security or authentication should note that ingest is effectively unauthenticated until re-enabled.
- The source notes that `SIGNATURE_VALIDATION_ENABLED` and consent enforcement both ship **off** in Helm values — operators deploying in production may be unaware these are not active by default.
- The `audit_outcome` issue (business errors wrapped in HTTP 200 not being recorded as failures without controller-side cooperation) is a subtle ops monitoring gap worth surfacing in any audit or observability concept page.
- The source explicitly says the source code now lives at github.com/OpenG2P/national-social-registry (GitLab migration notice); any entity page for this repo should reflect the current home.
- The distinction between DCI search (Partner Management key source, signature enforced when enabled) and ingest (Keymanager key source, currently unenforced) means two different auth patterns coexist in one service — worth capturing in a concept page for authentication patterns.
- Pagination defaults (page 1, size 10) and the restriction that only the first sort item applies are implementation details not visible from the API schema; worth noting in a flow or entity page.
