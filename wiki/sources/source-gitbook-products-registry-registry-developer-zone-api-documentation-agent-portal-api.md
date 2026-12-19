---
title: Agent Portal API
type: source
slug: >-
  source-gitbook-products-registry-registry-developer-zone-api-documentation-agent-portal-api
sources:
  - >-
    gitbook/products/registry/registry/developer-zone/api-documentation/agent-portal-api.md
related: []
tags:
  - registry
  - api
  - agent-portal
  - openapi
  - vc-issuance
  - intake-forms
  - change-requests
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 886868507d5b1ee7be37f1f42da6ed234810a11e7d39521eb7aac1e2a1dac3e9
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/developer-zone/api-documentation/agent-portal-api
---
## Origin

GitBook page at `gitbook/products/registry/registry/developer-zone/api-documentation/agent-portal-api.md`, referencing the OpenAPI spec hosted at `https://raw.githubusercontent.com/OpenG2P/registry-platform/develop/apis/docs/openapi/openapi-agent-portal.json`.

## Summary

This source documents the Agent Portal API — the backend API surface consumed by the Agent Portal UI for the OpenG2P Registry. The API is entirely POST-based (with one GET `/ping` health check) and groups operations into seven functional domains: register metadata retrieval, tab and section metadata, register data querying, change request submission, intake form metadata, intake form data operations, and verifiable credential (VC) issuance and verification. The source is a GitBook page that embeds individual OpenAPI operation blocks by reference — the canonical specification lives in the `openapi-agent-portal.json` file in the `registry-platform` repository. All meaningful endpoint detail is deferred to that spec.

## Key claims

- The Agent Portal API serves the Agent Portal UI for searching registers, submitting change requests and intake forms, and issuing/verifying credentials.
- The entire API is RPC-shaped (all POST), with one exception: `GET /ping` for health checks.
- Endpoints group into seven controller domains: `register-metadata`, `register-tab-metadata`, `register-section-metadata`, `register-data`, `change-requests`, `intake-form-metadata`, `intake-form-data`, `vc-issuance`, and `vc-verification`.
- Register data operations include versioned record history (get_number_of_versions, get_record_history, get_version_dates, get_versions_for_a_date, get_version_section_data) — indicating the registry supports temporal/audit views of records.
- Intake form data operations include deduplication checks (`get_deduplication_intake_form_register_results`, `get_deduplication_intake_form_intake_form_results`) and searching across both in-flight intake and committed register records simultaneously.
- VC issuance follows a multi-step flow: lookup beneficiary → start authentication → poll authentication status → create wallet offer or issue VC directly.
- The canonical OpenAPI spec is `openapi-agent-portal.json` in the `registry-platform` repo on the `develop` branch.

## Terminology introduced

- **Agent Portal** — the UI through which field agents interact with the registry (search, enroll via intake forms, submit change requests, issue credentials).
- **Register** — a named data store within the registry platform; registers have metadata (schema, fields, tabs, sections) and data (versioned records).
- **Intake form** — a structured form used by agents to submit new registrations; has its own metadata (tabs, sections) and data lifecycle (save → validate → finalize → deduplicate).
- **Change request** — a structured submission to modify existing registry data, routed through an approval workflow.
- **VC issuance** — issuance of a verifiable credential to a beneficiary, requiring beneficiary lookup, authentication, and wallet offer or direct issue steps.
- **In-flight intake** — an intake form submission that has been saved but not yet finalized; searchable separately from committed register records.

## Cross-references

- Registry Platform (`registry-platform` GitHub repository) — hosts the OpenAPI spec this page embeds.
- Agent Portal UI — the frontend consumer of this API.
- Registry (OpenG2P Registry module) — the backend service implementing these endpoints.
- Verifiable Credentials / VC Issuance — referenced via the `vc-issuance` and `vc-verification` endpoint groups.

## Notes for synthesis

- This GitBook page contains no prose explanation of the API — it is entirely composed of embedded OpenAPI operation blocks. The source content's informational value is the endpoint groupings and the pointer to the canonical spec; synthesis of an entity page for the Agent Portal API or Registry should reference `openapi-agent-portal.json` as the authoritative source for endpoint details.
- The deduplication endpoints suggest the registry platform has built-in deduplication logic for intake form submissions (checking against both existing register records and other in-flight submissions), which is a non-obvious architectural detail worth surfacing in an entity page.
- The versioned record history endpoints (seven distinct operations) suggest temporal data is a first-class concern in the registry data model.
- The VC issuance multi-step flow (lookup → authenticate → offer/issue) implies an external identity verification step before credential issuance — the authentication mechanism is not specified in this source.
