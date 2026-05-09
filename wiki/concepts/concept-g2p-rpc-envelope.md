---
title: G2P RPC Envelope Pattern
type: concept
slug: concept-g2p-rpc-envelope
sources:
  - raw/repos/openg2p-registry-gen2-apis/README.md
  - >-
    raw/repos/openg2p-registry-gen2-apis/openg2p-registry-staff-portal-api/src/openg2p_registry_staff_portal_api/controllers/__init__.py
  - >-
    raw/repos/openg2p-registry-gen2-apis/openg2p-registry-partner-api/src/openg2p_registry_partner_api/ingestion/controllers/g2p_ingest_controller.py
  - >-
    raw/repos/openg2p-registry-gen2-apis/openg2p-registry-bene-portal-api/src/openg2p_registry_bene_portal_api/controllers/register_controller.py
related:
  - entity-openg2p-registry-gen2-apis
  - concept-registry-gen2-architecture
  - concept-openg2p-stack
  - concept-openg2p-interoperability
tags:
  - api
  - rpc
  - envelope
  - g2prequest
  - g2presponse
  - pattern
  - fastapi
created: 2026-05-09T00:00:00.000Z
updated: 2026-05-09T00:00:00.000Z
confidence: high
source_urls:
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-apis/blob/cab0a3af4061d5223bb42795706ccad7856b095b/README.md
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-apis/blob/cab0a3af4061d5223bb42795706ccad7856b095b/openg2p-registry-staff-portal-api/src/openg2p_registry_staff_portal_api/controllers/__init__.py
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-apis/blob/cab0a3af4061d5223bb42795706ccad7856b095b/openg2p-registry-partner-api/src/openg2p_registry_partner_api/ingestion/controllers/g2p_ingest_controller.py
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-apis/blob/cab0a3af4061d5223bb42795706ccad7856b095b/openg2p-registry-bene-portal-api/src/openg2p_registry_bene_portal_api/controllers/register_controller.py
---
## Definition

OpenG2P Gen2 APIs use a uniform **RPC-over-POST** pattern rather than REST conventions. Every operation — whether it reads or mutates state — is expressed as `POST /resource/verb` (e.g. `POST /data-model/get_data_model`, `POST /intake-form-data/approve_intake_form_submission`). All requests carry a `G2PRequest` envelope and all responses carry a `G2PResponse` envelope with structured `G2PResponseHeader` metadata — `request_id`, `response_status`, and typed error codes — on every response including nominal ones. The envelope types and `BaseController` base class are provided by the `openg2p_fastapi_common` shared library consumed by all Gen2 services. This pattern makes client-side error handling uniform across all 50+ staff portal operations regardless of whether the operation reads or writes.

## Where it appears

- [[entity-openg2p-registry-gen2-apis]] — all staff portal endpoints, partner ingest endpoint, and beneficiary portal endpoints follow this pattern
- `openg2p_fastapi_common` library — provides `BaseController`, `G2PRequest`, `G2PResponse`, `G2PResponseHeader`, `G2PResponseStatus`
- [[entity-openg2p-registry-gen2-staff-portal-ui]] — the staff portal frontend is the primary consumer of the staff portal API's envelope-wrapped responses

## Variants and decisions

**Why RPC-over-POST instead of REST?** A REST design would use different HTTP methods (GET, POST, PATCH, DELETE) and status codes per operation type; the `G2PRequest`/`G2PResponse` envelope with `request_id` and structured error codes would have to be bolted on per-endpoint. The RPC pattern gives clients one error-handling path for all operations. The trade-off is that the API is not REST-discoverable and cannot leverage HTTP caching for read operations ([[entity-openg2p-registry-gen2-apis]]).

**The Partner API diverges intentionally**: The DCI sync-search endpoint (`POST /dci/registry/sync/search`) uses `DciSearchRequestEnvelope` / `DciSearchResponseEnvelope` — the DCI protocol schema — not the internal G2P envelope. The partner ingest endpoint dispatches on `?data_model=` rather than using envelope routing. Partner-facing APIs must conform to external standards; the G2P envelope is an internal OpenG2P convention.

**Authentication diverges per audience**:
- Staff endpoints: `iam_core` `@require_permissions` decorator with `<resource>:<action>` strings; enforced on every handler
- Partner API: gateway-level authentication (API key or OAuth); `@require_permissions` not used in controller code
- Beneficiary portal: `openg2p_fastapi_auth` `AuthFactory` — a different token validation mechanism from the staff-side `iam_core`

**State transitions surface through endpoint names**: The lifecycle of intake form submissions (`save → finalize → approve/reject`) and change requests (`create → approve/reject`) is encoded in the endpoint naming convention, not in HTTP methods or status codes. The same `changeRequest:approve` permission string gates both the approve and reject endpoints — the operation is distinguished by endpoint path, not permission.

## Related concepts

- [[concept-registry-gen2-architecture]]
- [[concept-openg2p-interoperability]]
- [[concept-openg2p-iam]]
- [[concept-openg2p-stack]]
