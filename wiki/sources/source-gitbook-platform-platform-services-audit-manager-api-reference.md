---
title: Audit Manager — API Reference
type: source
slug: source-gitbook-platform-platform-services-audit-manager-api-reference
sources:
  - gitbook/platform/platform-services/audit-manager/api-reference.md
related: []
tags:
  - audit-manager
  - api-reference
  - openapi
  - platform-services
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: 6404715b9c60cb40fea9b03d3a7f755b8757b4b17408102e36b9523c9f143ea3
source_urls:
  - https://docs.openg2p.org/platform/platform-services/audit-manager/api-reference
---
## Origin

GitBook page at `gitbook/platform/platform-services/audit-manager/api-reference.md`, rendered from the live OpenAPI 3.1 spec at `https://github.com/OpenG2P/audit-manager/blob/develop/docs/openapi.json`.

## Summary

This page is a thin GitBook wrapper around the Audit Manager's machine-readable OpenAPI spec; it contains no prose endpoint descriptions of its own. The Audit Manager exposes five endpoints under the `/v1/auditmanager/` base path: two write endpoints (single-event and batch-event ingestion via POST) and three read/diagnostic endpoints (health, version, config). CI regenerates the spec from the FastAPI application source on every push that touches `src/`, keeping signatures, response shapes, and status codes in lockstep with the code. A running instance also serves the live spec and interactive Swagger/ReDoc UIs at well-known paths.

## Key claims

- Base path is `/v1/auditmanager/`.
- The canonical machine-readable spec is [`docs/openapi.json`](https://github.com/OpenG2P/audit-manager/blob/develop/docs/openapi.json) in the `audit-manager` repo (develop branch); CI regenerates it automatically from FastAPI on every `src/`-touching push.
- A running instance exposes the live spec at `/v1/auditmanager/openapi.json`, Swagger UI at `/v1/auditmanager/docs`, and ReDoc at `/v1/auditmanager/redoc`.
- The API surface consists of exactly five endpoints: `POST /events`, `POST /events/batch`, `GET /health`, `GET /version`, `GET /config`.
- The spec defines eleven named schemas: `AcceptedResponse`, `BatchAcceptedResponse`, `HealthResponse`, `VersionResponse`, `ConfigResponse`, `ErrorResponse`, `CloudEvent`, `EventBatch`, `Actor`, `AuditData`, `Resource`.
- Event ingestion follows the CloudEvent envelope model (`CloudEvent` schema), with `Actor`, `AuditData`, and `Resource` as structured sub-schemas inside it.

## Terminology introduced

- **CloudEvent** — the envelope schema used for individual audit events submitted to the Audit Manager.
- **EventBatch** — the schema wrapping a collection of CloudEvents for the batch ingestion endpoint.
- **Actor** — sub-schema within a CloudEvent identifying who performed the audited action.
- **AuditData** — sub-schema carrying the domain-specific audit payload.
- **Resource** — sub-schema identifying the object that was acted upon.

## Cross-references

- Audit Manager (platform service, `github.com/OpenG2P/audit-manager`)
- OpenG2P platform services layer

## Notes for synthesis

The page explicitly delegates all endpoint detail to the OpenAPI spec and instructs readers not to treat this page as a prose duplicate — this aligns with the lens-not-mirror principle. Entity synthesis for the Audit Manager should point at [`docs/openapi.json`](https://github.com/OpenG2P/audit-manager/blob/develop/docs/openapi.json) (or its raw mirror) rather than enumerating endpoints from this page. The CloudEvent-based schema is a meaningful design decision worth capturing in the entity page's Rationale section.
