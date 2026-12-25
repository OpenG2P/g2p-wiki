---
title: Adding a Registry to OpenAgriStack
type: source
slug: source-gitbook-open-agri-stack-registries-adding-a-registry
sources:
  - gitbook/open-agri-stack/registries/adding-a-registry.md
related: []
tags:
  - open-agri-stack
  - registry
  - composite
  - dci
  - consent
  - integration
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 23bc854585c2d7c9308dd3b0a02b03056795e5698e0f752e08b1ae6a094c4a17
source_urls:
  - https://docs.openg2p.org/products/open-agri-stack/registries/adding-a-registry
---
## Origin

GitBook page at `open-agri-stack/registries/adding-a-registry.md` in the OpenG2P documentation repo.

## Summary

This guide explains how to connect an existing, already-deployed registry to OpenAgriStack by making it a data source of a Composite use case. No code changes are required in the Composite itself — the registry must expose a DCI synchronous search endpoint, enforce consent via the department's Consent Manager, and validate the Composite's signature via Partner Management. The integration involves seven steps: verifying registry prerequisites, registering identities in Partner Management, establishing the department's scope policy for the Composite, registering the registry endpoint in the Composite's Helm values, adding a `sources[]` entry to the use case configuration, ensuring partners hold a consent grant covering the new controller, and running end-to-end tests. The Livestock Registry (`livestock-registry`) added as an optional source to the `loan-profile` use case in version 1.1.0 is used as the running example throughout.

## Key claims

- A registry joins OpenAgriStack by being listed in a use case's `sources[]`; no Composite code change is required.
- The registry must expose `POST /dci/registry/sync/search` on its partner API, which every registry built on the OpenG2P registry platform already provides.
- Signature validation against Partner Management is on by default (`global.partnerSignatureValidationEnabled`); the registry accepts the Composite's signature once it is onboarded in the department's PM.
- Consent enforcement is on by default (`global.consentEnforcementEnabled`); `global.consentDataController` must be set to the registry's controller ID so the CM evaluates only that registry's grant.
- Entity registers whose records belong to a person (e.g. livestock owned by a farmer) must set `REGISTRY_PARTNER_API_DCI_CONSENT_SUBJECT_FIELDS` to the columns identifying the consent subject, so only the subject's records are returned.
- The registry endpoint is registered in the Composite's Helm values under `composite.registries.<controller-id>.url`; a use case that names a controller with no registered endpoint fails to load.
- A `sources[]` entry carries: `id`, `controller`, `requirement` (`optional` or `mandatory`), optional `depends_on`, `scopes`, a `dci` block with `reg_type`/`reg_record_type`/`query_template`, and timeout settings.
- Sources with `depends_on` run in a later execution level (serially after their dependencies); sources without it run in the first level in parallel.
- Adding an optional source and new output fields is a minor version bump; removing or renaming fields requires a new major version.
- Partners whose consent lacks a grant for the new controller receive `denied` for an optional source and a `403 consent_grant_missing` for a mandatory source.
- New consents automatically include the new grant once the use case reloads; existing consents do not and require the farmer to re-consent.
- The Composite's describe endpoint (`GET /composite/v1/use-cases/<id>`) lists new sources, their `depends_on`, new output fields, and the new controller in `consent_grants_needed` after a successful reload.

## Terminology introduced

- **Composite** — the OpenAgriStack aggregation service that queries multiple registries on behalf of a use case; identified in PM as `PARTNER_AGRI_COMPOSITE`.
- **data source** — a registry that the Composite queries within a use case; declared in `sources[]`.
- **`requirement: optional` / `mandatory`** — per-source flag controlling whether a missing grant or unreachable registry fails the whole request or just omits the source.
- **`depends_on`** — source-level declaration of execution order: a source that depends on another runs in the second execution level.
- **`scopes` / `optional_scopes`** — scope IDs from the registry's data-scope catalogue that the consent must grant; `optional_scopes` may be absent without blocking the call.
- **`query_template`** — Jinja2 template rendered at request time to build the DCI query JSON; rendered with sample input at load time.
- **`consent_grants_needed`** — field in the describe response listing all controllers whose grants are required by the use case's sources.
- **`REGISTRY_PARTNER_API_DCI_CONSENT_SUBJECT_FIELDS`** — env var on the registry's partner API naming the columns that identify the consent subject in entity registers (e.g. `{"Animal": ["owner_national_id", "owner_farmer_id"]}`).
- **Exchange Role** — a trust designation in commons-services (`global.agriStackExchange.role`) that tells a department's CM to accept consent tokens issued by the Exchange CM.

## Cross-references

- OpenAgriStack Composite use-case configuration
- Partner Management (PM) — API reference, scope policies
- Consent Management (CM) — consent enforcement, Exchange consent tokens
- OpenG2P registry platform — DCI sync search endpoint, Partner APIs, data scopes, consent-aware data sharing
- Livestock Registry (`livestock-registry`) — used as the worked example
- Farmer Registry, Crop Sown Registry — existing sources in `loan-profile`
- OpenAgriStack architecture — data-sharing policies, consent templates
- OpenAgriStack administration — releasing registry data to the Composite
- OpenAgriStack deployment — testing guide

## Notes for synthesis

- The guide assumes the registry is already built and deployed; it deliberately excludes registry construction (pointing to a separate "Build Your Registry" guide).
- The `depends_on` mechanism implies the Composite supports at least two-level parallel execution; the guide mentions the overall timeout must cover the slowest path across levels (25 000 ms for two sequential 10 000 ms levels in `loan-profile`).
- The guide notes that re-consent is required for existing partners when adding a new source, even an optional one — this is a meaningful operational constraint worth surfacing in any consent lifecycle entity page.
- `partnerId` in the Composite registry entry is noted as optional (for verifying registry response signatures); it is left empty in the Livestock example.
