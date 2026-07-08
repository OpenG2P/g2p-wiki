---
title: Staff Portal APIs for Odoo (PBMS)
type: source
slug: source-gitbook-pbms-developer-zone-api-reference-staff-portal-apis-for-odoo
sources:
  - gitbook/pbms/developer-zone/api-reference/staff-portal-apis-for-odoo.md
related:
  - entity-pbms
tags:
  - pbms
  - staff-portal
  - api
  - fastapi
  - odoo
  - disbursement
  - beneficiary
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 45c51df9ebb9f7d6891db83cbefc0af71bdd594e7aeb006b2ceb82f57bd36154
source_urls:
  - >-
    https://docs.openg2p.org/latest/pbms/developer-zone/api-reference/staff-portal-apis-for-odoo
---
## Origin

GitBook page at `gitbook/pbms/developer-zone/api-reference/staff-portal-apis-for-odoo.md`, documenting the FastAPI service that backs the PBMS staff portal rendered in the Odoo UI.

## Summary

The Staff Portal API (`openg2p/openg2p-pbms-staff-portal-api`) is a FastAPI/Gunicorn service running on port 8000 that serves read-side data to the Odoo staff portal. It exposes four POST endpoints covering eligibility summary, disbursement envelopes, disbursement batches, and beneficiary search against a pluggable target registry. On startup, the container auto-migrates its own database models before launching. Authentication is not enforced at the endpoint level; it is delegated to the cluster gateway or Keycloak strategy configured upstream. All requests and responses use the shared G2P envelope schema common across PBMS.

## Key claims

- The service image is `openg2p/openg2p-pbms-staff-portal-api`, Python module `openg2p_pbms_staff_portal_api`, in-cluster service name `<release-name>-staff-portal-api` on port 8000.
- On container start, the app runs `python3 -m openg2p_pbms_staff_portal_api.main migrate` before launching Gunicorn with UvicornWorker.
- The service uses two databases: `bg_taskdb` (background tasks) and `socialregistrydb` (social registry), plus pluggable registry adapters selected per request via the `target_registry` field.
- Endpoints do not attach `AuthFactory` directly; authentication is expected to be enforced at the gateway boundary using the `openg2p-fastapi-auth` staff Keycloak strategy.
- All four endpoints accept `POST` requests wrapped in the shared G2P envelope (`openg2p_fastapi_common.schemas`) with `request_header` and `request_body` fields.
- Successful responses carry `response_header.response_status = "SUCCESS"`; handled errors return HTTP 200 with `response_status = "ERROR"` and a populated `response_error_code`.
- The four endpoints are: `POST /summary`, `POST /disbursement_envelope`, `POST /disbursement_batch`, `POST /search_beneficiaries`.
- `POST /search_beneficiaries` supports pagination and text search via `pagination_request` (`current_page`, `page_size`, `search_text`) and routes to the registry adapter identified by `target_registry`.
- The interactive Swagger UI at `/docs` and OpenAPI JSON at `/openapi.json` served by the running app are the authoritative specification.

## Terminology introduced

- **Staff Portal API** — the FastAPI service (`openg2p-pbms-staff-portal-api`) backing the PBMS staff experience in Odoo; distinct from any Odoo module itself.
- **G2P envelope** — the shared request/response wrapper (`request_header` + `request_body`) used across PBMS services, drawn from `openg2p_fastapi_common.schemas`.
- **`bg_taskdb`** — the background-task database used by the staff portal service.
- **`target_registry`** — a per-request field that selects which pluggable registry adapter to use (e.g., `social_registry`).
- **`BGTaskException`** — an internal exception type whose handled cases are surfaced as HTTP 200 with `response_status = "ERROR"` rather than a non-2xx status code.
- **Disbursement envelope** — a grouping construct above disbursement batches, surfaced in the staff disbursement envelope view in Odoo.
- **Disbursement batch** — a batch of disbursement records within an envelope, surfaced in the staff disbursement batch view.

## Cross-references

- PBMS (Programme and Beneficiary Management System) — the broader platform this staff portal serves.
- Odoo — the UI host that consumes these endpoints; the staff portal is rendered inside Odoo.
- Social Registry — the default target registry referenced in examples; queried via pluggable registry adapters.
- Keycloak — the IdP used for the optional staff authentication strategy (`user_type: "staff"`).
- `openg2p-fastapi-auth` — the authentication framework providing the staff Keycloak strategy.
- `openg2p_fastapi_common` — the shared schema library providing the G2P envelope structure.

## Notes for synthesis

- Authentication design is intentionally thin at the service layer and delegated to the gateway; this is a deliberate trust-boundary decision worth capturing in any entity page for the staff portal.
- The pattern of returning HTTP 200 for handled errors (with `response_status = "ERROR"`) is a PBMS-wide convention, not specific to this service; synthesis of a PBMS API conventions concept page should note this.
- The source names `/docs` and `/openapi.json` as authoritative — entity pages should point there rather than enumerate paths from this document.
- The `target_registry` pluggability pattern (selecting a registry adapter per request) is architecturally significant and worth capturing in any entity or concept page covering registry integration.
