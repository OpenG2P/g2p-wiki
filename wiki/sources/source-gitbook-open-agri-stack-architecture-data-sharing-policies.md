---
title: 'OpenAgriStack Architecture: Data-Sharing Policies'
type: source
slug: source-gitbook-open-agri-stack-architecture-data-sharing-policies
sources:
  - gitbook/open-agri-stack/architecture/data-sharing-policies.md
related: []
tags:
  - open-agri-stack
  - data-sharing
  - consent
  - partner-management
  - composite
  - exchange
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 172c5cf72b67627cbf66614b335f267d69b060840e66a3a457fbc3dd1627b7f1
source_urls:
  - https://docs.openg2p.org/products/open-agri-stack/architecture/data-sharing-policies
---
## Origin

GitBook page at `gitbook/open-agri-stack/architecture/data-sharing-policies.md`, part of the OpenAgriStack architecture documentation.

## Summary

Data released through the OpenAgriStack Exchange is determined by the intersection of three independent controls: what the use case specifies to read, what the farmer has consented to, and what the department allows the Composite to access. These controls are enforced at different layers — the Exchange checks the partner's use-case policy and the farmer's consent, while each department's registry checks the Composite's scope policy via its own Consent Manager. Partners and departments never interact directly; the Exchange deals with partners and each department only with the Composite. Policies are versioned and audited in Partner Management (PM), and every missing or unreadable policy defaults to denial rather than allowing access.

## Key claims

- The released data formula for path B (via Composite) is: `released = what the use case reads ∩ what the farmer consented to ∩ what the department allows the Composite`.
- A **scope** is a named group of registry fields in the format `<controller>.<name>` (e.g. `farmer-registry.personal_details`); each registry publishes its list at `/partner/data_scopes`.
- For path A (partner using a registry directly), `released = the partner's scope policy in that registry's PM ∩ the farmer's consent`.
- Use cases are defined by the OAS platform team and stored in the Composite as YAML configuration files (e.g. [`loan-profile.yaml`](https://github.com/OpenG2P/open-agri-stack/blob/develop/composite/use-cases/loan-profile.yaml)); they are not a policy change requiring approval.
- Partner's use-case policies are kept and approved in the Exchange's Partner Management; they carry no data or purposes — those come from the use case itself.
- Departments receive a consent token that carries the use case's **purpose** (e.g. `credit-assessment`), not its name — a single scope policy entry covers every use case sharing that purpose.
- If a department's scope policy does not cover a new use case's scopes, those scopes are withheld; if a mandatory registry is fully uncovered, the entire request fails.
- When the partner's use-case policy is missing, the Composite returns `403 partner_not_allowed`; when PM is unreachable, it uses a cached answer for up to six hours (default), then returns `503 partner_policy_unavailable`.
- When the Composite's scope policy for a registry is missing or PM cannot be read, that registry is `denied`; a mandatory registry denial fails the request.
- Policy changes take effect when approved in PM and propagate within the module's policy cache time (approximately one minute by default).
- Partners are matched to PM records by a naming convention: e.g. `bank-a` → `PARTNER_BANK_A`.

## Terminology introduced

- **Scope** — a named group of a registry's fields, identified as `<controller>.<name>` (e.g. `farmer-registry.personal_details`, `crop-sown-registry.crop_season`).
- **Use case** — a named data-sharing definition (e.g. `loan-profile`) owned by the OAS platform team and stored in the Composite; it declares required and optional scopes, the purpose, and the response shape.
- **Partner's use-case policy** — a per-partner, per-use-case record in the Exchange's PM that grants the partner the right to call that use case and sets its limits (farmer ID types, signing algorithms, consent duration, self-signing permission).
- **Composite's scope policy** — a per-registry record in the department's PM that caps what the Composite may read from that registry for each purpose and farmer ID type.
- **Purpose** — a country-specific label (e.g. `credit-assessment`) attached to a use case; departments see only the purpose, never the use-case name.
- **Consent template** — a use case that has been granted to a partner; partner staff use it to construct farmer consents in the Partner Consent Portal.
- **Path A** — a partner accessing a single registry directly (bypassing the Composite).
- **Path B** — a partner accessing multiple registries through the Composite via the Exchange.

## Cross-references

- OpenAgriStack (OAS) platform team and the Composite component
- Exchange and its Partner Management (PM) and Consent Manager (CM)
- Farmer Registry, Crop Sown Registry, Livestock Department registry
- Partner Management functional specifications (access policies, partner ID convention)
- Consent Manager design (verification and enforcement)
- OpenAgriStack Consent documentation (consent templates, purposes)
- OpenAgriStack administration guide (releasing registry data to the Composite, when use cases change)
- OpenAgriStack Roadmap (planned: checking a use case against scope policies on publish)
- OpenAgriStack design decisions (decision #9: a use-case policy does not list purposes)

## Notes for synthesis

- The intersection formula (`released = use-case reads ∩ farmer consent ∩ department scope policy`) is the core invariant of the OAS data-sharing model and should be prominently captured in any entity or concept page covering the Composite or the Exchange.
- The separation of concerns — Exchange handles partners, departments handle the Composite — is an explicit architectural principle worth surfacing in comparison or concept pages.
- The six-hour PM cache fallback for the partner's use-case policy is a concrete operational detail that may matter for incident response documentation.
- The source references several cross-document links (design decisions, administration guide, roadmap) that are not yet present as wiki pages; these represent gaps worth filing in the research queue.
