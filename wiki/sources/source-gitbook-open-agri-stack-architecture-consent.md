---
title: 'OpenAgriStack Architecture: Consent'
type: source
slug: source-gitbook-open-agri-stack-architecture-consent
sources:
  - gitbook/open-agri-stack/architecture/consent.md
related: []
tags:
  - consent
  - openagristack
  - farmer-data
  - consent-manager
  - data-sharing
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: ed29221e308e047fd5cb1d2e430b32dad52d72626e151e80199ab7a5c469a653
source_urls:
  - https://docs.openg2p.org/products/open-agri-stack/architecture/consent
---
## Origin

GitBook page at `gitbook/open-agri-stack/architecture/consent.md` in the OpenG2P documentation repo, covering farmer consent mechanics in OpenAgriStack (OAS).

## Summary

OpenAgriStack requires a partner (e.g. a bank) to obtain the farmer's consent before the Exchange shares data from any registry. A single consent covers a purpose (e.g. `credit-assessment`) and carries a grant per registry (Farmer Registry, Crop Sown Registry, Livestock Registry, etc.), so a partner asks once and never needs to know which registry holds what. Consent is collected and held by the Exchange's Consent Manager (CM), not the partner; the farmer authenticates with their national ID. At query time the Exchange CM issues a short-lived consent token scoped to each individual registry, and each registry independently validates that token against its own CM. There are four consent collection scenarios (assisted operator-confirmed, in-person with form, in-person digital, and self-service), of which two are built and two are planned for OAS 1.1.0. Consent is time-bound, audited, provable via a downloadable signed receipt, and revocable in minutes.

## Key claims

- A single consent object covers one purpose and contains a grant per registry; any use case with that purpose can use the consent within its grants.
- The Exchange's Consent Manager holds consent, not the partner; the farmer confirms via national-ID login.
- Each registry independently validates a short-lived, registry-scoped consent token issued by the Exchange CM — it does not receive the full consent object.
- Four collection scenarios exist: scenario 0 (assisted, operator-confirmed) and scenario 1 (in-person with form and Consent Approver check) are built; scenario 3 (self-service via farmer's own portal/app) is planned for OAS 1.1.0; scenario 2 (in-person, digital) is not planned.
- Two consent delivery paths exist: consent held by the Exchange CM (main path, no consent ID needed from the partner) and consent signed and presented by the partner (`consent_jws`), allowed only if the partner's use-case policy permits it.
- Consent templates are created per use case per partner; template code, purpose, and registry scopes come from the Composite's use-case configuration; the Exchange CM reads them at `GET /composite/v1/internal/consent-templates?partner=<id>`.
- One consent can serve two use cases if they share the same purpose; each use case receives only the scopes it requests.
- Consent purposes (e.g. `credit-assessment`, `insurance-underwriting`, `subsidy-eligibility`) are country-specific, stored as the `CONSENT_PURPOSE` dataset in Master Data and loaded from the country pack (e.g. `packs/ETH/codelists/consent_purpose.json` in `openg2p-data`).
- Revocation stops sharing within minutes — when the already-issued consent tokens expire.
- From OAS 1.1.0, farmers can see, revoke, or report disputed consents in their own app.
- The Consent Manager is unaware of use cases (design decision #8); it only knows consent templates.
- In the reference department deployment, the Partner Consent Portal is off; a department that also serves partners directly may enable it without use-case templates.

## Terminology introduced

- **Consent template** — a template published by the Composite for one partner and use case; holds purpose, registry scopes (required and optional), and limits (subject ID types, max validity, whether partner-signed consents are allowed).
- **Consent token** — a short-lived, registry-scoped artefact issued by the Exchange CM to the Composite at query time; each registry validates its own token.
- **Consent object** — the full signed record capturing what the farmer agreed to.
- **Consent receipt** — the partner-downloadable summary of the consent including the signed form and a CM-signed statement.
- **Consent artefact** — distinct from object, receipt, and token (four different things per the source's key-terms reference).
- **Partner-signed consent** (`consent_jws`) — a consent collected and signed by the partner outside the Exchange, presentable to the Composite only if the partner's use-case policy allows it.
- **Consent Approver** — a CM console role that reviews and approves in-person consent forms (scenario 1) and handles revocations.
- **Partner Consent Portal** — the Exchange CM UI where partner staff raise consent requests on behalf of farmers.
- **CONSENT_PURPOSE** — a Master Data dataset carrying the country-specific list of allowed consent purposes.
- **Scenario 0 (assisted, operator-confirmed)** — weakest proof scenario: farmer ticks agreement on bank's device; allowed only where the partner's use-case policy permits it.

## Cross-references

- Consent Manager (the Exchange-level component that collects, stores, and validates consents)
- OpenAgriStack Composite (issues consent templates to the CM; passes purpose, scopes, and limits to the CM at query time)
- OpenAgriStack request flow (how the Composite obtains consent tokens and forwards them to registries)
- Farmer Registry, Crop Sown Registry, Livestock Registry (registries that validate consent tokens)
- eSignet (the national-ID login mechanism used in consent collection)
- OpenAgriStack Partner Management (holds partner use-case policies that govern consent limits)
- OpenG2P Consent Manager design docs: consent collection, consent lifecycle, verification and enforcement, exchange consent tokens
- OpenG2P Master Data Service (stores the CONSENT_PURPOSE dataset)
- `openg2p-data` repository (country packs including `packs/ETH/codelists/consent_purpose.json`)
- OpenAgriStack data-sharing policies (governs which purposes a department allows the Composite)
- OpenAgriStack roadmap (planned items: self-service consent, partial consent, generated consent form)

## Notes for synthesis

- The source draws a careful four-way distinction between consent object, artefact, receipt, and token; entity and concept pages for the Consent Manager should preserve this vocabulary precisely.
- Design decision #8 ("the Consent Manager is unaware of use cases") is referenced but its full rationale lives in a separate design decisions page; synthesis of the Consent Manager entity should cross-reference that page.
- The claim that scenario 2 (in-person, digital) is "not planned" in favour of scenario 3 is a deliberate product decision worth carrying into the Consent Manager entity page.
- The Partner Consent Portal behaviour differs between Exchange and department deployments (off by default in departments); this distinction should be noted in any entity page covering the CM's deployment shape.
- The `GET /composite/v1/internal/consent-templates` endpoint is cluster-internal only — relevant for any entity page covering the Composite's API surface.

## Links in the source

- [openg2p-data](https://github.com/openg2p/openg2p-data)
