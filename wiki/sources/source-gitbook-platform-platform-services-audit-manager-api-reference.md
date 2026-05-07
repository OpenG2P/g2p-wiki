---
title: Audit Manager API Reference
type: source
slug: source-gitbook-platform-platform-services-audit-manager-api-reference
sources:
  - gitbook/platform/platform-services/audit-manager/api-reference.md
related: []
tags:
  - audit-manager
  - api
  - openapi
  - platform-services
created: 2026-05-07T00:00:00.000Z
updated: 2026-05-07T00:00:00.000Z
confidence: high
source_hash: 6404715b9c60cb40fea9b03d3a7f755b8757b4b17408102e36b9523c9f143ea3
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/audit-manager/api-reference
---
## Origin

GitBook page at `gitbook/platform/platform-services/audit-manager/api-reference.md`, rendering the live OpenAPI 3.1 spec from `https://github.com/OpenG2P/audit-manager/blob/develop/docs/openapi.json`.

## Summary

This page is a thin GitBook wrapper around the Audit Manager's machine-readable OpenAPI spec rather than hand-authored prose. The spec is CI-generated from the FastAPI app on every `src/`-touching push, keeping endpoint signatures, response shapes, status codes, and error codes in lockstep with the code. The base path is `/v1/auditmanager/`. The page explicitly states it does not duplicate the spec content in prose, and directs readers to the live spec at `/v1/auditmanager/openapi.json` or interactive UIs at `/v1/auditmanager/docs` (Swagger) and `/v1/auditmanager/redoc`.

## Key claims

- Base path for all Audit Manager endpoints is `/v1/auditmanager/`.
- The canonical OpenAPI spec lives at `docs/openapi.json` in the `OpenG2P/audit-manager` repo (develop branch).
- CI regenerates the spec from the FastAPI app on every push that touches `src/`, so the spec is always in sync with the code.
- A running instance exposes the live spec at `/v1/auditmanager/openapi.json`.
- Interactive API documentation is available at `/v1/auditmanager/docs` (Swagger UI) and `/v1/auditmanager/redoc` (ReDoc).
- The API surface exposed by this spec includes: `POST /events`, `POST /events/batch`, `GET /health`, `GET /version`, `GET /config`.
- Schema types defined in the spec: `AcceptedResponse`, `BatchAcceptedResponse`, `HealthResponse`, `VersionResponse`, `ConfigResponse`, `ErrorResponse`, `CloudEvent`, `EventBatch`, `Actor`, `AuditData`, `Resource`.

## Terminology introduced

- **CloudEvent** — the event schema the Audit Manager accepts; named after the CNCF CloudEvents specification.
- **EventBatch** — a container schema for submitting multiple audit events in a single request.
- **AuditData** — schema type carrying the audit-specific payload within a CloudEvent.
- **Actor** — schema type representing the entity that performed the audited action.
- **Resource** — schema type representing the object acted upon in an audit event.

## Cross-references

- Audit Manager service (OpenG2P platform services)
- FastAPI framework (underlying web framework for the Audit Manager)
- CNCF CloudEvents specification (event envelope format)

## Notes for synthesis

The source page contains no prose descriptions of endpoint semantics — all detail is deferred to the OpenAPI spec. Entity synthesis should point directly at `https://raw.githubusercontent.com/OpenG2P/audit-manager/develop/docs/openapi.json` for endpoint and schema details rather than attempting to capture them here. The presence of a `POST /events/batch` endpoint alongside `POST /events` suggests the service is designed for high-throughput ingest scenarios. The `GET /config` endpoint is worth noting as non-obvious — its purpose and what configuration it exposes would require reading the spec directly.
