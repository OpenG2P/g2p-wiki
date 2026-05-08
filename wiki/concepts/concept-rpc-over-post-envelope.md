---
title: RPC-over-POST Envelope Pattern (G2PRequest / G2PResponse)
type: concept
slug: concept-rpc-over-post-envelope
sources:
  - raw/repos/openg2p-registry-gen2-apis/README.md
  - raw/repos/openg2p-registry-gen2-apis/docs/openapi/openapi-staff-portal.json
  - raw/repos/openg2p-registry-gen2-apis/docs/openapi/openapi-partner.json
related:
  - entity-openg2p-registry-gen2-apis
  - concept-openg2p-stack
  - concept-openg2p-platform
tags:
  - api-design
  - rpc
  - envelope
  - g2prequest
  - g2presponse
  - fastapi
  - interoperability
created: 2026-05-08T00:00:00.000Z
updated: 2026-05-08T00:00:00.000Z
confidence: high
source_urls:
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-apis/blob/cab0a3af4061d5223bb42795706ccad7856b095b/README.md
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-apis/blob/cab0a3af4061d5223bb42795706ccad7856b095b/docs/openapi/openapi-staff-portal.json
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-apis/blob/cab0a3af4061d5223bb42795706ccad7856b095b/docs/openapi/openapi-partner.json
---
## Definition

OpenG2P Gen2 APIs use a uniform RPC-over-POST envelope convention rather than REST. Every operation on the Staff Portal API is a POST request, regardless of whether it reads or mutates state. Request bodies follow a `G2PRequest` envelope schema containing a structured header (with `request_id`, sender context, and message metadata) and a payload. Responses follow a `G2PResponse` envelope carrying `G2PResponseHeader` (with `response_status`, `error_code`, and `message_id`) on every response — including nominal 200s. This makes client-side error detection uniform: clients always inspect the envelope status, never infer success from HTTP status code alone.

## Where it appears

- [[entity-openg2p-registry-gen2-apis]] — defines and uses the envelope across all ~50+ Staff Portal API endpoints; documents the rationale
- [[entity-openg2p-registry-gen2-standards]] — Jinja2 template library that formats payloads for standards compliance (G2P Connect, DCI) at serialisation boundaries
- [[source-gitbook-interoperability]] — documents the external standards (G2P Connect, DCI) that define specific envelope schemas OpenG2P must conform to

## Variants and decisions

- **Why RPC-over-POST**: Trading REST ergonomics for a uniform envelope schema that carries `request_id`, `response_status`, and error codes on every response, including nominal ones. This matters for audit traceability (every request is identified) and for client-side error handling (one code path, not HTTP-status branches).
- **DCI envelope on Partner API**: The Partner API's `/dci/registry/sync/search` endpoint uses a distinct `DciSearchRequestEnvelope` / `DciSearchResponseEnvelope` schema defined by the DCI (Digital Convergence Initiative) protocol — not the internal G2P envelope. This is a standards-conformance boundary, not a design inconsistency.
- **`data_model` query parameter as dispatch key**: `POST /partner/ingest_data` accepts any partner payload and dispatches to the correct ingestion pipeline using a `?data_model=` query parameter. This avoids proliferating partner-specific endpoints while keeping the routing logic configurable through the ingestion pipeline rather than URL structure.
- **No GET endpoints on Staff Portal**: The entire staff portal API is RPC-shaped. REST-style GET endpoints would need to carry the same envelope headers in the query string, which is awkward; POST centralises header handling cleanly.

## Related concepts

- [[concept-openg2p-stack]]
- [[concept-openg2p-platform]]
- [[entity-openg2p-registry-gen2-apis]]
