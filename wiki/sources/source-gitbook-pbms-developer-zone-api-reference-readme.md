---
title: PBMS API Reference — Overview
type: source
slug: source-gitbook-pbms-developer-zone-api-reference-readme
sources:
  - gitbook/pbms/developer-zone/api-reference/README.md
related:
  - entity-pbms
tags:
  - pbms
  - api
  - fastapi
  - beneficiary-portal
  - staff-portal
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 5af23295b7e7cdb6cf00a362bed03423fe7c536094b244a3ff523a66c79c05c6
source_urls:
  - https://docs.openg2p.org/products/pbms/developer-zone/api-reference
---
## Origin

GitBook page at `gitbook/pbms/developer-zone/api-reference/README.md` — the top-level API reference overview for the OpenG2P PBMS backend.

## Summary

The PBMS backend exposes two FastAPI micro-services: the Beneficiary Portal API (self-service portal for beneficiaries) and the Staff Portal API (backing the Odoo staff UI). Both are built on the `openg2p-fastapi-common` framework and wrap calls in a standard G2P request/response envelope. Each service publishes an interactive Swagger UI at `/docs` and an OpenAPI JSON spec at `/openapi.json`. There is no standalone agency-app API service; agency-facing views are served through the Staff Portal API and Odoo.

## Key claims

- PBMS exposes exactly two FastAPI micro-services: Beneficiary Portal API and Staff Portal API.
- Both services use the `openg2p-fastapi-common` framework and a shared G2P request/response envelope defined in `openg2p_fastapi_common.schemas`.
- Both services run DB migrations on container start (`python3 -m <module>.main migrate`) then serve via Gunicorn with `uvicorn.workers.UvicornWorker`, listening on port 8000.
- The Beneficiary Portal API serves beneficiary-facing self-service: benefit programs and program details; endpoints are OIDC/JWT authenticated.
- The Staff Portal API backs the Odoo staff UI: eligibility summary, disbursement envelope/batch views, and beneficiary search.
- Interactive Swagger UI is available at `/docs`; OpenAPI JSON at `/openapi.json` — these are described as the authoritative, always-current specifications.
- There is no separate "agency app" API service in the PBMS codebase.

## Terminology introduced

- **Beneficiary Portal API** — the PBMS micro-service powering the beneficiary-facing self-service portal.
- **Staff Portal API** — the PBMS micro-service backing the Odoo staff UI.
- **openg2p-fastapi-common** — shared framework used by both PBMS API services.
- **G2P request/response envelope** — standard wrapper applied to all PBMS API calls, defined in `openg2p_fastapi_common.schemas`.

## Cross-references

- Beneficiary Portal API (detailed endpoint reference in `beneficiary-portal-apis.md`)
- Staff Portal API (detailed endpoint reference in `staff-portal-apis-for-odoo.md`)
- OpenG2P PBMS backend
- Odoo (staff UI that the Staff Portal API backs)
- OIDC / JWT authentication

## Notes for synthesis

- The explicit statement that there is no standalone agency-app service is notable — it clarifies a potential gap in the architecture that implementers might otherwise assume exists.
- The authoritative spec lives at `/openapi.json` per service; entity pages should point there rather than enumerate endpoints.
- Sub-pages (`beneficiary-portal-apis.md` and `staff-portal-apis-for-odoo.md`) contain the detailed endpoint documentation and should each receive their own source pages.
