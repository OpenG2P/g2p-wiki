---
title: Partner Management README (GitBook)
type: source
slug: source-gitbook-platform-platform-services-partner-management-readme
sources:
  - gitbook/platform/platform-services/partner-management/README.md
related: []
tags:
  - partner-management
  - platform-services
  - public-keys
  - access-policies
  - openg2p-commons
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: e407b33b1c0cafbb11ddd326a3f92ea7759fd8981ce8750b881a858ebf2d0ff0
source_urls:
  - https://docs.openg2p.org/platform/platform-services/partner-management
---
## Origin

GitBook page at `gitbook/platform/platform-services/partner-management/README.md`, the top-level overview of the Partner Management service.

## Summary

Partner Management is OpenG2P's centralised registry of partners, their public keys, and their access policies, deployed as part of the `openg2p-commons-services` shared platform layer. It was introduced to consolidate partner-key storage that had previously been split between `g2p-bridge` (a local `partner_keys` table, Helm-seeded, no admin API) and the Consent Manager (its own richer Partner model with an approval flow and JWKS endpoint). With Partner Management, all OpenG2P modules that need to verify partner signatures or enforce access policies read from a single internal API rather than maintaining their own partner tables. The first version is fully admin-operated: the admin both files and approves requests, with no AWE integration and no partner self-service portal.

## Key claims

- Partner Management is installed as part of `openg2p-commons-services` and deployed as `commons-services-pm-*`.
- Partners move through the lifecycle `created → active → disabled`; public keys are served only while a partner is `active`.
- Key rotation is supported: an update request can add new keys and revoke old ones, allowing both to be active simultaneously for zero-downtime rotation.
- Keys may be supplied as PEM, X.509 certificate, or JWK, or imported from a partner's `jwks_url` (once, or on every fetch).
- Access policies are per-partner, per-registry (data controller), and per-Exchange use case; each policy is versioned and changed through approved onboarding or policy requests.
- The **partner API** (host `partner-management-partner-api.<base domain>`) is an unauthenticated internal API serving active public keys and access policies to other OpenG2P modules; partners themselves do not call it.
- Policy forms can optionally reference registries' data-scope catalogues, Exchange use cases, and Master Data datasets `CONSENT_PURPOSE` and `SUBJECT_ID_TYPE`.
- The data model reserves an `awe_request_id` column for a future Approval Workflow Engine integration that is not present in v1.
- Both backend services are built on `openg2p-fastapi-common` (with `openg2p-fastapi-auth` for staff-realm JWT validation), tracked at the `develop` ref.

## Terminology introduced

- **Partner Management** — the centralised OpenG2P service that owns partner records, public keys, and access policies.
- **partner API** — the cluster-internal endpoint (`partner-management-partner-api.<base domain>`) that serves keys and policies to other modules; named for what it serves, not who calls it.
- **access policies** — per-partner, per-registry or per-Exchange-use-case scope policies, versioned and approval-gated.
- **openg2p-commons-services** — the shared platform-services layer within which Partner Management is deployed.
- **CONSENT_PURPOSE / SUBJECT_ID_TYPE** — Master Data dataset names whose values can be referenced when constructing access-policy forms.
- **awe_request_id** — a reserved data-model field for future Approval Workflow Engine integration.

## Cross-references

- g2p-bridge (previously maintained its own local `partner_keys` table, now expected to read from Partner Management)
- Consent Manager (previously maintained its own Partner + key model; access policies now held in Partner Management)
- openg2p-fastapi-common (framework for the Partner Management backend services)
- openg2p-fastapi-auth (JWT validation for staff-realm access)
- Approval Workflow Engine (AWE) — referenced as a future integration for the approval step
- Exchange Composite (fetches partner access policies from Partner Management)
- Farmer Registry / other registries (each has its own `fr-partner-api.<base domain>` distinct from PM's partner API)

## Notes for synthesis

- The distinction between PM's **partner API** and a registry's **partner API** (e.g. `fr-partner-api`) is explicitly flagged in the source as a potential naming confusion; entity pages for the Consent Manager, g2p-bridge, and Exchange Composite should cross-reference this clearly.
- v1 approval is a simple built-in step with no AWE; the `awe_request_id` reservation signals intentional future work. Entity page should note this is a known gap, not an oversight.
- The source says keys are served only while a partner is `active`, but does not explicitly state what happens to in-flight requests when a partner is `disabled` — a gap worth tracking.
- `openg2p-commons-services` is mentioned as the deployment umbrella but not defined in this source; synthesis of a commons-services entity page should cross-reference this.

## Links in the source

- [openg2p-fastapi-common](https://github.com/OpenG2P/openg2p-fastapi-common)
