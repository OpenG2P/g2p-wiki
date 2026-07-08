---
title: AWE Error Codes
type: source
slug: source-gitbook-platform-platform-services-approval-workflow-engine-error-codes
sources:
  - gitbook/platform/platform-services/approval-workflow-engine/error-codes.md
related:
  - entity-awe
tags:
  - awe
  - approval-workflow-engine
  - error-codes
  - platform-services
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 8a2bf8ecd14b7acdaa8ea348ab84dbf5787e901393a1832dcc17b1fec199575e
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/approval-workflow-engine/error-codes
---
## Origin

GitBook page at `gitbook/platform/platform-services/approval-workflow-engine/error-codes.md` — the canonical error-code catalog for the OpenG2P Approval Workflow Engine (AWE).

## Summary

AWE returns all non-2xx (and 2xx) responses in a single stable JSON envelope keyed by `id: "openg2p.awe"`, with errors expressed as an array of `{errorCode, message}` objects. There are ten defined codes (`AWE-001` through `AWE-010`), each mapped to one or more HTTP statuses and a specific triggering condition. The catalog distinguishes retryable from non-retryable errors: 503-class codes (`AWE-005`, `AWE-006`, and the 503 variant of `AWE-007`) are safe to retry with backoff; all 4xx codes require the caller to change the request, token, or underlying state before retrying. The page also documents which codes are possible on each of AWE's ~18 endpoints, and notes that FastAPI's 422 Pydantic-validation errors are outside this system entirely.

## Key claims

- Every AWE response — success and error — uses the same envelope shape with `id: "openg2p.awe"`, `version: "1.0"`, `responsetime`, `response`, and `errors` fields; on errors `response` is `null` and `errors` carries exactly one entry today (array reserved for future multi-error).
- `AWE-001` (404): policy or policy version not found, including the case where `POST /v1/awe/requests` resolves a `policy_key` to no active version.
- `AWE-002` (409): `policy_key` already exists on `POST /v1/awe/policies`; caller should use `PUT` to add a new version.
- `AWE-005` (503): service not yet finished startup; readiness probe flips to 200 within seconds — retry safe.
- `AWE-006` (503): health probe cannot reach the database — retry safe after DB recovery.
- `AWE-007` is a multipurpose code whose HTTP status disambiguates cause: 400 = engine refused to start (bad context), 409 = resource in wrong state for the transition, 503 = upstream approver-resolver call (Keycloak admin API or HTTP resolver) failed; only the 503 variant is retry-safe.
- `AWE-008` (401/403): 401 = bearer token missing/malformed/expired; 403 = valid token but wrong role (`AWE_VIEWER`/`AWE_ADMIN`) or caller is not the task's assignee; 401 is retryable after fixing the token, 403 never is without a permission change.
- `AWE-009` (409): `Idempotency-Key` header reused with a different request body; not retryable — generate a fresh key or use the original payload.
- `AWE-010` (400): validation failure on a policy definition (URL/body mismatch, malformed stage); distinct from FastAPI's auto-422.
- Callers must branch on `errors[0].errorCode`, not on HTTP status alone — the same status (e.g. 409) covers multiple distinct codes with different required responses.
- `Idempotency-Key` on `POST /v1/awe/requests` is safe for retry dedup: AWE replays the original 201 response for any retry with the same key and same body.
- AWE's outbound webhook retry schedule (1m → 5m → 15m → 1h → 6h) is cited as a reasonable template for caller-side exponential backoff on 503s.
- FastAPI emits HTTP 422 (its own body shape) for Pydantic schema violations; these are not AWE error codes and are not retryable.

## Terminology introduced

- **AWE** — Approval Workflow Engine, the OpenG2P platform service this error catalog covers.
- **AWE-NNN** — the structured error-code scheme used by AWE (AWE-001 through AWE-010 defined here).
- **Idempotency-Key** — request header used on `POST /v1/awe/requests` to deduplicate retries; reusing it with a different body triggers AWE-009.
- **AWE_VIEWER / AWE_ADMIN** — the two Keycloak roles that gate AWE API access; absence of either triggers AWE-008 (403).
- **policy_key** — the caller-supplied string that identifies an approval policy; referenced in AWE-001 and AWE-002.

## Cross-references

- Approval Workflow Engine (AWE) — the service these codes belong to.
- Keycloak — referenced as the upstream approver-resolution system whose admin API failure triggers the 503 variant of AWE-007, and as the source of bearer tokens validated against AWE-008.
- OpenG2P platform services — the broader service layer AWE belongs to.

## Notes for synthesis

- The endpoint-to-code mapping table lists ~18 endpoints, making this page a useful secondary source for characterising AWE's public surface without duplicating it.
- The existence of `AWE_VIEWER` and `AWE_ADMIN` roles (AWE-008) suggests AWE has a two-tier RBAC model; the entity synthesis pass should capture this in the AWE entity page's access-control description.
- `AWE-007`'s three-way HTTP-status split is operationally significant and unusual; worth surfacing explicitly in the AWE entity page rather than leaving it implicit.
- The source is authoritative and internally consistent; no contradictions noted.
