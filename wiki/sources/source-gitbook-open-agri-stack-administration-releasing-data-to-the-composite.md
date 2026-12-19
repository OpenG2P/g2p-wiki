---
title: 'Open Agri Stack Administration: Releasing Registry Data to the Composite'
type: source
slug: source-gitbook-open-agri-stack-administration-releasing-data-to-the-composite
sources:
  - gitbook/open-agri-stack/administration/releasing-data-to-the-composite.md
related: []
tags:
  - open-agri-stack
  - composite
  - partner-management
  - data-sharing
  - registry
  - scope-policy
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 5ebcbacf288e8d274e24dcf8cf8266ff6dacdbb6597ff6132207619e1d0922b3
source_urls:
  - >-
    https://docs.openg2p.org/latest/open-agri-stack/administration/releasing-data-to-the-composite
---
## Origin

GitBook page at `gitbook/open-agri-stack/administration/releasing-data-to-the-composite.md`, part of the Open Agri Stack administration documentation.

## Summary

This source describes how a department controls what its registry releases to the Composite — the Exchange's service that partners query. By default, after installing a department with Exchange Role `department`, the Composite is auto-onboarded as partner `PARTNER_AGRI_COMPOSITE` in that department's Partner Management with no policy, so the registry releases nothing until a data-controller policy is explicitly added. The department's partner manager adds a policy specifying data scopes, purposes, subject ID types, signing algorithm, and validity period. Policy changes — adding scopes, removing scopes, or revoking entirely — take effect within roughly one minute (the services' policy cache time). Governance is intentionally placed in the department: the Exchange operator should hold no admin rights in the department's Partner Management.

## Key claims

- The Composite is exposed to a department's registry only after the department's partner manager adds a Data controller policy for `PARTNER_AGRI_COMPOSITE` in their own Partner Management instance.
- Installing a department with Exchange Role `department` auto-onboards `PARTNER_AGRI_COMPOSITE` as a partner (via a `bootstrap` actor in the audit log) with no policy — no data is shared until a policy is added.
- The Composite's public keys are read from its JWKS URL (`https://agri-composite-partner-api.<Exchange domain>/.well-known/jwks.json`) on demand; no key is entered manually.
- Use cases and their required/optional scopes are published at `GET /composite/v1/use-cases` on the Composite's partner API; the department policy must cover every scope across all use cases the department agrees to participate in.
- If the policy covers none of the scopes a use case requires, the registry denies the source; if only optional scopes are missing they come back `null`.
- Revoking the policy stops all Composite queries for that registry.
- Policy cache time is approximately one minute — changes are not instantaneous.
- The department owns its release policy; the Exchange operator must not hold Partner Management admin rights in a department's instance. This is a governance boundary, not just a convention.

## Terminology introduced

- **Composite** — the Exchange service that partners query; aggregates data across departmental registries.
- **Exchange Role `department`** — the installation role that connects a department's registry to the Exchange and auto-onboards the Composite as a partner.
- **PARTNER_AGRI_COMPOSITE** — the fixed partner ID used for the Composite within any department's Partner Management.
- **Data controller policy** — the Partner Management policy type that governs what a registry releases; specifies scopes, purposes, subject ID types, signing algorithm, and validity.
- **Scope policy** — the department-owned policy controlling the Composite's access to that department's registry data.
- **`bootstrap` actor** — the audit identity used in Partner Management when the install scripts auto-create and approve the Composite's partner entry.
- **JWKS URL** — the URL from which the Composite's public keys are dynamically fetched, avoiding manual key entry.

## Cross-references

- Open Agri Stack Composite (Exchange service)
- Partner Management (platform service for managing partner onboarding and policies)
- Open Agri Stack deployment (install steps, separate-cluster deployment)
- Data-sharing policies (architecture document referenced for scope policy detail)
- Use cases published by the Composite

## Notes for synthesis

- The governance boundary (department owns its release policy; Exchange operator excluded from department's Partner Management admin) is a design principle not merely a step — worth surfacing in any entity or concept page covering the Composite or data-sharing architecture.
- The source cross-references `../architecture/data-sharing-policies.md` for the rationale behind scope policy; that document should be ingested to fully synthesise the data-sharing concept.
- The manual fallback onboarding steps (if auto-onboard failed or was disabled) imply the auto-onboarding is a configuration toggle, though the source does not name the toggle explicitly.
- Policy cache time of "about a minute" is stated without a configuration reference; it may be tunable but that is not documented here.
