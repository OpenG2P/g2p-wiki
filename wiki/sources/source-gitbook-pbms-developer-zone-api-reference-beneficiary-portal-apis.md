---
title: Beneficiary Portal APIs (PBMS)
type: source
slug: source-gitbook-pbms-developer-zone-api-reference-beneficiary-portal-apis
sources:
  - gitbook/pbms/developer-zone/api-reference/beneficiary-portal-apis.md
related:
  - entity-pbms
tags:
  - pbms
  - beneficiary-portal
  - api
  - fastapi
  - openid-connect
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 6d49d3a3c0d7c80c21ec3b953a8ab3c990bb1802d9a2001bd862f782da34c2ee
source_urls:
  - >-
    https://docs.openg2p.org/latest/pbms/developer-zone/api-reference/beneficiary-portal-apis
---
## Origin

GitBook page at `gitbook/pbms/developer-zone/api-reference/beneficiary-portal-apis.md`, part of the PBMS developer zone API reference.

## Summary

The Beneficiary Portal API is a FastAPI microservice (`openg2p/openg2p-pbms-bene-portal-api`) that powers the PBMS self-service portal for beneficiaries. It exposes three POST endpoints under the `/benefit_program` prefix, all requiring a valid OIDC/JWT token with `user_type: "beneficiary"`. The service connects to two databases: `pbmsdb` for program and benefit-code definitions, and `bg_taskdb` for beneficiary-list membership. All requests and responses use a shared G2P envelope schema, and handled errors return HTTP 200 with an error code rather than a 4xx/5xx status. The container auto-migrates the database on startup before launching Gunicorn with Uvicorn workers on port 8000.

## Key claims

- Base image is `openg2p/openg2p-pbms-bene-portal-api`; in-cluster service name is `<release-name>-bene-portal-api` on port 8000.
- Database startup migration runs via `python3 -m openg2p_pbms_bene_portal_api.main migrate` before the server starts.
- Authentication is handled by `AuthFactory` from `openg2p-fastapi-auth`; tokens may be passed as `Authorization: Bearer` header or `X-Access-Token` cookie; `user_type: "beneficiary"` is required in the token.
- All three endpoints use `POST`; there are no GET endpoints.
- `POST /benefit_program/get_my_programs` — returns only programs the calling beneficiary is enrolled in, checking the latest approved beneficiary list.
- `POST /benefit_program/get_all_programs` — returns all programs with per-beneficiary `am_i_enrolled` and `enrolment_date` annotations; default page size is 30.
- `POST /benefit_program/get_program` — returns detail for a single program by `program_id`; `program_id` is required in the request payload.
- Handled exceptions (`PBMSException`) return HTTP 200 with `response_status: "ERROR"` and error codes such as `AUTH001`, `PROGRAM_NOT_FOUND`, `INVALID_REQUEST`.
- The `benefit_program` object includes `benefit_codes` — each with `benefit_code_mnemonic`, `benefit_type`, `benefit_code_max_quantity`, and `measurement_unit`.
- The authoritative OpenAPI spec is served live at `/openapi.json` by the running service.

## Terminology introduced

- **Beneficiary Portal API** — the FastAPI service backing the PBMS beneficiary self-service portal.
- **`AuthFactory`** — authentication dependency from `openg2p-fastapi-auth` that verifies OIDC/JWT tokens.
- **`user_type: "beneficiary"`** — token claim required by the eSignet strategy to authenticate portal users.
- **`benefit_program`** — the core response object carrying program metadata, enrolment status, and benefit codes.
- **`benefit_codes`** — sub-objects within a `benefit_program` describing individual entitlements (type, quantity, unit).
- **`am_i_enrolled`** — per-beneficiary boolean flag present on every program in the `get_all_programs` response.
- **G2P envelope** — shared request/response wrapper schema from `openg2p_fastapi_common.schemas` used across all endpoints.
- **`pbmsdb`** — PBMS main database, holding program and benefit-code definitions.
- **`bg_taskdb`** — background-task database used to store beneficiary-list membership records.
- **`PBMSException`** — handled error type that results in HTTP 200 with error fields rather than an HTTP error status.

## Cross-references

- PBMS (Programme and Beneficiary Management System) — the parent system this API belongs to.
- OpenG2P FastAPI Auth (`openg2p-fastapi-auth`) — provides the `AuthFactory` authentication dependency.
- OpenG2P FastAPI Common (`openg2p_fastapi_common`) — provides the shared G2P request/response envelope schemas.
- eSignet — OIDC identity provider strategy used to validate beneficiary tokens.
- Beneficiary lists — managed elsewhere in PBMS; this API reads the latest approved list to determine enrolment.

## Notes for synthesis

- The source explicitly defers to the live `/openapi.json` as the authoritative spec; any entity page should point there rather than enumerate paths.
- Error handling convention (HTTP 200 for application-level errors) is non-obvious and worth capturing in entity-level documentation.
- The split between `pbmsdb` and `bg_taskdb` hints at an architectural separation between program definitions and beneficiary-list processing — worth capturing in an entity page if confirmed by other sources.
- No information is provided about rate limiting, versioning strategy, or multi-tenant isolation.
