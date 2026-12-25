---
title: 'Consent Management: Design Overview'
type: source
slug: source-gitbook-consent-management-design-readme
sources:
  - gitbook/consent-management/design/README.md
related: []
tags:
  - consent-management
  - design
  - architecture
  - partner-management
  - data-scope
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: ed1304bec81825d2ed5c962c2578dff10691915e179bd0c764bd1f2a36be17d3
source_urls:
  - https://docs.openg2p.org/platform/platform-services/consent-management/design
---
## Origin

GitBook page at `gitbook/consent-management/design/README.md` — the top-level design overview for the OpenG2P Consent Manager module.

## Summary

The Consent Manager (CM) owns consent exclusively; Partner Management (PM) owns partners, their signing keys, and access policies, which the CM reads. The CM is deployed as a single Helm chart and image, instantiated per API audience. The design distinguishes five concepts that are easily confused: consent object, consent artefact, consent receipt, consent token, and data scope. Eight major design decisions govern the system, including the principle that consent is a single record with one grant per data controller, that each controller validates only its own grant, and that the stored consent is immutable. Consent templates — specifying purpose, scopes, and constraints — are sourced externally per partner at install time, allowing one generic CM to serve both Exchange and department roles without use-case awareness.

## Key claims

- The CM owns only consent; Partner Management owns partners, keys, and access policies.
- One Helm chart and one image are deployed per API audience.
- A **consent object** is partner-signed and presented with a request; a **consent artefact** is what the CM stores (follows DEPA standard); a **consent receipt** is the signed proof of approval (Kantara Consent Receipt v1.1 / ISO/IEC 27560); a **consent token** is short-lived (default 5 min), scoped to one data controller and one query, following RFC 8693 (OAuth 2.0 token exchange).
- A **data scope** is a named group of a registry's own fields; consents, policies, and tokens list scopes, never raw fields.
- Partners may present self-signed consents only if their policy explicitly allows it (`allow_partner_consents`, off by default).
- The subject authenticates via national ID; demographics are shown but never compared automatically; registry data is never exposed to the CM.
- The stored consent is immutable; the partner's downloadable record only adds to it.
- Across installs, the Exchange CM issues short-lived per-controller consent tokens; each department CM validates them offline using its own PM's policy.
- The CM is use-case agnostic: in Exchange mode the caller (Composite) sends purpose, scopes, and limits at `/validate` (caller-terms mode).
- Consent templates are read from an external URL (`consent_template_source_url`); if the source is unreachable, no consent from a template can be created (fail closed, returns 503).
- A consent found by lookup at a registry skips template-originated consents (they must go through the token presenter/Composite).

## Terminology introduced

- **Consent object** — partner-signed JSON-LD document presented with a request (`consent_jws`).
- **Consent artefact** — the CM's stored representation of consent (subject, partner, purpose, per-controller grants, validity, assurance); follows DEPA standard.
- **Consent receipt** — CM-signed proof that consent was given; Kantara Consent Receipt v1.1 / ISO/IEC 27560 compliant.
- **Consent token** — short-lived (default 5 min) token issued by the Exchange CM for one controller and one query; called *receipt* in the API and settings.
- **Data scope** — a named, versioned group of one registry's fields; the atomic unit referenced in consents, policies, and tokens.
- **Consent template** — a template from which a consent may be created: contains a code, title, purpose, required/optional scopes per registry, and validity/identity constraints.
- **Template source** — external URL (`consent_template_source_url`) from which the CM reads consent templates per partner.
- **Caller-terms mode** — `/validate` variant where the caller (Composite) supplies purpose, scopes, and limits rather than relying on the consent's own terms.
- **allow_partner_consents** — per-policy flag (off by default) that permits partners to present self-signed consent objects.

## Cross-references

- Partner Management (PM) — owns partners, signing keys, and access policies; CM reads these.
- Registry / data controllers — each owns its own grant validation; CM does not centralise enforcement.
- Composite (Exchange role) — the caller that sends use-case terms at `/validate` in Exchange mode and publishes consent templates per partner.
- OpenAgriStack (OAS) Exchange — the Composite publishes use-case grants as consent templates.
- DCI sync-search protocol — mentioned in the context of registry integration and consent placement in a search request.
- DEPA (Data Empowerment and Protection Architecture) — standard for the consent artefact format.
- Kantara Consent Receipt v1.1 / ISO/IEC 27560 — standard for the consent receipt.
- RFC 8693 (OAuth 2.0 Token Exchange) — inspiration for the consent token design.

## Notes for synthesis

- The distinction between consent object, artefact, receipt, and token is a central semantic invariant; entity and concept pages for the CM must keep these four terms unambiguous.
- The "fail closed" principle appears in two places: policy cache and template source; worth surfacing in a security or trust concept page.
- The page is a navigation hub referencing nine sub-pages (architecture, data-model, verification-and-enforcement, partner-management-integration, registry-integration, exchange-consent-tokens, consent-lifecycle, consent-collection, security-and-trust, standards-and-best-practices); source pages for each of those should cross-link back here.
- Caller-terms mode and consent-by-lookup are two distinct validation paths not fully explained here; synthesis should wait for `verification-and-enforcement.md` before characterising the validation pipeline.
