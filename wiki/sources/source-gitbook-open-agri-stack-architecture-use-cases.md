---
title: 'OpenAgriStack Architecture: Use Cases'
type: source
slug: source-gitbook-open-agri-stack-architecture-use-cases
sources:
  - gitbook/open-agri-stack/architecture/use-cases.md
related: []
tags:
  - open-agri-stack
  - use-cases
  - consent
  - data-sharing
  - partner-management
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 3f9e5c91a6b18dbf4048b747c4f484328c623b10434b367e1bd49770172cade0
source_urls:
  - 'https://docs.openg2p.org/latest/open-agri-stack/architecture/use-cases'
---
## Origin

GitBook page at `gitbook/open-agri-stack/architecture/use-cases.md`, part of the OpenAgriStack architecture documentation.

## Summary

In the OpenAgriStack Exchange, farmer data is shared exclusively through **use cases** — named, versioned definitions of one kind of data request published by the operator in the Composite. Each use case specifies a purpose (why), the farmer identifier (about whom), and data sources with data scopes (what). Partners are assigned specific use cases at onboarding and cannot request arbitrary data. Farmer consent is recorded against the purpose and specific data items, not the use case name. Departments release data based on purpose policies and never interact with use cases directly. The effective data released for any request is the intersection of the use case's data, what the farmer consented to, and what each department's policy allows.

## Key claims

- A partner never requests arbitrary data; it requests a specific use case it has been assigned, for one farmer, with that farmer's consent.
- A use case is configuration, not code — adding one means writing a file; versioned as `name@major`.
- A new major version is required whenever a use case reads more data; partners must be re-assigned and farmers must re-consent.
- Partner onboarding captures the partner's public keys and the use cases it is assigned (one policy per use case, with farmer ID types and maximum consent duration).
- Consent is recorded with the purpose and each individual data item, not just the use case name; CM staff verify that the form the farmer signs matches the request.
- Departments configure scope policies against the Composite as a single partner; they see only a consent token containing purpose, farmer ID, and data scopes — never use-case names.
- The purpose is the legally load-bearing concept (required by DPDP, GDPR); multiple use cases and versions may share one purpose, keeping department policies stable.
- What is actually released is: use case's data ∩ farmer's consent ∩ each department's scope policy.
- A partner with no policy for a requested use case is refused.
- Plain-language per-field display of consented data for farmers is listed as not yet built (roadmap item).

## Terminology introduced

- **Use case** — a named, versioned (`name@major`) definition of one kind of data request; specifies purpose, farmer ID input, data sources, and how results are assembled into a response.
- **Data source** — a system (currently always a registry) that a use case reads; one source = one search of one registry.
- **Consent template** — a use case used as a template in the Partner Consent Portal; the consent records purpose and data, and the template code only as a label. Any use case sharing the same purpose may use the same template.
- **Major version** — a new version of a use case that reads more data than the previous version; requires re-assignment to partners and re-consent from farmers.
- **Composite** — the component that publishes use-case definitions and assembles multi-registry responses.

## Cross-references

- Composite (use-case configuration and multi-registry assembly)
- Partner Management (partner onboarding, policy assignment, policy revocation)
- Farmer Registry and Crop Sown Registry (example data sources for `loan-profile@1` and `crop-insurance@1`)
- Livestock Registry (optional data source in `loan-profile@1` example)
- Consent Manager (Partner Consent Portal, consent token issuance)
- OpenAgriStack data-sharing policies (what actually gets released — intersection logic)
- Data scopes (the granular data items a use case names from each registry)
- Master Data (`CONSENT_PURPOSE` list — shared purpose codes across Exchange, departments, and partners)
- Generic Exchange (roadmap item for adding non-registry connectors)

## Notes for synthesis

- The plain-language per-field farmer consent display is explicitly flagged as not yet built; synthesis of a roadmap or gap page should note this.
- The document draws a deliberate architectural distinction between *use case* (technical bundle) and *purpose* (legal/policy concept); both concepts merit their own entries if concept pages are written for consent or data-sharing.
- The intersection rule (use case data ∩ consent ∩ department policy) is described here at a high level; detail lives in `data-sharing-policies.md` — synthesis should cross-reference rather than duplicate.
