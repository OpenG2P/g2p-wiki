---
title: 'Open Agri Stack: Composite API Reference'
type: source
slug: source-gitbook-open-agri-stack-composite-api
sources:
  - gitbook/open-agri-stack/composite/api.md
related: []
tags:
  - open-agri-stack
  - composite
  - api
  - consent
  - partner-management
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: edc40c65229bd212e58fbda8d84fbfcd5c8df097207f3cc1a9b9be4b8ded8e42
source_urls:
  - https://docs.openg2p.org/products/open-agri-stack/composite/api
---
## Origin

GitBook page at `gitbook/open-agri-stack/composite/api.md`, part of the Open Agri Stack Composite service documentation.

## Summary

The Composite API is the unified query surface for the Open Agri Stack, exposing farmer data across multiple registries through a small, use-case-driven endpoint set rooted at `https://<composite host>/composite/v1`. All queries are signed envelopes (`{signature, header, message}`) verified against keys registered in Partner Management; every response (including errors) is signed by the Composite. The API has only three public endpoints — list use cases, describe a use case, and query a use case — with `{use_case}` as a path parameter rather than a separate API per use case. An internal endpoint set serves the Exchange Consent Manager for consent template lookup, and a staff-only console API (gated by `composite:view`) is available in-cluster when the console is enabled.

## Key claims

- Base URL is `https://<composite host>/composite/v1`; every query is a signed envelope; every response (including errors and 429s) is signed, with the sole exception of `signing_unavailable` (500) where `signature` is empty.
- Three public endpoints cover all use cases: `GET /composite/v1/use-cases`, `GET /composite/v1/use-cases/{use_case}`, `POST /composite/v1/use-cases/{use_case}/query`. Publishing a new use case requires no code change or redeployment.
- `{use_case}` is `name` (e.g. `loan-profile`) or `name@major` (e.g. `loan-profile@1`); the `X-Use-Case-Major` header may also carry the major version. Without a major, the highest published version is used.
- `GET /composite/v1/use-cases/{use_case}` describes subject types, parameters, sources, consent grants and data scopes, and output fields for one use case.
- Error responses are also signed envelopes; `header.status` is `rjct` and `message.error` carries `code` and `message`.
- 400 `consent_id_needs_exchange` indicates a `consent_id` was sent when the Composite is not in Exchange mode.
- 403 `consent_scope_missing` fires when a mandatory source's required scopes are absent from the consent or the consent grants none of the use case's scopes — evaluated before any registry is called.
- 503 `partner_policy_unavailable` and 403 `partner_not_allowed` are the two answers about the partner's use-case grant; the former fires when Partner Management is unreachable and no cached answer exists.
- 429 `sender_lookup_throttled` applies only to partners whose requests have not recently verified; partners with recent verified requests are unaffected.
- Internal consent-template endpoints (`GET /composite/v1/internal/consent-templates`) are read in-cluster by the Exchange Consent Manager; they are unsigned, unauthenticated, and absent from the OpenAPI document. Responses are `Cache-Control: private, max-age=60`.
- Consent template `limits` carry `allowed_subject_id_types`, `max_validity_duration`, and `allow_partner_consents` derived from the partner's use-case policy.
- The console API (staff) lives on the Composite's internal host only; on the public host it returns 404. It requires IAM login with `composite:view` permission.

## Terminology introduced

- **Composite** — the aggregation service that queries multiple agri registries on behalf of a partner under a single signed envelope API.
- **Use case** — a named, versioned query profile that declares subject types, parameters, source registries, required consent scopes, and output fields; published via a configuration file, not code.
- **Signed envelope** — the request and response format `{signature, header, message}` used for all Composite queries and responses.
- **Exchange mode** — a Composite deployment mode in which the Exchange Consent Manager manages consent tokens; `consent_id` is only valid in this mode.
- **Passthrough mode** — a Composite deployment mode where the partner provides a `consent_jws` directly; `consent_id` is not accepted.
- **Consent template** — a per-partner, per-use-case structure read by the Exchange Consent Manager describing purpose, data scopes (required/optional per registry), and policy limits.
- **`name@major`** — the versioned use-case identifier syntax (e.g. `loan-profile@1`).

## Cross-references

- Composite service (README)
- Partner Guide: Fetching Farmer Data (`partner-integration-guide.md`)
- Partner Management (partner onboarding, key registration, use-case policy grants)
- Exchange Consent Manager (consent validation, `consent_id` exchange, consent templates)
- Open Agri Stack architecture: data-sharing policies
- Open Agri Stack architecture: consent
- Composite Console
- Composite deployment chart settings (hostnames and ingress)
- Consent Management Partner Integration Guide (reason codes from Consent Manager)

## Notes for synthesis

- The error code table is unusually complete and carries significant semantic weight about the consent and policy enforcement model; synthesis passes building an entity page for the Composite should capture the structural enforcement order (envelope → partner policy → consent shape → consent manager → registry) rather than enumerate all error codes.
- The distinction between `partner_policy_unavailable` (503) and `partner_not_allowed` (403) encodes a fail-open vs. fail-closed policy question; worth surfacing in a concept or entity page on data-sharing policies.
- The internal consent-template endpoint's response schema (inline JSON example in source) is the only place that documents the `limits` structure; it is not in the OpenAPI document.
- The OpenAPI spec is at `https://raw.githubusercontent.com/OpenG2P/open-agri-stack/develop/composite/docs/openapi/openapi-composite.json` — synthesis entity pages should point there rather than enumerate paths.
