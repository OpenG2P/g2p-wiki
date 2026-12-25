---
title: Agent Portal API — Registry Developer Zone
type: source
slug: >-
  source-gitbook-products-registry-registry-developer-zone-api-documentation-agent-portal-api
sources:
  - >-
    gitbook/products/registry/registry/developer-zone/api-documentation/agent-portal-api.md
related: []
tags:
  - registry
  - agent-portal
  - api
  - openapi
  - vc-issuance
  - intake-form
  - change-requests
created: 2026-12-25T00:00:00.000Z
updated: 2026-12-25T00:00:00.000Z
confidence: high
source_hash: 274b84f74a8a613923a0573528cefa82a35afaf35bcd3c96299393fb6fd92f90
source_urls:
  - >-
    https://docs.openg2p.org/products/registry/registry/developer-zone/api-documentation/agent-portal-api
---
## Origin

GitBook page at `products/registry/registry/developer-zone/api-documentation/agent-portal-api.md` in the OpenG2P documentation repository. The underlying OpenAPI spec is published at `https://raw.githubusercontent.com/OpenG2P/registry-platform/1.3/apis/docs/openapi/openapi-agent-portal.json`.

## Summary

This page documents the Agent Portal API — the backend surface consumed by the Agent Portal UI of the OpenG2P Registry platform (version 1.3). The API spans approximately 55 POST endpoints plus one GET `/ping` health check, grouped across eleven controller namespaces. It covers reading register metadata and schemas, browsing versioned register data, submitting and searching change requests, managing intake form submissions through their lifecycle, and issuing and verifying verifiable credentials. All operation definitions delegate to the OpenAPI JSON spec rather than repeating request/response schemas inline.

## Key claims

- The Agent Portal API is purpose-built for the Agent Portal UI; it supports searching registers, submitting change requests and intake forms, and issuing/verifying credentials.
- All substantive endpoints use POST; only the health-check `/ping` uses GET.
- The OpenAPI spec is versioned at registry-platform tag `1.3` and hosted on GitHub: `openapi-agent-portal.json`.
- Eleven controller groups are present: `register-metadata`, `register-tab-metadata`, `register-section-metadata`, `register-data`, `change-requests`, `change-requests-core-data`, `intake-form-metadata`, `intake-form-data`, `vc-issuance`, `vc-verification`, and a top-level `ping`.
- The `register-data` group exposes record history, versioning by date, section-level data retrieval, summary data, and search — indicating the registry supports temporal/versioned records.
- The `intake-form-data` group includes lifecycle operations: `save_intake_form_submission`, `finalize_intake_form_submission`, `delete_intake_form_submission`, `validate_intake_form_submission`, and two deduplication-check endpoints (against register records and against other in-flight intake submissions).
- The `vc-issuance` group follows a multi-step flow: `get_vc_types` → `lookup_beneficiary` → `start_authentication` → `get_authentication_status` → `create_wallet_offer` → `issue_vc`, suggesting an async authentication step before credential issuance.
- A `search_in_register_and_inflight_intake` endpoint exists, implying agents can search across both committed register records and pending (in-flight) intake submissions simultaneously.
- The `change-requests-core-data` group has a single endpoint `create_change_request_for_core_data`, distinct from the general `change-requests` group, suggesting core identity data has a separate change-request pathway.

## Terminology introduced

- **Agent Portal** — the UI (and its backing API) used by field agents to interact with registry data, as distinct from a staff portal or self-service portal.
- **Register** — a named, structured dataset within the registry; the API treats registers as first-class objects with metadata, schema, tabs, and sections.
- **Intake form** — a structured form used to capture new registrations; submissions pass through save → finalize/validate states before entering the register.
- **In-flight intake** — an intake form submission that has been saved but not yet finalised; searchable alongside committed register records.
- **Change request** — a structured request to modify existing register data; the API distinguishes between changes to general section data and changes to core data.
- **Core data** — a distinct category of register data (likely identity-critical fields) that requires a separate change-request endpoint.
- **VC issuance** — verifiable credential issuance workflow; the API supports wallet-offer-based delivery and direct issuance.
- **Wallet offer** — a credential issuance offer compatible with a digital wallet, created before the actual `issue_vc` call.
- **Tab / Section** — hierarchical UI structural units within a register or intake form used to partition fields.

## Cross-references

- Registry Platform (OpenG2P registry-platform repository, version 1.3)
- Agent Portal UI
- Staff Portal API (implied sibling API surface)
- Verifiable Credentials / VC issuance subsystem
- Deduplication subsystem (referenced via deduplication endpoints in intake-form-data)
- Change Request workflow

## Notes for synthesis

- The page contains no inline request/response schema detail — all semantics must be read from the linked OpenAPI JSON spec. Any entity page for the Agent Portal or Registry Platform should point at `openapi-agent-portal.json` rather than duplicating endpoint details.
- The two-track change-request design (general vs. core-data) is architecturally significant and worth capturing in an entity or concept page — the source does not explain the rationale.
- The VC issuance multi-step flow (authentication → wallet offer → issue) implies async state; this is not explained in the page and warrants a flow page once the spec is inspected.
- The deduplication endpoints check both against the register and against other in-flight submissions, suggesting the system prevents duplicate enrolments before data is committed — a noteworthy business rule.
- No authentication or authorisation information is present in this source; the auth pattern for the Agent Portal API is unknown from this page alone.
