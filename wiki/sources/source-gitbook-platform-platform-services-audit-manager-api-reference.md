---
title: Audit Manager API Reference (GitBook)
type: source
slug: source-gitbook-platform-platform-services-audit-manager-api-reference
sources:
  - gitbook/platform/platform-services/audit-manager/api-reference.md
related:
  - entity-audit-manager
tags:
  - audit-manager
  - api
  - openapi
  - rest
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: high
source_hash: f579b29843ae0db42867449388956dc83cedbadc2d549e62f58f3fd187381e39
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/audit-manager/api-reference
---
## Origin

GitBook page at `gitbook/platform/platform-services/audit-manager/api-reference.md`, rendered from the live OpenAPI 3.1 spec at `docs/openapi.json` in the `openg2p/audit-manager` GitLab repository.

## Summary

This page is a thin wrapper around the Audit Manager's machine-readable OpenAPI spec — it does not add prose descriptions, relying entirely on the spec for endpoint signatures, request/response shapes, status codes, and error codes. The base path is `/v1/auditmanager/`. CI regenerates the spec from the FastAPI app on every push touching `src/`, keeping the spec in lockstep with the code. A running instance also self-hosts the live spec and interactive UIs (Swagger and ReDoc) at well-known sub-paths.

## Key claims

- Base path for all Audit Manager endpoints is `/v1/auditmanager/`.
- The authoritative spec file is `docs/openapi.json` in the `openg2p/audit-manager` repo (develop branch).
- CI regenerates `docs/openapi.json` from the FastAPI app on every `src/`-touching push.
- The service exposes its live OpenAPI spec at `/v1/auditmanager/openapi.json`.
- Interactive API UIs are available at `/v1/auditmanager/docs` (Swagger) and `/v1/auditmanager/redoc`.
- The API surface comprises five endpoints: `POST /events`, `POST /events/batch`, `GET /health`, `GET /version`, `GET /config`.
- Key schemas defined in the spec: `AcceptedResponse`, `BatchAcceptedResponse`, `HealthResponse`, `VersionResponse`, `ConfigResponse`, `ErrorResponse`, `CloudEvent`, `EventBatch`, `Actor`, `AuditData`, `Resource`.
- Audit events follow the CloudEvent schema; batch ingest uses the `EventBatch` schema wrapping multiple `CloudEvent` objects.

## Terminology introduced

- `CloudEvent` — the envelope schema used for individual audit events, implying compliance with the CloudEvents specification.
- `EventBatch` — a wrapper schema for bulk submission of multiple `CloudEvent` objects in a single request.
- `AuditData` — schema capturing the audit payload carried inside a CloudEvent.
- `Actor` — schema representing the entity (user, service) that performed an audited action.
- `Resource` — schema identifying the target resource of an audited action.

## Cross-references

- Audit Manager service (`openg2p/audit-manager` GitLab repo)
- OpenG2P platform services layer

## Notes for synthesis

The page intentionally contains no prose endpoint descriptions — all semantic detail lives in `docs/openapi.json`. Entity synthesis for `entity-audit-manager` should point at the raw OpenAPI spec rather than this GitBook page for endpoint-level detail. The two write endpoints (`POST /events` and `POST /events/batch`) are the primary ingest surface; the three read endpoints (`GET /health`, `GET /version`, `GET /config`) are operational. The CloudEvents schema adoption is notable and worth capturing in the entity page as a design decision.
