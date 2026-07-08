---
title: Partner APIs — Registry Design
type: source
slug: source-gitbook-products-registry-registry-design-partner-apis
sources:
  - gitbook/products/registry/registry/design/partner-apis.md
related:
  - entity-openg2p-deployment
tags:
  - registry
  - partner-api
  - dci
  - ingestion
  - authentication
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 7a4437e76f5881c7d74704d075161c1756f4af68ddfd97e2c031d421e6eb6d0b
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/design/partner-apis
---
## Origin

GitBook documentation page at `gitbook/products/registry/registry/design/partner-apis.md`, describing the design of the Partner API surface for external system integration with an OpenG2P Registry deployment.

## Summary

The Partner API is a deliberately thin boundary service between external data providers/programme systems and the OpenG2P Registry. It exposes exactly two functional endpoints: `POST /partner/ingest_data` (async pipeline entry) and `POST /dci/registry/sync/search` (synchronous DCI-compliant register search). Unlike the Staff Portal API, it uses Keymanager-backed JWT signature verification rather than Keycloak sessions, and returns business errors inside protocol envelopes at HTTP 200 rather than using HTTP error codes. Ingest acceptance creates raw database rows and returns a `correlation_id`; actual register mutations happen later via Celery Beat polling workers. DCI search is synchronous, read-only, and responds with signed envelopes containing Jinja-rendered JSON-LD `reg_records`.

## Key claims

- The Partner API has exactly three endpoints: `POST /partner/ingest_data`, `POST /dci/registry/sync/search`, and `GET /ping` (liveness probe).
- `POST /partner/ingest_data` does not write register rows; it persists `incoming_raw_data` + `incoming_raw_data_payload` and returns a `correlation_id`. Register rows are written only after the full classification → transformation → ingestion → approval pipeline completes.
- The ingest handler does not call `celery_app.send_task` directly; Celery Beat producers poll PostgreSQL status columns and dispatch workers. If Beat producers and workers are not running, payloads stay at `PENDING` indefinitely.
- Pipeline stages are polled by status: classification (`incoming_raw_data.classification_status = PENDING`), transformation (`incoming_classified_data.transformation_status = PENDING`), ingestion (`incoming_classified_data.ingestion_status = PENDING`).
- ADD paths create intake form submissions; UPDATE paths create change requests — both requiring approval before register rows are mutated.
- Bypassing classification is possible when both `register_id` and `intake_form_id` query params are supplied; this writes `incoming_classified_data` directly with `transformation_status = PENDING`.
- DCI search resolves register by `reg_type` = deployer `register_mnemonic` (e.g. `Farmer`, `Household`), not a DCI URI, unless configured that way.
- DCI search supports two query types: `idtype-value` (delegates to deep search) and `expression` (Mongo-style filters translated to SQLAlchemy, restricted to `Settings.dci_expression_allowed_fields`).
- Consent and authorize blocks in DCI requests are accepted but do not gate search today.
- `AuditMiddleware` emits CloudEvents to Audit Manager fire-and-forget; it requires `request.state.audit_actor` set by controllers because there is no JWT middleware to supply identity.
- Business errors for both endpoints appear inside the protocol envelope body; HTTP 200 is returned for business failures. HTTP 422 only occurs when Pydantic rejects the request shape before the controller runs.
- Ingest response wire format and DCI `reg_records` are rendered from MinIO-stored Jinja templates, allowing legacy acknowledgement shapes without changing internal schemas.
- Signature verification is disabled in source (development) until Keymanager is available; deployers must re-enable before production.

## Terminology introduced

- **Partner API** — the external-facing API boundary of an OpenG2P Registry; distinct from the Staff Portal API, uses signature-based auth, exposes only ingest and DCI search.
- **correlation_id** — identifier returned on successful ingest acceptance, grouping all items in one call; used to track pipeline progress.
- **ingest_id** — per-item identifier within a single ingest call.
- **incoming_raw_data / incoming_raw_data_payload** — database tables where accepted ingest payloads are initially persisted before pipeline processing.
- **incoming_classified_data** — downstream table written after classification; carries `transformation_status`.
- **data_model** — mnemonic identifying the target data model for an ingest payload; drives JSONPath key-path resolution, partner lookup, and response template selection.
- **incoming_model_key_paths** — per-data-model JSONPath configuration that locates sender identity, signature, signed payload, message id, and list elements in the partner body.
- **register_mnemonic** — deployer-assigned short name for a register (e.g. `Farmer`, `Household`), used as `reg_type` in DCI search.
- **DciSearchRequestEnvelope / DciSearchResponseEnvelope** — signed envelope wrappers for DCI sync search; contain `signature`, `header`, and `message` parts.
- **reg_records** — outbound JSON-LD rendered per register hit in a DCI search response.
- **expression query** — Mongo-style filter syntax in DCI search, translated to SQLAlchemy; field set restricted by `Settings.dci_expression_allowed_fields`.
- **idtype-value query** — DCI search query type using `id_type` and `id_value` fields; delegates to deep search vectors.
- **G2PIngestControllerService / G2PIngestService** — core services that persist raw data and return `correlation_id`.
- **G2PDciService / DciQueryHelper / DciKeymanagerHelper** — DCI search service layer components.
- **AuditMiddleware** — middleware that emits CloudEvents to Audit Manager; requires controller-supplied `request.state.audit_actor`.
- **RequestResponseHelper** — helper that parses HTTP body, builds G2P responses, and renders MinIO Jinja templates.
- **keymanager_reference_id** — per-partner column on `incoming_partners` used to select the verification key for ingest signature checks.

## Cross-references

- OpenG2P Registry (core module: `openg2p-registry-core`)
- Partner API service (`openg2p-registry-partner-api`)
- Ingestion and outgestion pipeline (downstream from Partner API ingest endpoint)
- OpenG2P Audit Manager (receives CloudEvents from AuditMiddleware)
- Keymanager (JWT signing and verification for both ingest signatures and DCI envelopes)
- Staff Portal API (contrasted: Keycloak JWT, full CRUD, internal callers)
- DCI (Data and Credential Interoperability) standard / network
- MinIO (object storage for Jinja response templates and DCI outgoing templates)
- Celery Beat (polling producer that dispatches pipeline workers after ingest acceptance)
- Domain extension package (`openg2p_registry_extensions`, loaded at runtime into API image)
- National Social Registry (`openg2p-registry-nsr-extension`, referenced for sample metadata)

## Notes for synthesis

- The statement that signature verification "is disabled in source until Keymanager is available" is a significant production security note; entity pages covering the Partner API should surface this explicitly.
- Consent/authorize blocks being accepted but non-functional is a known gap acknowledged by the source ("add policy in gateway or extension if required").
- The entity page for the Partner API should note the HTTP 200 + envelope-error pattern as an ops/monitoring footgun — naive HTTP alerting will miss business failures.
- `G2PDciController` currently catches at the batch level, not per-item; a failed parse in one item can reject the whole batch. Source flags "unless per-item handling is added later" — this is an open design gap.
- DCI `rcvd` and `pdng` statuses are defined in the protocol but not emitted on this endpoint today — worth tracking as a research-queue item for future DCI compliance work.
- The source references Ingestion and outgestion and Platform and extension model as sister pages; those should be cross-linked from any entity page synthesised from this source.
